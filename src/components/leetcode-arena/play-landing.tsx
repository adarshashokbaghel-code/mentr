"use client";

import { useAuth } from "@/components/auth/auth-provider";
import { Footer } from "@/components/landing/footer";
import { Navbar } from "@/components/landing/navbar";
import { cn } from "@/lib/utils";
import { ArrowRight, Monitor, Share2, Users, Video } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";

const STEPS = [
  {
    icon: Users,
    title: "Create or join",
    text: "Get a 6-character code. Invite up to 3 people — start when at least 2 are in.",
  },
  {
    icon: Video,
    title: "Meet face to face",
    text: "Camera tiles like a call. When you are ready, the host hits Start.",
  },
  {
    icon: Share2,
    title: "Same LeetCode problem",
    text: "A random question unlocks for everyone. Open it, share your screen, solve together.",
  },
];

export function PlayLeetcodeLanding() {
  const { user, loading, openRoleChooser } = useAuth();
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const tiles = el.querySelectorAll<HTMLElement>("[data-tile]");
    tiles.forEach((tile, i) => {
      tile.animate(
        [
          { transform: "translateY(10px)", opacity: 0.4 },
          { transform: "translateY(0)", opacity: 1 },
        ],
        { duration: 700, delay: 120 * i, fill: "forwards", easing: "cubic-bezier(.2,.8,.2,1)" },
      );
    });
  }, []);

  function enterArena() {
    if (user) {
      window.location.href = "/leetcode-arena";
      return;
    }
    openRoleChooser("/leetcode-arena");
  }

  return (
    <div className="arena-landing min-h-screen bg-[#071018] text-[#e8f0e4]">
      <Navbar />
      <main>
        <section className="relative isolate min-h-[100dvh] overflow-hidden">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 80% 60% at 70% 20%, rgba(184,242,110,0.16), transparent 55%), radial-gradient(ellipse 50% 40% at 10% 80%, rgba(56,189,248,0.1), transparent 50%), linear-gradient(180deg, #071018 0%, #0b1520 100%)",
            }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.35]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(232,240,228,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(232,240,228,0.04) 1px, transparent 1px)",
              backgroundSize: "48px 48px",
              maskImage: "radial-gradient(ellipse at center, black 20%, transparent 75%)",
            }}
          />

          <div className="relative mx-auto flex min-h-[100dvh] max-w-6xl flex-col justify-center px-5 pb-20 pt-28 sm:px-8">
            <p className="font-[family-name:var(--font-arena-display)] text-5xl tracking-tight text-[#b8f26e] sm:text-7xl md:text-8xl">
              Mentr
            </p>
            <h1 className="mt-3 max-w-3xl font-[family-name:var(--font-arena-display)] text-3xl leading-[1.05] tracking-tight text-white sm:text-5xl md:text-6xl">
              LeetCode Arena
            </h1>
            <p className="mt-5 max-w-xl text-base text-white/65 sm:text-lg">
              Pair up on a random LeetCode problem over live video and screen share — Meet-style rooms with WebRTC in the browser and Supabase Realtime signaling (works on free Vercel).
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={enterArena}
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-full bg-[#b8f26e] px-6 py-3.5 text-sm font-semibold text-[#102010] transition hover:bg-[#c8ff86]"
              >
                Enter arena <ArrowRight className="h-4 w-4" />
              </button>
              <Link
                href="#how"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-sm font-medium text-white/75 hover:bg-white/5"
              >
                How it works
              </Link>
            </div>

            <div ref={stageRef} className="relative mt-14 grid max-w-3xl grid-cols-3 gap-3 sm:gap-4">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  data-tile
                  className={cn(
                    "aspect-[4/3] rounded-2xl border border-white/10 bg-[#0f1822] opacity-0 shadow-lg",
                    i === 1 && "translate-y-4 border-[#b8f26e]/30",
                  )}
                >
                  <div className="flex h-full flex-col justify-between p-3">
                    <div className="h-2 w-10 rounded-full bg-white/15" />
                    <div className="flex items-end justify-between">
                      <div className="h-8 w-8 rounded-full bg-[#b8f26e]/25" />
                      {i === 1 ? <Monitor className="h-4 w-4 text-[#b8f26e]/70" /> : <Video className="h-4 w-4 text-white/30" />}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="how" className="border-t border-white/10 px-5 py-20 sm:px-8">
          <div className="mx-auto max-w-5xl">
            <h2 className="font-[family-name:var(--font-arena-display)] text-3xl text-white sm:text-4xl">
              One room. One problem. Live.
            </h2>
            <p className="mt-3 max-w-2xl text-white/55">
              No installs. Sign in, create a code, wait for your partner, start — then open LeetCode and share your editor.
            </p>
            <ul className="mt-12 grid gap-8 sm:grid-cols-3">
              {STEPS.map((step) => (
                <li key={step.title}>
                  <step.icon className="h-5 w-5 text-[#b8f26e]" />
                  <h3 className="mt-3 text-lg font-semibold text-white">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/55">{step.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="border-t border-white/10 px-5 py-16 sm:px-8">
          <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-6 rounded-3xl border border-white/10 bg-[#0d1620] px-6 py-10 sm:flex-row sm:items-center sm:px-10">
            <div>
              <h2 className="font-[family-name:var(--font-arena-display)] text-2xl text-white sm:text-3xl">
                Ready to grind?
              </h2>
              <p className="mt-2 text-sm text-white/55">Logged-in users go straight to create / join.</p>
            </div>
            <button
              type="button"
              onClick={enterArena}
              className="inline-flex items-center gap-2 rounded-full bg-[#b8f26e] px-6 py-3 text-sm font-semibold text-[#102010] hover:bg-[#c8ff86]"
            >
              {user ? "Open arena" : "Sign in & enter"} <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
