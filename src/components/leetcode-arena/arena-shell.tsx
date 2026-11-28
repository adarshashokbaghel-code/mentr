"use client";

import { useAuth } from "@/components/auth/auth-provider";
import { ArenaRoom } from "@/components/leetcode-arena/arena-room";
import Link from "next/link";

export function ArenaShell() {
  const { user, loading, openRoleChooser } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[#0a0f14] text-white/50">
        Loading…
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 bg-[#0a0f14] px-5 text-center text-white">
        <h1 className="font-[family-name:var(--font-arena-display)] text-3xl">Sign in to enter the arena</h1>
        <p className="max-w-md text-sm text-white/55">
          Create or join a room with a shareable code. Signaling runs on Supabase Realtime — works on free Vercel.
          Cameras &amp; screen share use WebRTC in your browser.
        </p>
        <button
          type="button"
          onClick={() => openRoleChooser("/leetcode-arena")}
          className="rounded-full bg-[#b8f26e] px-6 py-3 text-sm font-semibold text-[#102010]"
        >
          Sign in
        </button>
        <Link href="/playleetcode" className="text-sm text-white/45 hover:text-white">
          ← Back to landing
        </Link>
      </div>
    );
  }

  const displayName =
    user.profile?.name || user.parentProfile?.name || user.email.split("@")[0] || "Player";

  return (
    <ArenaRoom
      userId={user.id}
      displayName={displayName}
      onExit={() => {
        window.location.href = "/playleetcode";
      }}
    />
  );
}
