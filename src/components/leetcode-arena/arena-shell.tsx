"use client";

import { useAuth } from "@/components/auth/auth-provider";
import { ArenaRoom } from "@/components/leetcode-arena/arena-room";
import "@/components/leetcode-arena/arena-theme.css";
import { Lock } from "lucide-react";
import Link from "next/link";

export function ArenaShell() {
  const { user, loading, openRoleChooser } = useAuth();

  if (loading) {
    return (
      <div className="arena-root flex min-h-[100dvh] items-center justify-center">
        <p className="font-mono-arena text-xs uppercase tracking-[0.3em] text-[var(--arena-green)]">
          Booting arena…
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="arena-root relative flex min-h-[100dvh] flex-col items-center justify-center gap-5 px-5 text-center">
        <div className="arena-grid-bg pointer-events-none absolute inset-0 opacity-40" />
        <Lock className="relative h-6 w-6 text-[var(--arena-green)]" />
        <h1 className="font-display relative text-3xl font-bold text-white sm:text-4xl">
          Clearance required
        </h1>
        <p className="relative max-w-md text-sm text-[var(--arena-muted)]">
          Sign in to create or join a Doom Arena room. Cams and screen share run in your browser.
        </p>
        <button
          type="button"
          onClick={() => openRoleChooser("/leetcode-arena")}
          className="arena-btn-primary relative"
        >
          Sign in
        </button>
        <Link href="/playleetcode" className="relative text-xs text-[var(--arena-muted)] hover:text-[var(--arena-green)]">
          ← Back to landing
        </Link>
      </div>
    );
  }

  const displayName =
    user.profile?.name || user.parentProfile?.name || user.email.split("@")[0] || "Player";

  return (
    <div className="arena-root min-h-[100dvh]">
      <ArenaRoom
        userId={user.id}
        displayName={displayName}
        onExit={() => {
          window.location.href = "/playleetcode";
        }}
      />
    </div>
  );
}
