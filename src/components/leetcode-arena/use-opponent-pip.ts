"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type PipFeed = {
  id: string;
  label: string;
  stream: MediaStream | null;
  mirror?: boolean;
};

export type PipOpponentAction = {
  peerId: string;
  name: string;
};

export type PipViewRequest = {
  peerId: string;
  mode: "camera" | "screen" | "both";
};

export type OpponentViewPayload = {
  peerId: string;
  name: string;
  mode: "camera" | "screen" | "both";
  camera: MediaStream | null;
  screen: MediaStream | null;
};

const PIP_CHANNEL = "leetcode-arena-pip";

declare global {
  interface Window {
    documentPictureInPicture?: {
      requestWindow: (opts?: { width?: number; height?: number }) => Promise<Window>;
      window?: Window | null;
    };
  }
}

type PipMode =
  | { kind: "self"; feeds: PipFeed[]; opponents: PipOpponentAction[] }
  | { kind: "opponent"; view: OpponentViewPayload; self: PipFeed | null };

/**
 * Always-on-top Document PiP (falls back to window.open).
 * Self cam by default; Cam / Screen / Both swap the same floating window
 * so opponent video stays over LeetCode — never on the arena page.
 */
export function useOpponentPip() {
  const [active, setActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pipWin = useRef<Window | null>(null);
  const modeRef = useRef<PipMode | null>(null);
  const fallbackVideo = useRef<HTMLVideoElement | null>(null);
  const viewHandler = useRef<((req: PipViewRequest) => void) | null>(null);

  const paint = useCallback((win: Window, mode: PipMode) => {
    modeRef.current = mode;
    const doc = win.document;
    doc.head.innerHTML = `
      <style>
        * { box-sizing: border-box; margin: 0; }
        html, body { height: 100%; background: #0a0f14; color: #fff; font-family: system-ui, sans-serif; }
        .wrap { display: flex; flex-direction: column; gap: 6px; height: 100%; max-height: 100%; padding: 6px; overflow: auto; overscroll-behavior: contain; }
        .grid { display: flex; flex: 1 1 auto; flex-direction: column; gap: 6px; min-height: 0; }
        @media (min-width: 420px) {
          .grid.both-row { flex-direction: row; }
        }
        .tile { position: relative; flex: 1 1 auto; min-width: 0; min-height: 120px; max-height: min(52vh, 420px); overflow: hidden; border-radius: 4px; background: #0a1a10; border: 1px solid rgba(57,255,120,.22); }
        .tile.screen {
          display: flex;
          align-items: center;
          justify-content: center;
          background: #000;
        }
        .tile.screen video {
          width: 100% !important;
          height: 100% !important;
          max-width: 100%;
          max-height: 100%;
          object-fit: contain !important;
          object-position: center;
          background: #000;
        }
        video { width: 100%; height: 100%; object-fit: cover; background: #000; }
        .mirror { transform: scaleX(-1); }
        .label { position: absolute; left: 6px; bottom: 6px; font-size: 11px; padding: 2px 6px; border-radius: 6px; background: rgba(0,0,0,.55); z-index: 1; }
        .hint { font-size: 10px; color: rgba(255,255,255,.45); text-align: center; padding: 2px; }
        .actions { display: flex; flex-wrap: wrap; gap: 4px; justify-content: center; }
        .peer { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; justify-content: center; width: 100%; }
        .peer span { font-size: 10px; color: rgba(255,255,255,.55); margin-right: 2px; }
        button {
          border: 1px solid rgba(184,242,110,.35);
          background: rgba(184,242,110,.12);
          color: #b8f26e;
          font-size: 10px;
          font-weight: 600;
          padding: 4px 8px;
          border-radius: 999px;
          cursor: pointer;
        }
        button:hover { background: rgba(184,242,110,.22); }
        button.ghost { border-color: rgba(255,255,255,.2); background: rgba(255,255,255,.06); color: rgba(255,255,255,.8); }
        .empty { display:flex; align-items:center; justify-content:center; height:100%; font-size:12px; color:rgba(255,255,255,.45); padding:12px; text-align:center; }
      </style>
    `;

    const wrap = doc.createElement("div");
    wrap.className = "wrap";

    const addTile = (stream: MediaStream | null, label: string, opts?: { mirror?: boolean; contain?: boolean }) => {
      const tile = doc.createElement("div");
      tile.className = opts?.contain ? "tile screen" : "tile";
      if (!stream) {
        const empty = doc.createElement("div");
        empty.className = "empty";
        empty.textContent =
          opts?.contain ? "No screen share yet" : "No camera";
        tile.appendChild(empty);
      } else {
        const video = doc.createElement("video");
        video.autoplay = true;
        video.playsInline = true;
        video.muted = true;
        if (opts?.mirror) video.className = "mirror";
        video.srcObject = stream;
        tile.appendChild(video);
      }
      const tag = doc.createElement("span");
      tag.className = "label";
      tag.textContent = label;
      tile.appendChild(tag);
      return tile;
    };

    if (mode.kind === "self") {
      const selfFeed = mode.feeds.find((f) => f.mirror) || mode.feeds[0];
      if (selfFeed?.stream) {
        wrap.appendChild(addTile(selfFeed.stream, selfFeed.label || "You", { mirror: true }));
      } else {
        const empty = doc.createElement("div");
        empty.className = "empty";
        empty.style.flex = "1";
        empty.textContent = "Waiting for your camera…";
        wrap.appendChild(empty);
      }

      if (mode.opponents.length > 0) {
        const actions = doc.createElement("div");
        actions.className = "actions";
        for (const opp of mode.opponents) {
          const row = doc.createElement("div");
          row.className = "peer";
          const name = doc.createElement("span");
          name.textContent = opp.name;
          row.appendChild(name);
          for (const m of ["camera", "screen", "both"] as const) {
            const btn = doc.createElement("button");
            btn.type = "button";
            btn.textContent = m === "camera" ? "Cam" : m === "screen" ? "Screen" : "Both";
            btn.addEventListener("click", () => {
              try {
                const bc = new BroadcastChannel(PIP_CHANNEL);
                bc.postMessage({ type: "view", peerId: opp.peerId, mode: m });
                bc.close();
              } catch {
                // ignore
              }
            });
            row.appendChild(btn);
          }
          actions.appendChild(row);
        }
        wrap.appendChild(actions);
      }

      const hint = doc.createElement("div");
      hint.className = "hint";
      hint.textContent = "Stays on top · Cam / Screen / Both open here";
      wrap.appendChild(hint);
    } else {
      const { view, self } = mode;
      const grid = doc.createElement("div");
      grid.className = view.mode === "both" ? "grid both-row" : "grid";

      if (view.mode === "camera" || view.mode === "both") {
        grid.appendChild(addTile(view.camera, `${view.name} · cam`));
      }
      if (view.mode === "screen" || view.mode === "both") {
        grid.appendChild(addTile(view.screen, `${view.name} · screen`, { contain: true }));
      }
      wrap.appendChild(grid);

      if (self?.stream) {
        const strip = doc.createElement("div");
        strip.style.cssText = "height:72px;max-height:72px;flex-shrink:0;min-height:72px";
        strip.appendChild(addTile(self.stream, "You", { mirror: true }));
        wrap.appendChild(strip);
      }

      const bar = doc.createElement("div");
      bar.className = "actions";
      const back = doc.createElement("button");
      back.type = "button";
      back.className = "ghost";
      back.textContent = "← My cam";
      back.addEventListener("click", () => {
        try {
          const bc = new BroadcastChannel(PIP_CHANNEL);
          bc.postMessage({ type: "self" });
          bc.close();
        } catch {
          // ignore
        }
      });
      bar.appendChild(back);

      for (const m of ["camera", "screen", "both"] as const) {
        const btn = doc.createElement("button");
        btn.type = "button";
        btn.textContent = m === "camera" ? "Cam" : m === "screen" ? "Screen" : "Both";
        if (m === view.mode) btn.style.outline = "1px solid #b8f26e";
        btn.addEventListener("click", () => {
          try {
            const bc = new BroadcastChannel(PIP_CHANNEL);
            bc.postMessage({ type: "view", peerId: view.peerId, mode: m });
            bc.close();
          } catch {
            // ignore
          }
        });
        bar.appendChild(btn);
      }
      wrap.appendChild(bar);

      const hint = doc.createElement("div");
      hint.className = "hint";
      hint.textContent = "Floating over your other tabs · close to dismiss";
      wrap.appendChild(hint);
    }

    doc.body.replaceChildren(wrap);
  }, []);

  const ensureWindow = useCallback(
    async (size: { width: number; height: number }) => {
      if (pipWin.current && !pipWin.current.closed) {
        return pipWin.current;
      }

      if (window.documentPictureInPicture?.requestWindow) {
        const win = await window.documentPictureInPicture.requestWindow(size);
        pipWin.current = win;
        win.addEventListener("pagehide", () => {
          pipWin.current = null;
          modeRef.current = null;
          setActive(false);
        });
        setActive(true);
        return win;
      }

      // Fallback: normal popup window (stays as its own window over LeetCode)
      const win = window.open(
        "",
        "arena-opponent-view",
        `popup=yes,width=${size.width},height=${size.height},left=40,top=80`,
      );
      if (!win) {
        setError("Popup blocked — allow popups for opponent Cam / Screen.");
        return null;
      }
      pipWin.current = win;
      win.addEventListener("pagehide", () => {
        if (pipWin.current === win) {
          pipWin.current = null;
          modeRef.current = null;
          setActive(false);
        }
      });
      setActive(true);
      return win;
    },
    [],
  );

  const openPip = useCallback(
    async (feeds: PipFeed[], opponents: PipOpponentAction[] = []) => {
      setError(null);
      const mode: PipMode = { kind: "self", feeds, opponents };
      try {
        const win = await ensureWindow({
          width: Math.min(320, Math.round(window.screen.availWidth * 0.22)),
          height: Math.min(380, Math.round(window.screen.availHeight * 0.42)),
        });
        if (!win) return false;
        paint(win, mode);
        return true;
      } catch (err) {
        // Classic video PiP fallback
        const self = feeds.find((f) => f.mirror && f.stream) || feeds.find((f) => f.stream);
        if (!self?.stream) {
          setError(err instanceof Error ? err.message : "Could not open camera popup.");
          return false;
        }
        try {
          let video = fallbackVideo.current;
          if (!video) {
            video = document.createElement("video");
            video.autoplay = true;
            video.muted = true;
            video.playsInline = true;
            video.style.cssText = "position:fixed;width:1px;height:1px;opacity:0;pointer-events:none";
            document.body.appendChild(video);
            fallbackVideo.current = video;
          }
          video.srcObject = self.stream;
          await video.play();
          await video.requestPictureInPicture();
          setActive(true);
          video.addEventListener("leavepictureinpicture", () => setActive(false), { once: true });
          modeRef.current = mode;
          return true;
        } catch (e2) {
          setError(e2 instanceof Error ? e2.message : "Could not open camera popup.");
          setActive(false);
          return false;
        }
      }
    },
    [ensureWindow, paint],
  );

  const showOpponentView = useCallback(
    async (view: OpponentViewPayload, selfFeed: PipFeed | null) => {
      setError(null);
      const wide = view.mode === "screen" || view.mode === "both";
      const mode: PipMode = { kind: "opponent", view, self: selfFeed };
      try {
        // Prefer reusing the existing floating window (no new gesture needed)
        let win = pipWin.current && !pipWin.current.closed ? pipWin.current : null;
        if (!win) {
          win = await ensureWindow({
            width: wide ? Math.min(880, Math.round(window.screen.availWidth * 0.55)) : 360,
            height: wide ? Math.min(560, Math.round(window.screen.availHeight * 0.55)) : 320,
          });
        }
        if (!win) return false;
        // Nudge size when switching to screen
        try {
          if (wide) {
            win.resizeTo?.(
              Math.min(1100, Math.round(window.screen.availWidth * 0.7)),
              Math.min(700, Math.round(window.screen.availHeight * 0.7)),
            );
          }
        } catch {
          // ignore
        }
        paint(win, mode);
        setActive(true);
        return true;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not open opponent popup.");
        return false;
      }
    },
    [ensureWindow, paint],
  );

  /** Update <video srcObject> without tearing down the PiP DOM (avoids lag). */
  const patchVideos = useCallback((win: Window, streams: (MediaStream | null)[]) => {
    const videos = win.document.querySelectorAll("video");
    streams.forEach((stream, i) => {
      const video = videos[i];
      if (!video || !stream) return;
      if (video.srcObject !== stream) video.srcObject = stream;
    });
  }, []);

  const syncFeeds = useCallback(
    (feeds: PipFeed[], opponents?: PipOpponentAction[]) => {
      const win = pipWin.current;
      const cur = modeRef.current;
      if (!win || win.closed || !cur) return;
      if (cur.kind === "self") {
        const nextOpponents = opponents ?? cur.opponents;
        const sameStructure =
          cur.opponents.length === nextOpponents.length &&
          cur.opponents.every((o, i) => o.peerId === nextOpponents[i]?.peerId);
        modeRef.current = { kind: "self", feeds, opponents: nextOpponents };
        if (sameStructure && win.document.querySelector("video")) {
          const self = feeds.find((f) => f.mirror) || feeds[0];
          patchVideos(win, [self?.stream ?? null]);
          return;
        }
        paint(win, { kind: "self", feeds, opponents: nextOpponents });
      } else {
        const self = feeds.find((f) => f.mirror) || null;
        modeRef.current = { kind: "opponent", view: cur.view, self };
        const streams: (MediaStream | null)[] = [];
        if (cur.view.mode === "camera" || cur.view.mode === "both") streams.push(cur.view.camera);
        if (cur.view.mode === "screen" || cur.view.mode === "both") streams.push(cur.view.screen);
        if (self?.stream) streams.push(self.stream);
        if (win.document.querySelector("video")) {
          patchVideos(win, streams);
          return;
        }
        paint(win, { kind: "opponent", view: cur.view, self });
      }
    },
    [paint, patchVideos],
  );

  const syncOpponentView = useCallback(
    (view: OpponentViewPayload, selfFeed: PipFeed | null) => {
      const win = pipWin.current;
      const cur = modeRef.current;
      if (!win || win.closed || !cur || cur.kind !== "opponent") return;
      if (cur.view.peerId !== view.peerId) return;
      const next = { ...view, mode: cur.view.mode };
      modeRef.current = { kind: "opponent", view: next, self: selfFeed };
      if (cur.view.mode === next.mode && win.document.querySelector("video")) {
        const streams: (MediaStream | null)[] = [];
        if (next.mode === "camera" || next.mode === "both") streams.push(next.camera);
        if (next.mode === "screen" || next.mode === "both") streams.push(next.screen);
        if (selfFeed?.stream) streams.push(selfFeed.stream);
        patchVideos(win, streams);
        return;
      }
      paint(win, { kind: "opponent", view: next, self: selfFeed });
    },
    [paint, patchVideos],
  );

  const closePip = useCallback(async () => {
    try {
      if (pipWin.current && !pipWin.current.closed) pipWin.current.close();
      if (document.pictureInPictureElement) await document.exitPictureInPicture();
    } catch {
      // ignore
    }
    pipWin.current = null;
    modeRef.current = null;
    setActive(false);
  }, []);

  const onViewRequest = useCallback((handler: (req: PipViewRequest) => void) => {
    viewHandler.current = handler;
  }, []);

  const selfHandler = useRef<(() => void) | null>(null);
  const onBackToSelf = useCallback((handler: () => void) => {
    selfHandler.current = handler;
  }, []);

  useEffect(() => {
    let bc: BroadcastChannel | null = null;
    try {
      bc = new BroadcastChannel(PIP_CHANNEL);
      bc.onmessage = (ev) => {
        const data = ev.data as { type?: string; peerId?: string; mode?: PipViewRequest["mode"] };
        if (data?.type === "view" && data.peerId && data.mode) {
          viewHandler.current?.({ peerId: data.peerId, mode: data.mode });
        }
        if (data?.type === "self") {
          selfHandler.current?.();
        }
      };
    } catch {
      // ignore
    }
    return () => bc?.close();
  }, []);

  useEffect(() => {
    return () => {
      void closePip();
      fallbackVideo.current?.remove();
      fallbackVideo.current = null;
    };
  }, [closePip]);

  return {
    active,
    error,
    openPip,
    showOpponentView,
    syncOpponentView,
    closePip,
    syncFeeds,
    onViewRequest,
    onBackToSelf,
  };
}
