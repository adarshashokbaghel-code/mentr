import type * as Monaco from "monaco-editor";
import type * as Y from "yjs";
import { LOCAL_EDIT, type CollabSession } from "@/lib/developer-pro/collab-session";
import { COLLAB_COLORS, COLLAB_MAX_CODE, collabColor, type CollabLang } from "@/lib/developer-pro/collab-shared";

type Editor = Monaco.editor.IStandaloneCodeEditor;
type Api = typeof Monaco;

const LABEL_MS = 2_500;

type Caret = {
  el: HTMLDivElement;
  label: HTMLSpanElement;
  key: string;
  head: number;
  timer: ReturnType<typeof setTimeout> | null;
};

function ensureStyles() {
  if (document.getElementById("loop-collab-colors")) return;
  const style = document.createElement("style");
  style.id = "loop-collab-colors";
  style.textContent = COLLAB_COLORS.map(
    (c, i) => `.monaco-editor .loop-collab-sel-${i}{background-color:${c}40;}`,
  ).join("\n");
  document.head.appendChild(style);
}

export type CollabBinding = {
  /** Scrolls to a participant's caret. Returns false when they have none here. */
  reveal: (clientId: string) => boolean;
  destroy: () => void;
};

/** Two-way binding between one Yjs text and the Monaco model, plus remote carets. */
export function bindCollabEditor(ed: Editor, monaco: Api, host: HTMLElement, session: CollabSession, lang: CollabLang): CollabBinding {
  ensureStyles();
  const model = ed.getModel()!;
  const text = session.text(lang);
  const doc = session.doc;
  const undo = session.undoManager(lang);
  model.setEOL(monaco.editor.EndOfLineSequence.LF);

  let applying = false;
  const apply = (fn: () => void) => {
    applying = true;
    try {
      fn();
    } finally {
      applying = false;
    }
  };

  const initial = text.toString();
  if (model.getValue() !== initial) apply(() => model.setValue(initial));
  ed.setPosition({ lineNumber: 1, column: 1 });

  const toRange = (from: number, to: number) => {
    const a = model.getPositionAt(from);
    const b = model.getPositionAt(to);
    return new monaco.Range(a.lineNumber, a.column, b.lineNumber, b.column);
  };

  const localSelection = () => {
    const sel = ed.getSelection();
    if (!sel) return null;
    const start = model.getOffsetAt(sel.getStartPosition());
    const end = model.getOffsetAt(sel.getEndPosition());
    return sel.getDirection() === monaco.SelectionDirection.RTL ? { anchor: end, head: start } : { anchor: start, head: end };
  };

  let touched = false;
  const publish = () => {
    if (!touched || applying) return;
    const sel = localSelection();
    if (sel) session.setCursor(lang, sel.anchor, sel.head);
  };

  /* ---------- remote carets ---------- */
  const layer = document.createElement("div");
  layer.className = "loop-collab-layer";
  layer.setAttribute("aria-hidden", "true");
  host.appendChild(layer);
  const carets = new Map<string, Caret>();
  const decorations = ed.createDecorationsCollection();

  const place = (c: Caret) => {
    const pos = ed.getScrolledVisiblePosition(model.getPositionAt(c.head));
    const layout = ed.getLayoutInfo();
    const visible = pos && pos.top + pos.height > 0 && pos.top < layout.height && pos.left >= layout.contentLeft - 1;
    c.el.style.display = visible ? "block" : "none";
    if (!pos || !visible) return;
    c.el.style.transform = `translate(${pos.left - 1}px, ${pos.top}px)`;
    c.el.style.height = `${pos.height}px`;
    c.el.classList.toggle("is-below", pos.top < 20);
    c.el.classList.toggle("is-flipped", pos.left > layout.width - 130);
  };

  const flash = (c: Caret) => {
    c.el.classList.add("is-active");
    if (c.timer) clearTimeout(c.timer);
    c.timer = setTimeout(() => c.el.classList.remove("is-active"), LABEL_MS);
  };

  const drop = (id: string, c: Caret) => {
    if (c.timer) clearTimeout(c.timer);
    c.el.remove();
    carets.delete(id);
  };

  const render = () => {
    const seen = new Set<string>();
    const next: Monaco.editor.IModelDeltaDecoration[] = [];
    for (const peer of session.others()) {
      if (!peer.cursor || peer.cursor.lang !== lang) continue;
      const at = session.resolveCursor(peer.cursor);
      if (!at) continue;
      seen.add(peer.clientId);
      const color = collabColor(peer.color);
      if (at.anchor !== at.head) {
        next.push({
          range: toRange(Math.min(at.anchor, at.head), Math.max(at.anchor, at.head)),
          options: { className: `loop-collab-sel-${COLLAB_COLORS.indexOf(color)}` },
        });
      }
      const key = peer.cursor.head;
      let c = carets.get(peer.clientId);
      if (!c) {
        const el = document.createElement("div");
        el.className = "loop-collab-caret";
        const label = document.createElement("span");
        label.className = "loop-collab-label";
        el.appendChild(label);
        layer.appendChild(el);
        c = { el, label, key: "", head: at.head, timer: null };
        carets.set(peer.clientId, c);
      }
      c.el.style.setProperty("--peer", color);
      c.label.textContent = peer.name.split(/\s+/)[0] || peer.name;
      c.head = at.head;
      if (c.key !== key) {
        c.key = key;
        flash(c);
      }
      place(c);
    }
    carets.forEach((c, id) => {
      if (!seen.has(id)) drop(id, c);
    });
    decorations.set(next);
  };

  /* ---------- text sync ---------- */
  // True unless the change came from this editor, which already shows it.
  let external = true;

  const onText = (event: Y.YTextEvent) => {
    if (!external) {
      render();
      return;
    }
    const sel = localSelection();
    const isUndo = event.transaction.origin === undo;
    let caretAfter: number | null = null;
    apply(() => {
      let index = 0;
      let shift = sel ? { ...sel } : null;
      const move = (pos: number, at: number, delta: number) => {
        if (pos <= at) return pos;
        return delta > 0 ? pos + delta : Math.max(at, pos + delta);
      };
      for (const op of event.delta) {
        if (op.retain) {
          index += op.retain;
        } else if (typeof op.insert === "string") {
          model.applyEdits([{ range: toRange(index, index), text: op.insert }]);
          const n = op.insert.length;
          if (shift) shift = { anchor: move(shift.anchor, index, n), head: move(shift.head, index, n) };
          index += n;
          caretAfter = index;
        } else if (op.delete) {
          model.applyEdits([{ range: toRange(index, index + op.delete), text: "" }]);
          const n = -op.delete;
          if (shift) shift = { anchor: move(shift.anchor, index, n), head: move(shift.head, index, n) };
          caretAfter = index;
        }
      }
      if (model.getValue() !== text.toString()) model.setValue(text.toString());
      const saved = isUndo && caretAfter !== null ? { anchor: caretAfter, head: caretAfter } : shift;
      if (saved) {
        const a = model.getPositionAt(saved.anchor);
        const h = model.getPositionAt(saved.head);
        ed.setSelection(new monaco.Selection(a.lineNumber, a.column, h.lineNumber, h.column));
        if (isUndo) ed.revealPositionInCenterIfOutsideViewport(h);
      }
    });
    render();
  };

  const changeSub = model.onDidChangeContent((e) => {
    if (applying) return;
    touched = true;
    const changes = [...e.changes].sort((a, b) => b.rangeOffset - a.rangeOffset);
    const size = changes.reduce((n, c) => n + c.text.length - c.rangeLength, text.length);
    if (size > COLLAB_MAX_CODE && size > text.length) {
      session.notify("Shared code is limited to 50,000 characters.");
      queueMicrotask(() => apply(() => model.setValue(text.toString())));
      return;
    }
    external = false;
    try {
      doc.transact(() => {
        for (const c of changes) {
          if (c.rangeLength) text.delete(c.rangeOffset, c.rangeLength);
          if (c.text) text.insert(c.rangeOffset, c.text.replace(/\r\n?/g, "\n"));
        }
      }, LOCAL_EDIT);
    } finally {
      external = true;
    }
  });

  text.observe(onText);

  /* Undo only this participant's edits. */
  const onKey = (e: KeyboardEvent) => {
    if (!(e.metaKey || e.ctrlKey) || e.altKey) return;
    const key = e.key.toLowerCase();
    const isUndo = key === "z" && !e.shiftKey;
    const isRedo = (key === "z" && e.shiftKey) || (key === "y" && e.ctrlKey);
    if (!isUndo && !isRedo) return;
    if (!ed.hasTextFocus()) return;
    e.preventDefault();
    e.stopPropagation();
    if (isUndo) undo.undo();
    else undo.redo();
  };
  host.addEventListener("keydown", onKey, true);

  const subs = [
    changeSub,
    ed.onDidFocusEditorText(() => {
      touched = true;
      publish();
    }),
    ed.onDidChangeCursorSelection(() => publish()),
    ed.onDidScrollChange(() => carets.forEach(place)),
    ed.onDidLayoutChange(() => carets.forEach(place)),
  ];
  if (ed.hasTextFocus()) {
    touched = true;
    publish();
  }
  session.onPeers = render;
  render();

  return {
    reveal(clientId) {
      const c = carets.get(clientId);
      if (!c) return false;
      ed.revealPositionInCenterIfOutsideViewport(model.getPositionAt(c.head));
      flash(c);
      return true;
    },
    destroy() {
      subs.forEach((s) => s.dispose());
      host.removeEventListener("keydown", onKey, true);
      text.unobserve(onText);
      if (session.onPeers === render) session.onPeers = null;
      carets.forEach((c, id) => drop(id, c));
      layer.remove();
      if (!model.isDisposed()) decorations.clear();
    },
  };
}
