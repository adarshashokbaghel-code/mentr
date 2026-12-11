"use client";

import { AptitudeCinemaShader } from "@/components/developer-pro/aptitude/aptitude-cinema-shader";
import { ArrowRight } from "lucide-react";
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
 * library a reader would open: one book, open on the desk. The bed
 * is Loop's shader, not the red aurora.
 */
const KEY_ROWS: number[][] = [
  [1.4, ...Array(12).fill(1), 1],
  [...Array(13).fill(1), 1.6],
  [1.6, ...Array(12).fill(1), 1.1],
  [1.9, ...Array(11).fill(1), 1.8],
  [2.4, ...Array(10).fill(1), 2.4],
  [1, 1, 1.2, 1.4, 5.6, 1.4, 1.2, 1, 1, 1],
];

/** The page on the display: one open book, both pages filled. */
function LibraryDesk() {
  const reading = VOLUMES[0];
  return (
    <div className="flex h-full w-full flex-col bg-[#16130f] font-loop text-[#1c1916]">
      <div className="flex items-center justify-between px-[1.5cqw] py-[0.55cqw]">
        <span className="text-[1.05cqw] tracking-[-0.02em] text-white/70">Content library</span>
        <span className="font-loop-mono text-[0.78cqw] font-medium uppercase tracking-[0.14em] text-[#fd9a4a]">
          Free · lifetime
        </span>
      </div>
      <div className="flex min-h-0 flex-1 px-[1.15cqw] pb-[1.05cqw]">
        <article className="flex min-w-0 flex-1 flex-col rounded-l-[0.45cqw] bg-[#f4efe6] px-[1.7cqw] py-[1.35cqw] shadow-[inset_-1px_0_0_rgb(28_25_22/0.08)]">
          <p className="font-loop-mono text-[0.78cqw] font-medium uppercase tracking-[0.16em] text-[#8a5a32]">
            {reading.kind}
          </p>
          <h3 className="mt-[0.45cqw] text-[2.15cqw] font-medium leading-[1.05] tracking-[-0.04em]">{reading.title}</h3>
          <p className="mt-[1.05cqw] text-[1.18cqw] leading-[1.45] text-[#3c3832]">{reading.sheets[0]}</p>
          <p className="mt-[0.75cqw] text-[1.18cqw] leading-[1.45] text-[#3c3832]">{reading.sheets[1]}</p>
          <p className="mt-auto pt-[1cqw] font-loop-mono text-[0.75cqw] tracking-[0.14em] text-[#8c8378]">1</p>
        </article>
        <article className="flex min-w-0 flex-1 flex-col rounded-r-[0.45cqw] bg-[#fbf7f1] px-[1.7cqw] py-[1.35cqw]">
          <p className="text-[1.18cqw] leading-[1.45] text-[#3c3832]">{reading.sheets[2]}</p>
          <p className="mt-[0.75cqw] text-[1.18cqw] leading-[1.45] text-[#3c3832]">{reading.sheets[3]}</p>
          <p className="mt-auto pt-[1cqw] text-right font-loop-mono text-[0.75cqw] tracking-[0.14em] text-[#8c8378]">2</p>
        </article>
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

                <div className="mt-5 flex flex-wrap items-end justify-center gap-x-6 gap-y-2 min-[1025px]:justify-start">
                  <p>
                    <span className="block font-loop-mono text-[10px] font-medium uppercase tracking-[0.2em] text-[#fd9a4a]">
                      Cut
                    </span>
                    <span className="relative mt-1 inline-block font-loop text-[22px] font-medium leading-none tracking-[-0.04em] text-white/60">
                      <span className="sr-only">Was </span>
                      ₹999
                      <span
                        className="absolute top-1/2 right-[-8%] left-[-4%] h-[1.5px] -translate-y-1/2 bg-[#fd882f]"
                        aria-hidden
                      />
                    </span>
                  </p>
                  <p className="font-loop text-[40px] font-medium leading-none tracking-[-0.045em]">₹0</p>
                  <p className="loop-blossom-text pb-0.5 font-loop text-[28px] font-medium leading-none tracking-[-0.03em]">
                    Lifetime
                  </p>
                </div>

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
