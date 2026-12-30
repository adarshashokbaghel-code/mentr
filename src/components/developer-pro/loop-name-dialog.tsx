"use client";

import { useAuth } from "@/components/auth/auth-provider";
import { saveLoopName } from "@/lib/developer-pro/loop-client";
import { loopNeedsName } from "@/lib/developer-pro/loop-name";
import { Loader2 } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

export function LoopNameDialog({
  open,
  onSaved,
  onClose,
  submitLabel = "Save and submit",
}: {
  open: boolean;
  submitLabel?: string;
  onSaved: () => void;
  onClose: () => void;
}) {
  const { setUser } = useAuth();
  const titleId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => window.clearTimeout(id);
  }, [open]);

  if (!open) return null;

  const submit = async () => {
    const next = name.trim();
    if (next.length < 2) {
      setError("Enter your name to continue.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const { user } = await saveLoopName(next);
      setUser(user);
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save your name.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-end justify-center p-0 sm:items-center sm:p-4">
      <button
        type="button"
        aria-label="Close"
        className="absolute inset-0 bg-[#17161a]/40 backdrop-blur-[4px]"
        onClick={onClose}
      />
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="loop-ground relative z-10 w-full max-w-[380px] overflow-hidden rounded-t-2xl border border-rule bg-loop-card text-type shadow-[0_24px_80px_rgba(23,22,26,0.22)] sm:rounded-2xl"
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <div className="px-5 pb-5 pt-4 sm:px-6 sm:pt-5">
          <span className="mx-auto mb-3 block h-1 w-9 rounded-full bg-type/15 sm:hidden" aria-hidden />
          <p className="font-loop-mono text-[10px] uppercase tracking-[0.18em] text-cobalt-500">
            Loop profile
          </p>
          <h2
            id={titleId}
            className="mt-2 font-loop text-[22px] font-medium leading-tight tracking-[-0.03em] text-type"
          >
            What should we call you?
          </h2>
          <p className="mt-1.5 font-loop text-[13px] leading-5 text-quiet">
            Add your name once. It stays on your Loop profile.
          </p>
          <label className="mt-4 block">
            <span className="sr-only">Your name</span>
            <input
              ref={inputRef}
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              maxLength={60}
              placeholder="Your name"
              className="h-11 w-full rounded-lg border border-rule bg-field px-3 font-loop text-[15px] text-type outline-none transition placeholder:text-faint focus:border-cobalt-500"
            />
          </label>
          {error ? <p className="mt-2 font-loop text-[12px] text-ember-600">{error}</p> : null}
          <button
            type="submit"
            disabled={busy}
            className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-[8px] bg-cobalt-600 font-loop text-[14px] font-medium text-white transition hover:bg-cobalt-600/90 disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : submitLabel}
          </button>
        </div>
      </form>
    </div>
  );
}

export function useLoopNameGate(submitLabel?: string) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const pending = useRef<(() => void) | null>(null);

  const guard = (next: () => void) => {
    if (!loopNeedsName(user)) {
      next();
      return;
    }
    pending.current = next;
    setOpen(true);
  };

  const dialog = open ? (
    <LoopNameDialog
      open
      submitLabel={submitLabel}
      onClose={() => {
        pending.current = null;
        setOpen(false);
      }}
      onSaved={() => {
        const run = pending.current;
        pending.current = null;
        setOpen(false);
        run?.();
      }}
    />
  ) : null;

  return { guard, dialog };
}
