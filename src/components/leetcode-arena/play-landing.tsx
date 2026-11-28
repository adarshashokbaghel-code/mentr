"use client";

import { useAuth } from "@/components/auth/auth-provider";
import { Footer } from "@/components/landing/footer";
import { Navbar } from "@/components/landing/navbar";
import "@/components/leetcode-arena/arena-theme.css";
import { ArrowRight, Crosshair, Eye, Lock, Monitor, Terminal, Users, Zap } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";

const STEPS = [
  {
    n: "01",
    icon: Users,
    title: "Assemble",
    text: "Host drops a 6-character code. Two enter. The room arms itself.",
  },
  {
    n: "02",
    icon: Crosshair,
    title: "Lock target",
    text: "Countdown. Generate. We hunt a LeetCode problem and pin it for everyone.",
  },
  {
    n: "03",
    icon: Eye,
    title: "Share & grind",
    text: "Grant screen share, open the question, float your cam — solve under watch.",
  },
];

const PILLARS = [
  { k: "WebRTC", v: "Live cams + screen" },
  { k: "Realtime", v: "Supabase signaling" },
  { k: "Vercel", v: "Hobby-ready deploy" },
  { k: "Mesh", v: "2–3 peers / room" },
];

export function PlayLeetcodeLanding() {
  const { user, loading, openRoleChooser } = useAuth();
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = heroRef.current;
    if (!root) return;
    const nodes = root.querySelectorAll<HTMLElement>("[data-rise]");
    nodes.forEach((node, i) => {
      node.animate(
        [
          { opacity: 0, transform: "translateY(18px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        {
          duration: 650,
          delay: 90 * i,
          fill: "forwards",
          easing: "cubic-bezier(.16,1,.3,1)",
        },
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
    <div className="arena-root arena-landing min-h-screen">
      <Navbar />
      <main>
        {/* HERO — brand first, one composition */}
        <section ref={heroRef} className="relative isolate min-h-[100dvh] overflow-hidden">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 70% 55% at 78% 12%, rgba(57,255,120,0.22), transparent 55%), radial-gradient(ellipse 45% 40% at 8% 88%, rgba(10,92,50,0.35), transparent 50%), linear-gradient(180deg, #010503 0%, #041108 55%, #020805 100%)",
            }}
          />
          <div aria-hidden className="arena-grid-bg pointer-events-none absolute inset-0 opacity-60" />
          <div aria-hidden className="arena-scan absolute inset-0 opacity-40" />
          <div
            aria-hidden
            className="pointer-events-none absolute -right-24 top-24 h-[420px] w-[420px] rounded-full border border-[rgba(57,255,120,0.12)]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -right-8 top-40 h-[280px] w-[280px] rounded-full border border-[rgba(57,255,120,0.2)]"
            style={{ animation: "arena-pulse-ring 3.2s ease-out infinite" }}
          />

          <div className="relative mx-auto flex min-h-[100dvh] max-w-6xl flex-col justify-end px-5 pb-16 pt-28 sm:justify-center sm:px-8 sm:pb-24">
            <p
              data-rise
              className="font-mono-arena text-[11px] uppercase tracking-[0.35em] text-[var(--arena-green)] opacity-0"
            >
              Mentr // classified ops
            </p>
            <h1
              data-rise
              className="font-display mt-4 max-w-4xl text-5xl font-extrabold leading-[0.92] tracking-tight text-[var(--arena-green)] opacity-0 sm:text-7xl md:text-8xl"
            >
              DOOM
              <span className="block text-white">ARENA</span>
            </h1>
            <p
              data-rise
              className="mt-2 font-display text-xl font-semibold tracking-wide text-white/80 opacity-0 sm:text-2xl"
            >
              LeetCode. Live. No mercy.
            </p>
            <p data-rise className="mt-5 max-w-lg text-sm leading-relaxed text-[var(--arena-muted)] opacity-0 sm:text-base">
              Pair rooms with face cams, full screen share, and one random problem. Green terminal
              discipline — HackerRank grit, Latveria precision.
            </p>

            <div data-rise className="mt-8 flex flex-wrap items-center gap-3 opacity-0">
              <button type="button" onClick={enterArena} disabled={loading} className="arena-btn-primary">
                Enter arena <ArrowRight className="h-4 w-4" />
              </button>
              <Link href="#protocol" className="arena-btn-ghost">
                <Terminal className="h-3.5 w-3.5" /> Protocol
              </Link>
            </div>

            {/* Full-bleed stage visual — edge to edge feel via wide strip */}
            <div
              data-rise
              className="relative mt-12 w-full max-w-4xl overflow-hidden border border-[var(--arena-line)] opacity-0"
              style={{ boxShadow: "var(--arena-glow)" }}
            >
              <div className="flex items-center gap-2 border-b border-[var(--arena-line)] bg-[var(--arena-panel)] px-3 py-2">
                <span className="h-2 w-2 rounded-full bg-[var(--arena-green)]" />
                <span className="font-mono-arena text-[10px] uppercase tracking-[0.2em] text-[var(--arena-muted)]">
                  live_feed · encrypted
                </span>
              </div>
              <div className="relative grid aspect-[21/9] grid-cols-3 gap-px bg-[var(--arena-line)] sm:aspect-[2.4/1]">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="relative flex flex-col justify-between bg-[var(--arena-bg)] p-3 sm:p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-arena text-[9px] text-[var(--arena-green)]/70">
                        CAM_{i + 1}
                      </span>
                      {i === 1 ? (
                        <Monitor className="h-3.5 w-3.5 text-[var(--arena-green)]" />
                      ) : (
                        <Zap className="h-3.5 w-3.5 text-white/25" />
                      )}
                    </div>
                    <div
                      className="mx-auto my-2 h-10 w-10 rounded-full border border-[var(--arena-line-strong)] bg-[rgba(57,255,120,0.08)] sm:h-14 sm:w-14"
                      style={i === 1 ? { boxShadow: "var(--arena-glow)" } : undefined}
                    />
                    <div className="h-1 w-1/2 bg-[rgba(57,255,120,0.25)]" />
                  </div>
                ))}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[var(--arena-void)] to-transparent" />
              </div>
            </div>
          </div>
        </section>

        {/* PROTOCOL */}
        <section id="protocol" className="relative border-t border-[var(--arena-line)] px-5 py-20 sm:px-8">
          <div className="arena-grid-bg pointer-events-none absolute inset-0 opacity-30" />
          <div className="relative mx-auto max-w-5xl">
            <p className="font-mono-arena text-[11px] uppercase tracking-[0.3em] text-[var(--arena-green)]">
              // protocol
            </p>
            <h2 className="font-display mt-3 text-3xl font-bold tracking-tight text-white sm:text-5xl">
              Three beats. One kill.
            </h2>
            <p className="mt-3 max-w-xl text-sm text-[var(--arena-muted)] sm:text-base">
              Join → countdown → generate → share. No clutter. No soft UI.
            </p>
            <ul className="mt-12 grid gap-4 sm:grid-cols-3">
              {STEPS.map((step) => (
                <li key={step.n} className="arena-panel relative overflow-hidden p-5">
                  <span className="font-mono-arena text-3xl font-bold text-[var(--arena-green)]/25">
                    {step.n}
                  </span>
                  <step.icon className="mt-4 h-5 w-5 text-[var(--arena-green)]" />
                  <h3 className="font-display mt-3 text-lg font-bold text-white">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--arena-muted)]">{step.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* SPECS */}
        <section className="border-t border-[var(--arena-line)] px-5 py-16 sm:px-8">
          <div className="mx-auto grid max-w-5xl gap-3 sm:grid-cols-4">
            {PILLARS.map((p) => (
              <div key={p.k} className="arena-panel px-4 py-5">
                <p className="font-mono-arena text-[10px] uppercase tracking-[0.25em] text-[var(--arena-green)]">
                  {p.k}
                </p>
                <p className="mt-2 text-sm font-semibold text-white">{p.v}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-[var(--arena-line)] px-5 py-16 sm:px-8">
          <div
            className="relative mx-auto flex max-w-5xl flex-col items-start justify-between gap-8 overflow-hidden border border-[var(--arena-line-strong)] bg-[var(--arena-panel)] px-6 py-10 sm:flex-row sm:items-center sm:px-10"
            style={{ boxShadow: "var(--arena-glow)" }}
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-y-0 right-0 w-1/2 opacity-40"
              style={{
                background:
                  "radial-gradient(ellipse at right, rgba(57,255,120,0.25), transparent 70%)",
              }}
            />
            <div className="relative">
              <div className="flex items-center gap-2 text-[var(--arena-green)]">
                <Lock className="h-4 w-4" />
                <span className="font-mono-arena text-[10px] uppercase tracking-[0.3em]">
                  clearance required
                </span>
              </div>
              <h2 className="font-display mt-3 text-2xl font-bold text-white sm:text-4xl">
                Suit up. Code dies here.
              </h2>
              <p className="mt-2 max-w-md text-sm text-[var(--arena-muted)]">
                Sign in once. Create a code. Wait for your co-conspirator. Then generate the problem.
              </p>
            </div>
            <button type="button" onClick={enterArena} className="arena-btn-primary relative shrink-0">
              {user ? "Open arena" : "Sign in & enter"} <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
