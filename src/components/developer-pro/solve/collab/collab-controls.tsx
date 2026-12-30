"use client";

import "./collab.css";
import { LoopAvatar } from "@/components/developer-pro/profile/loop-avatar";
import type { Collab, CollabCode } from "@/components/developer-pro/solve/collab/use-collab";
import { collabLink, type CollabSnapshot, type SharedRun } from "@/lib/developer-pro/collab-session";
import { COLLAB_MAX_PEERS, COLLAB_TTL_HOURS, collabColor, type CollabPeer } from "@/lib/developer-pro/collab-shared";
import { cn } from "@/lib/utils";
import { Check, Copy, Link2, Loader2, LogOut, Share2, Users, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

const PRIMARY =
  "inline-flex h-9 items-center justify-center gap-2 rounded-md bg-[#0076ff] px-3 font-loop text-[13px] font-medium text-white transition hover:bg-[#0062d6] disabled:opacity-50";
const SECONDARY =
  "inline-flex h-8 items-center justify-center gap-1.5 rounded-md border border-rule px-2.5 font-loop text-[12px] text-type transition hover:bg-field-2 disabled:opacity-50";
const DANGER =
  "inline-flex h-8 items-center justify-center gap-1.5 rounded-md px-2.5 font-loop text-[12px] font-medium text-rose-600 transition hover:bg-rose-500/10 disabled:opacity-50";

function PeerAvatar({ peer, size }: { peer: CollabPeer; size: number }) {
  return (
    <span
      className="inline-flex shrink-0 overflow-hidden rounded-full bg-loop-card"
      style={{ boxShadow: `0 0 0 1.5px var(--loop-card), 0 0 0 3.5px ${collabColor(peer.color)}` }}
    >
      <LoopAvatar userId={peer.userId} name={peer.name} imageUrl={peer.imageUrl} size={size} />
    </span>
  );
}

function statusText(s: CollabSnapshot) {
  if (s.status === "reconnecting") return "Reconnecting…";
  if (s.status === "paused") return "Paused";
  return s.saving ? "Syncing…" : "Live";
}

function StatusDot({ s }: { s: CollabSnapshot }) {
  return (
    <span
      aria-hidden
      className={cn(
        "h-1.5 w-1.5 shrink-0 rounded-full",
        s.status === "live" ? "bg-emerald-500" : s.status === "paused" ? "bg-faint" : "animate-pulse bg-amber-500",
      )}
    />
  );
}

export function CollabControls({
  collab,
  getCode,
  guard,
  onJump,
}: {
  collab: Collab;
  getCode: () => CollabCode;
  guard: (next: () => void) => void;
  onJump: (clientId: string) => boolean;
}) {
  const { session, snapshot } = collab;
  const [openFor, setOpenFor] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  const key = session?.id ?? "solo";
  const open = openFor === key || (Boolean(session) && collab.justCreated && dismissed !== key);

  const close = () => {
    setOpenFor(null);
    setDismissed(key);
  };

  useEffect(() => {
    if (!open) return;
    const shut = () => {
      setOpenFor(null);
      setDismissed(key);
    };
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) shut();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      shut();
      triggerRef.current?.focus();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, key]);

  const peers = snapshot && session
    ? [...snapshot.peers].sort((a, b) => Number(a.clientId === session.clientId) - Number(b.clientId === session.clientId))
    : [];

  return (
    <div ref={rootRef} className="relative shrink-0">
      {session && snapshot ? (
        <button
          ref={triggerRef}
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={`Collaboration, ${peers.length} ${peers.length === 1 ? "person" : "people"}, ${statusText(snapshot)}`}
          onClick={() => (open ? close() : setOpenFor(key))}
          className="inline-flex h-8 items-center gap-2 rounded-lg border border-rule bg-field pl-2 pr-2.5 font-loop text-[12px] text-type transition hover:bg-field-2"
        >
          <span className="flex items-center gap-1">
            {peers.slice(0, 3).map((p, i) => (
              <span key={p.clientId} className={cn("inline-flex", i > 0 && "max-sm:hidden")}>
                <PeerAvatar peer={p} size={20} />
              </span>
            ))}
            {peers.length > 3 && (
              <span className="relative inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-field-2 px-1 font-loop-mono text-[10px] max-sm:hidden">
                +{peers.length - 3}
              </span>
            )}
          </span>
          <span className="inline-flex items-center gap-1.5">
            {peers.length > 1 && <span className="font-loop-mono text-[11px] sm:hidden">{peers.length}</span>}
            <StatusDot s={snapshot} />
            <span className="hidden sm:inline">{snapshot.status === "live" ? "Live" : statusText(snapshot)}</span>
          </span>
        </button>
      ) : (
        <button
          ref={triggerRef}
          type="button"
          disabled={collab.joining}
          aria-expanded={open}
          aria-controls={panelId}
          aria-label="Collaborate"
          title="Collaborate"
          onClick={() => (open ? close() : guard(() => setOpenFor(key)))}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-rule bg-field px-2 font-loop text-[12px] font-medium text-type transition hover:bg-field-2 disabled:opacity-60 sm:px-2.5"
        >
          {collab.joining ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Users className="h-3.5 w-3.5" strokeWidth={1.75} />}
          <span className="hidden sm:inline">Collaborate</span>
        </button>
      )}

      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label="Collaboration"
          className="loop-collab-pop fixed inset-x-2 top-12 z-[80] overflow-hidden rounded-lg border border-rule bg-loop-card text-type shadow-[0_12px_40px_rgba(23,22,26,0.18)] sm:absolute sm:inset-x-auto sm:right-0 sm:top-10 sm:w-[360px]"
        >
          {session && snapshot ? (
            <ActivePanel
              collab={collab}
              snapshot={snapshot}
              clientId={session.clientId}
              link={collabLink(session.slug, session.id)}
              onClose={close}
              onJump={(id) => {
                if (onJump(id)) close();
                else session.notify("They haven't placed a cursor yet.");
              }}
            />
          ) : (
            <div className="p-4">
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-loop text-[15px] font-medium tracking-[-0.02em]">Solve together</h2>
                <CloseButton onClick={close} />
              </div>
              <p className="mt-1 font-loop text-[13px] leading-5 text-quiet">
                Create a private link and edit this solution with others in real time.
              </p>
              <ul className="mt-3 list-disc space-y-1 border-y border-rule py-3 pl-4 font-loop text-[12px] leading-5 text-quiet marker:text-faint">
                <li>Everyone gets their own colored cursor</li>
                <li>Code, language and test results stay in sync</li>
                <li>Up to {COLLAB_MAX_PEERS} people. Submitting counts only for you.</li>
              </ul>
              {collab.error && (
                <p role="alert" className="mt-3 font-loop text-[12px] text-rose-600">
                  {collab.error}
                </p>
              )}
              <button type="button" disabled={collab.creating} onClick={() => void collab.create(getCode())} className={cn(PRIMARY, "mt-3 w-full")}>
                {collab.creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Link2 className="h-4 w-4" />}
                {collab.creating ? "Creating link…" : "Create invite link"}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function CloseButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Close"
      className="-mr-1 -mt-0.5 inline-flex h-6 w-6 items-center justify-center rounded text-quiet transition hover:bg-field-2 hover:text-type"
    >
      <X className="h-4 w-4" />
    </button>
  );
}

function ActivePanel({
  collab,
  snapshot,
  clientId,
  link,
  onClose,
  onJump,
}: {
  collab: Collab;
  snapshot: CollabSnapshot;
  clientId: string;
  link: string;
  onClose: () => void;
  onJump: (id: string) => void;
}) {
  const [copied, setCopied] = useState(false);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [ending, setEnding] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      inputRef.current?.focus();
      inputRef.current?.select();
      if (document.execCommand?.("copy")) setCopied(true);
    }
  };

  const peers = [...snapshot.peers].sort(
    (a, b) => Number(b.clientId === clientId) - Number(a.clientId === clientId),
  );

  return (
    <>
      <div className="p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h2 className="font-loop text-[15px] font-medium tracking-[-0.02em]">Collaboration</h2>
            <span className="inline-flex items-center gap-1.5 font-loop text-[11px] text-quiet">
              <StatusDot s={snapshot} />
              {statusText(snapshot)}
            </span>
          </div>
          <CloseButton onClick={onClose} />
        </div>

        <div className="mt-3 flex gap-1.5">
          <input
            ref={inputRef}
            readOnly
            value={link}
            aria-label="Invite link"
            onFocus={(e) => e.currentTarget.select()}
            className="h-9 min-w-0 flex-1 text-ellipsis rounded-md border border-rule bg-field px-2.5 font-loop-mono text-[11px] text-type outline-none focus:border-cobalt-500"
          />
          <button type="button" onClick={() => void copy()} className={cn(PRIMARY, "min-w-[84px] shrink-0")}>
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Copy"}
          </button>
          {canShare && (
            <button
              type="button"
              aria-label="Share invite link"
              onClick={() => void navigator.share({ title: "Solve this with me on Loop", url: link }).catch(() => undefined)}
              className={cn(SECONDARY, "h-9 w-9 shrink-0 px-0 sm:hidden")}
            >
              <Share2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <p className="mt-2 font-loop text-[12px] leading-[18px] text-quiet">
          Anyone with this link can join and edit after signing in. It expires after {COLLAB_TTL_HOURS} hours of inactivity.
        </p>
      </div>

      <div className="border-t border-rule px-2 py-2">
        <p className="px-2 pb-1 pt-1 font-loop-mono text-[10px] uppercase tracking-[0.16em] text-faint">
          In this session · {peers.length}/{COLLAB_MAX_PEERS}
        </p>
        <ul data-lenis-prevent className="max-h-[232px] overflow-y-auto">
          {peers.map((p) => {
            const me = p.clientId === clientId;
            const body = (
              <>
                <PeerAvatar peer={p} size={24} />
                <span className="min-w-0 flex-1 truncate text-left font-loop text-[13px]">
                  {p.name}
                  {me && <span className="text-quiet"> (you)</span>}
                </span>
                {p.running && <Loader2 className="h-3 w-3 animate-spin text-quiet" aria-label="Running tests" />}
                {p.host && <span className="rounded bg-field-2 px-1.5 py-0.5 font-loop text-[10px] text-quiet">Host</span>}
                {!me && <span className="font-loop text-[11px] text-cobalt-500 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100">Go to</span>}
              </>
            );
            return (
              <li key={p.clientId}>
                {me ? (
                  <div className="flex items-center gap-3 px-2.5 py-2">{body}</div>
                ) : (
                  <button
                    type="button"
                    onClick={() => onJump(p.clientId)}
                    title={`Jump to ${p.name}'s cursor`}
                    className="group flex w-full items-center gap-3 rounded-md px-2.5 py-2 transition hover:bg-field-2"
                  >
                    {body}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
        {peers.length < 2 && (
          <p className="px-2 pb-1.5 pt-0.5 font-loop text-[12px] text-quiet">Waiting for others to join…</p>
        )}
      </div>

      <div className="border-t border-rule bg-field px-4 py-2.5">
        {collab.error && (
          <p role="alert" className="mb-2 font-loop text-[12px] text-rose-600">
            {collab.error}
          </p>
        )}
        {confirmEnd ? (
          <div className="flex items-center justify-between gap-2">
            <p className="font-loop text-[12px] leading-4">End for everyone? The link stops working.</p>
            <div className="flex shrink-0 gap-1">
              <button type="button" className={SECONDARY} onClick={() => setConfirmEnd(false)} disabled={ending}>
                Cancel
              </button>
              <button
                type="button"
                disabled={ending}
                onClick={async () => {
                  setEnding(true);
                  await collab.end();
                  setEnding(false);
                }}
                className="inline-flex h-8 items-center gap-1.5 rounded-md bg-rose-600 px-2.5 font-loop text-[12px] font-medium text-white hover:bg-rose-700 disabled:opacity-50"
              >
                {ending && <Loader2 className="h-3 w-3 animate-spin" />}
                End
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2">
            <button type="button" className={SECONDARY} onClick={collab.leave} title="Keep a copy of the code and continue alone">
              <LogOut className="h-3.5 w-3.5" />
              Leave
            </button>
            {snapshot.isHost && (
              <button type="button" className={DANGER} onClick={() => setConfirmEnd(true)}>
                End session
              </button>
            )}
          </div>
        )}
      </div>
    </>
  );
}

/** Thin strip above the editor: connection trouble, who is running, and whose results are shown. */
export function CollabStrip({ collab, run }: { collab: Collab; run: SharedRun | null }) {
  const { session, snapshot } = collab;
  if (!session || !snapshot) return null;
  const runner = snapshot.peers.find((p) => p.running && p.clientId !== session.clientId);

  let content: ReactNode = null;
  if (snapshot.status === "reconnecting") {
    content = (
      <>
        <Loader2 className="h-3 w-3 animate-spin text-amber-500" />
        <span className="truncate">Connection lost. Your edits will sync when you&apos;re back online.</span>
      </>
    );
  } else if (snapshot.status === "paused") {
    content = (
      <>
        <span className="truncate">Sync paused after a while of inactivity.</span>
        <button type="button" onClick={session.wake} className="ml-auto font-medium text-cobalt-500">
          Resume
        </button>
      </>
    );
  } else if (runner) {
    content = (
      <>
        <Loader2 className="h-3 w-3 animate-spin" style={{ color: collabColor(runner.color) }} />
        <span className="truncate">{runner.name} is running tests…</span>
      </>
    );
  } else if (run) {
    content = (
      <>
        <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: collabColor(run.color) }} />
        <span className="truncate">
          {run.name} {run.mode === "submit" ? "submitted" : "ran"} · {run.summary.passed}/{run.summary.total} passed
        </span>
      </>
    );
  }
  if (!content) return null;
  return (
    <div role="status" className="flex h-7 shrink-0 items-center gap-2 border-b border-rule bg-field px-3 font-loop text-[12px] text-quiet">
      {content}
    </div>
  );
}

/** Transient notices, the joining overlay, and the ended/invalid dialog. */
export function CollabOverlays({ collab }: { collab: Collab }) {
  const notice = collab.snapshot?.notice ?? null;
  const [hidden, setHidden] = useState<typeof notice>(null);
  const titleId = useId();

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setHidden(notice), 3000);
    return () => clearTimeout(t);
  }, [notice]);

  return (
    <>
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-12 z-[90] flex justify-center px-4">
        {notice && notice !== hidden && (
          <p key={notice.id} className="loop-collab-pop rounded-md bg-type px-3 py-1.5 font-loop text-[12px] text-[var(--loop-card)] shadow-lg">
            {notice.text}
          </p>
        )}
      </div>

      {(collab.joining || collab.closedReason) && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-[#17161a]/40 p-4 backdrop-blur-[2px]">
          {collab.closedReason ? (
            <div role="alertdialog" aria-modal="true" aria-labelledby={titleId} className="w-full max-w-[360px] rounded-lg border border-rule bg-loop-card p-5 text-type shadow-xl">
              <h2 id={titleId} className="font-loop text-[16px] font-medium tracking-[-0.02em]">
                {collab.wasJoined ? "Collaboration stopped" : "Can't join this session"}
              </h2>
              <p className="mt-1.5 font-loop text-[13px] leading-5 text-quiet">
                {collab.closedReason}
                {collab.wasJoined && " You keep a copy of the code."}
              </p>
              <button type="button" autoFocus onClick={collab.leave} className={cn(PRIMARY, "mt-4 w-full")}>
                Continue on my own
              </button>
            </div>
          ) : (
            <div role="status" className="flex items-center gap-2.5 rounded-lg border border-rule bg-loop-card px-4 py-3 font-loop text-[13px] text-type shadow-xl">
              <Loader2 className="h-4 w-4 animate-spin text-cobalt-500" />
              Joining collaboration…
            </div>
          )}
        </div>
      )}
    </>
  );
}
