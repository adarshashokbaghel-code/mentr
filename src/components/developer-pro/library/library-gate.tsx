"use client";

import { AptitudeCinemaShader } from "@/components/developer-pro/aptitude/aptitude-cinema-shader";
import { ArrowRight, BookOpen, Clapperboard, Code2, Folder, Search } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { LightStreaks } from "./light-streaks";
import { VOLUMES } from "./volumes";

gsap.registerPlugin(ScrollTrigger);

/**
 * Library door, built like the uGSOT LMS stage: a sticky viewport, words on
 * the left, and a CSS laptop whose lid swings open as you scroll.
 *
 * The laptop geometry and the scroll variables (--lid, --lift, --tilt,
 * --scale, --open, --screen, --glow) follow that stage. The screen is the
 * library a reader would open: a Mac desktop of covers, icons, and a dock.
 * The bed is Loop's shader, not the red aurora.
 */
const KEY_ROWS: number[][] = [
  [1.4, ...Array(12).fill(1), 1],
  [...Array(13).fill(1), 1.6],
  [1.6, ...Array(12).fill(1), 1.1],
  [1.9, ...Array(11).fill(1), 1.8],
  [2.4, ...Array(10).fill(1), 2.4],
  [1, 1, 1.2, 1.4, 5.6, 1.4, 1.2, 1, 1, 1],
];

const DESK_COVERS = ["cover-loop", "cover-oa", "cover-compiler"];

const DOCK = [
  { label: "Files", color: "#0a84ff", Icon: Folder },
  { label: "Guides", color: "#ff9f0a", Icon: BookOpen },
  { label: "Films", color: "#ff375f", Icon: Clapperboard },
  { label: "Code", color: "#30d158", Icon: Code2 },
  { label: "LinkedIn", color: "#0a66c2", Icon: InMark },
] as const;

function InMark({ className }: { className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path
        fill="currentColor"
        d="M4.7 9.2h3.1V20H4.7V9.2zM6.25 4c1 0 1.8.8 1.8 1.8S7.25 7.6 6.25 7.6 4.45 6.8 4.45 5.8 5.25 4 6.25 4zM10.2 9.2h3v1.48h.04c.42-.8 1.44-1.64 2.96-1.64 3.16 0 3.75 2.08 3.75 4.78V20h-3.1v-5.36c0-1.28-.02-2.92-1.78-2.92-1.78 0-2.05 1.4-2.05 2.84V20H10.2V9.2z"
      />
    </svg>
  );
}

const SIDEBAR = [
  { label: "Library", color: "#0a84ff", Icon: Folder, active: true },
  { label: "Guides", color: "#ff9f0a", Icon: BookOpen, active: false },
  { label: "Films", color: "#ff375f", Icon: Clapperboard, active: false },
  { label: "Posts", color: "#0a66c2", Icon: InMark, active: false },
];

/** The Mac display: menu bar, a Finder window of real covers, and a dock. */
function LibraryDesk() {
  const shelf = DESK_COVERS.flatMap((name) => {
    const volume = VOLUMES.find((item) => item.cover.includes(name));
    return volume ? [volume] : [];
  });
  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-[linear-gradient(165deg,#6ea8ff_0%,#7b61ff_38%,#1b2448_78%,#12141c_100%)] font-loop text-white">
      <div className="flex h-[7.2%] shrink-0 items-center gap-[1.15cqw] bg-black/25 px-[1.3cqw] text-[1.05cqw] backdrop-blur-md">
        <span className="font-medium tracking-[-0.03em]">Library</span>
        <span className="text-white/55">File</span>
        <span className="text-white/55">Edit</span>
        <span className="text-white/55">View</span>
        <span className="ml-auto flex items-center gap-[0.9cqw] text-white/80">
          <Search className="size-[1.15cqw]" strokeWidth={2.4} />
          <span className="font-loop-mono text-[0.95cqw]">9:41</span>
        </span>
      </div>

      <div className="mx-[1.5cqw] mt-[1.15cqw] flex min-h-0 flex-1 overflow-hidden rounded-[0.85cqw] bg-[#f4f4f6] text-[#1d1d1f] shadow-[0_1.2cqw_2.4cqw_rgb(0_0_0/0.28)]">
        <aside className="flex w-[23%] shrink-0 flex-col gap-[0.35cqw] bg-[#e7e7ea] px-[0.7cqw] py-[0.85cqw]">
          <div className="mb-[0.55cqw] flex gap-[0.38cqw] px-[0.35cqw]">
            <span className="size-[0.72cqw] rounded-full bg-[#ff5f57]" />
            <span className="size-[0.72cqw] rounded-full bg-[#febc2e]" />
            <span className="size-[0.72cqw] rounded-full bg-[#28c840]" />
          </div>
          {SIDEBAR.map((item) => (
            <div
              key={item.label}
              className={`flex items-center gap-[0.55cqw] rounded-[0.45cqw] px-[0.4cqw] py-[0.42cqw] text-[1.15cqw] ${item.active ? "bg-white font-medium shadow-[0_1px_0_rgb(0_0_0/0.04)]" : "text-[#3a3a3c]"}`}
            >
              <span
                className="grid size-[1.7cqw] shrink-0 place-items-center rounded-[0.38cqw] text-white"
                style={{ background: item.color }}
              >
                <item.Icon className="size-[1.05cqw]" strokeWidth={2.4} aria-hidden />
              </span>
              {item.label}
            </div>
          ))}
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-center gap-[0.7cqw] border-b border-black/8 px-[1.1cqw] py-[0.7cqw]">
            <span className="text-[1.15cqw] font-medium tracking-[-0.03em]">Library</span>
            <span className="ml-auto flex items-center gap-[0.35cqw] rounded-full bg-[#e6e6ea] px-[0.7cqw] py-[0.22cqw] text-[0.9cqw] text-[#6e6e73]">
              <Search className="size-[0.9cqw]" strokeWidth={2.4} />
              Search
            </span>
          </div>
          <div className="grid min-h-0 flex-1 grid-cols-3 content-center gap-[1.15cqw] overflow-hidden px-[1.2cqw] py-[1cqw]">
            {shelf.map((volume) => (
              <figure key={volume.href} className="flex min-w-0 flex-col">
                <img
                  src={volume.cover}
                  alt=""
                  className="aspect-[3/4] w-full rounded-[0.5cqw] object-cover shadow-[0_0.4cqw_1cqw_rgb(0_0_0/0.2)]"
                />
                <figcaption className="mt-[0.55cqw] truncate text-center text-[1.15cqw] leading-tight tracking-[-0.02em] text-[#1d1d1f]">
                  {volume.title}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto mb-[1.2cqw] mt-[0.85cqw] flex items-end gap-[0.85cqw] rounded-[1.35cqw] border border-white/30 bg-white/20 px-[1cqw] py-[0.6cqw] shadow-[0_0.7cqw_1.8cqw_rgb(0_0_0/0.25)] backdrop-blur-md">
        {DOCK.map((app) => (
          <span
            key={app.label}
            title={app.label}
            className="grid size-[4.1cqw] place-items-center rounded-[0.95cqw] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.4),0_0.25cqw_0.5cqw_rgb(0_0_0/0.25)]"
            style={{ background: `linear-gradient(180deg, color-mix(in srgb, ${app.color} 78%, white), ${app.color})` }}
          >
            <app.Icon className="size-[2.15cqw]" strokeWidth={2.2} aria-hidden />
          </span>
        ))}
      </div>
    </div>
  );
}

function Streaks() {
  return (
    <LightStreaks
      className="z-[1]"
      origin={(w, h, wide) => [wide ? w * 0.75 : w / 2, h * (wide ? 0.5 : 0.62)]}
      level={() => {
        const section = document.getElementById("library-gate");
        return section ? Number(gsap.getProperty(section, "--open")) || 0 : 1;
      }}
    />
  );
}

export function LibraryGate() {
  const root = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = words.current;
    const section = root.current;
    if (!el || !section) return;
    const ro = new ResizeObserver(([entry]) => {
      section.style.setProperty("--wh", `${entry.contentRect.height}px`);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const wide = window.matchMedia("(min-width: 1025px)").matches;
      gsap.set(el, {
        "--lid": "-80deg",
        "--lift": wide ? "15vh" : "5vh",
        "--scale": 0.78,
        "--tilt": "-3deg",
        "--open": 0,
        "--screen": 0,
        "--glow": 0,
      });
      const [at, len, ease] = wide ? [0.08, 0.62, "power2.in"] : [0.08, 0.5, "sine.inOut"];
      const tl = gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "bottom bottom",
            scrub: 1.2,
          },
        })
        .to(
          el,
          {
            "--lid": "-2deg",
            "--lift": "0vh",
            "--scale": 1,
            "--tilt": "-7deg",
            "--open": 1,
            duration: len,
            ease,
          },
          at,
        )
        .to(el, { "--screen": 1, duration: len * 0.7, ease }, at)
        .to(el, { "--glow": 1, duration: len * 0.42, ease: "none" }, at + len * 0.6)
        .to({}, { duration: Math.max(0.05, 1 - at - len) }, at + len);
      return () => {
        tl.scrollTrigger?.kill();
        tl.kill();
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <section className="border-t border-white/10 bg-[#100e0c] text-white antialiased" aria-labelledby="library-gate-title">
      <div
        ref={root}
        id="library-gate"
        className="relative h-[190vh] bg-[#100e0c] [--glow:1] [--lid:-2deg] [--lift:0vh] [--open:1] [--scale:1] [--screen:1] [--tilt:-7deg] min-[1025px]:h-[240vh] motion-reduce:h-auto"
      >
        <div className="sticky top-0 h-[100svh] min-h-[560px] overflow-hidden [--gt:calc(var(--wh,220px)+28px+var(--lw)*0.62)] [--lb:calc(50%-var(--gt)/2)] [--lw:76vw] [--lx:50%] md:[--lw:min(560px,60vw)] min-[1025px]:[--lx:75%] motion-reduce:relative motion-reduce:top-0">
          <AptitudeCinemaShader tone="library" className="absolute inset-0 h-full w-full" />
          <Streaks />

          <div
            aria-hidden
            className="pointer-events-none absolute bottom-[4vh] left-[var(--lx)] z-[1] h-[40vh] w-[min(1200px,110vw)] -translate-x-1/2 min-[1025px]:blur-[20px]"
            style={{
              background:
                "radial-gradient(50% 50% at 50% 50%, rgb(26 98 196 / calc(0.08 + var(--glow) * 0.28)), transparent 70%)",
            }}
          />

          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[calc(var(--open)*0.35)]"
            style={{
              background:
                "radial-gradient(75% 65% at 50% 30%, transparent 30%, rgb(0 0 0 / 0.82) 90%)",
            }}
          />

          <div className="absolute inset-x-0 top-[calc(50%-var(--gt)/2)] z-[1] min-[1025px]:top-1/2 min-[1025px]:-translate-y-1/2">
            <div className="mx-auto w-full max-w-[1512px] px-4 min-[1025px]:px-20">
              <div
                ref={words}
                className="mx-auto max-w-[440px] text-center min-[1025px]:mx-0 min-[1025px]:max-w-[min(520px,44vw)] min-[1025px]:text-left"
              >
                <h2
                  id="library-gate-title"
                  className="bg-[linear-gradient(180deg,#f4f8ff_0%,#8ebfff_42%,#2f78d6_72%,#fd882f_100%)] bg-clip-text font-loop text-[clamp(56px,min(7.4vw,11vh),104px)] font-medium leading-[0.9] tracking-[-0.055em] text-transparent"
                >
                  <span className="block">Content</span>
                  <span className="block">library</span>
                </h2>
                <p className="mx-auto mt-3 max-w-[24rem] font-loop text-[16px] leading-7 text-white/68 min-[1025px]:mx-0 min-[1025px]:mt-5">
                  A hall you can walk. Open a volume when you choose to read.
                </p>

                <Link
                  href="/library"
                  className="loop-blossom-bg mt-6 inline-flex h-12 items-center justify-center gap-2.5 rounded-[6px] px-7 font-loop text-[15px] font-medium tracking-[-0.01em] text-white shadow-[0_14px_36px_rgba(26,98,196,0.35),0_8px_20px_rgba(226,101,18,0.28)] transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-white"
                >
                  Enter library
                  <ArrowRight className="h-4 w-4" strokeWidth={2.25} />
                </Link>
              </div>
            </div>
          </div>

          <div className="pointer-events-none absolute inset-0 z-[2] [perspective-origin:var(--lx)_calc(58%+var(--lift))] [perspective:1500px]">
            <div className="absolute bottom-[var(--lb)] left-[var(--lx)] w-[var(--lw)] [transform-style:preserve-3d] [transform:translateX(-50%)_translateY(var(--lift))_scale(var(--scale))_rotateX(var(--tilt))] min-[1025px]:bottom-[22vh] min-[1025px]:w-[min(1000px,62vw,82vh)]">
              <div className="relative mx-auto aspect-[1552/978] w-[98.5%] origin-bottom [transform-style:preserve-3d] [transform:rotateX(var(--lid))]">
                <div className="absolute inset-0 rounded-[2.4%/4.2%] bg-[linear-gradient(180deg,#4a4e56_0%,#2a2e34_12%,#16181c_100%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.28),inset_0_0_0_1px_rgb(0_0_0/0.65)] [backface-visibility:hidden] [container-type:inline-size]">
                  <span className="absolute top-[1.05%] left-1/2 z-[2] h-[3.1%] w-[11%] -translate-x-1/2 rounded-b-[0.7cqw] bg-[#0a0c10] shadow-[inset_0_-1px_0_rgb(255_255_255/0.06)]" />
                  <span className="absolute top-[1.7%] left-1/2 z-[3] size-[0.42%] -translate-x-1/2 rounded-full bg-[#243044] shadow-[0_0_0_0.14cqw_#0a0c10,inset_0_0_0_0.5px_rgb(120_160_210/0.7)]" />
                  <div className="absolute inset-x-[1.15%] top-[5.4%] bottom-[2.6%] overflow-hidden rounded-[0.45cqw] bg-[#101218] opacity-[var(--screen)] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.8)]">
                    <LibraryDesk />
                    <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(118deg,rgb(255_255_255/0.05)_0%,transparent_36%)]" />
                  </div>
                </div>

                <div className="absolute inset-0 grid place-items-center rounded-[2.4%/4.2%] bg-[linear-gradient(165deg,#2c323c_0%,#14181e_42%,#0c0e12_100%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.22),inset_0_0_0_1px_rgb(255_255_255/0.06)] [backface-visibility:hidden] [transform:rotateX(180deg)]">
                  <span className="font-loop text-[clamp(18px,3.4vw,40px)] font-medium tracking-[-0.04em] text-white/90">
                    Loop
                  </span>
                </div>
              </div>

              <div className="absolute left-0 top-full aspect-[1.611] w-full origin-top [container-type:inline-size] [transform-style:preserve-3d] [transform:rotateX(90deg)]">
                <div className="absolute inset-0 rounded-[1.6%/2.8%] bg-[linear-gradient(180deg,#3a3e46_0%,#1c1f24_38%,#121418_100%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.2),inset_0_0_0_1px_rgb(0_0_0/0.55)]">
                  <div className="absolute inset-x-[24%] top-0 h-[1.8%] rounded-b-[4px] bg-[#07080a] shadow-[inset_0_1px_0_rgb(255_255_255/0.05)]" />
                  {["left-[3.2%]", "right-[3.2%]"].map((side) => (
                    <div
                      key={side}
                      className={`absolute ${side} top-[7%] h-[47%] w-[7.5%] opacity-70`}
                      style={{
                        backgroundImage: "radial-gradient(circle, rgb(0 0 0 / 0.85) 0 32%, transparent 38%)",
                        backgroundSize: "0.55cqw 0.55cqw",
                      }}
                    />
                  ))}
                  <div className="absolute inset-x-[12.5%] top-[6.5%] flex h-[48%] flex-col gap-[0.42cqw] rounded-[0.6cqw] bg-black/70 p-[0.45cqw]">
                    {KEY_ROWS.map((row, r) => (
                      <div key={r} className="flex min-h-0 gap-[0.42cqw]" style={{ flex: r === 0 ? 0.6 : 1 }}>
                        {row.map((grow, i) => (
                          <span
                            key={i}
                            className="min-w-0 rounded-[0.35cqw] bg-[linear-gradient(180deg,#3a3d44,#24282e)] shadow-[inset_0_0.08cqw_0_rgb(255_255_255/0.16),0_0.08cqw_0_rgb(0_0_0/0.6)]"
                            style={{ flex: grow }}
                          />
                        ))}
                      </div>
                    ))}
                  </div>
                  <div className="absolute left-1/2 top-[61%] h-[28%] w-[34%] -translate-x-1/2 rounded-[0.85cqw] bg-[linear-gradient(180deg,#32363e,#1c2026)] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.14),inset_0_1px_0_rgb(255_255_255/0.08)]" />
                </div>
                <div className="absolute inset-x-[0.6%] top-[99.6%] h-[1.4cqw] min-h-[6px] origin-top rounded-b-[10px] bg-[linear-gradient(180deg,#3a3e44,#0c0e12)] [transform:rotateX(-90deg)]" />
              </div>
            </div>
          </div>

          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] h-[16vh] bg-[linear-gradient(180deg,transparent,rgb(16_14_12/0.72)_60%,#100e0c)] opacity-[var(--open)]"
          />

          <p className="absolute bottom-[calc(var(--lb)-5vh-36px)] left-[var(--lx)] z-[3] -translate-x-1/2 font-loop-mono text-[12px] font-medium tracking-[0.04em] whitespace-nowrap text-white/60 opacity-[calc(1-var(--open)*4)] min-[1025px]:bottom-[13vh] motion-reduce:hidden">
            Scroll ↓ to open
          </p>
        </div>
      </div>

    </section>
  );
}
