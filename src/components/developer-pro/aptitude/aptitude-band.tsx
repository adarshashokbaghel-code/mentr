"use client";

import { AptitudeCinemaShader } from "@/components/developer-pro/aptitude/aptitude-cinema-shader";
import { AptitudeDesktop } from "@/components/developer-pro/aptitude/aptitude-desktop";
import "@/components/developer-pro/aptitude/aptitude-premium.css";
import { useDevProSmoothScroll } from "@/components/developer-pro/devpro-smooth-scroll";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChevronDown } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";

/** Typed on the cinema bed before the MacBook display fills the frame. */
const CINEMA_LINES = [
  "Interviews aren't only coding.",
  "Aptitude, DSA, and every OA round.",
] as const;
const CINEMA_FULL = `${CINEMA_LINES[0]}\n${CINEMA_LINES[1]}`;

/** Progress where dive ends — framed device size is FINAL from here through next section. */
const SETTLE_AT = 0.36;

gsap.registerPlugin(ScrollTrigger);

/** Match CSS device frames: phone 44 / tablet 22 / Mac 16. */
function deviceFrameRadius() {
  if (typeof window === "undefined") return 16;
  const w = window.innerWidth;
  if (w <= 639) return 36;
  if (w <= 1024) return 22;
  return 16;
}

/**
 * Landing [02] — cinematic shader + scroll-typed line,
 * then dive into the MacBook display (system enter).
 * Settled bezel frame is the final size — never shrinks past into the next section.
 */
export function AptitudeBand() {
  const gateRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const cinemaRef = useRef<HTMLDivElement>(null);
  const typeRef = useRef<HTMLParagraphElement>(null);
  const caretRef = useRef<HTMLSpanElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const bezelRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const depthRef = useRef<HTMLDivElement>(null);
  const smooth = useDevProSmoothScroll();
  const [showNextArrow, setShowNextArrow] = useState(false);
  const [holding, setHolding] = useState(false);
  const holdDrag = useRef<{ y: number; moved: boolean; pid: number } | null>(null);

  useEffect(() => {
    const gate = gateRef.current;
    const frame = frameRef.current;
    const cinema = cinemaRef.current;
    const typeEl = typeRef.current;
    const caret = caretRef.current;
    const stage = stageRef.current;
    const bezel = bezelRef.current;
    const content = contentRef.current;
    const depth = depthRef.current;
    if (!gate || !frame || !cinema || !typeEl || !stage || !content) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const setImmersive = (on: boolean) => {
      if (on) document.documentElement.dataset.aptitudeImmersive = "1";
      else delete document.documentElement.dataset.aptitudeImmersive;
    };

    /** Hide Loop nav while the Mac still owns most of the viewport (incl. after pin). */
    const syncImmersiveFromGate = () => {
      const rect = gate.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const visible = Math.min(rect.bottom, vh) - Math.max(rect.top, 0);
      const mostlyVisible = visible > vh * 0.45;
      setImmersive(mostlyVisible);
      /* Arrow only while the final Mac frame still fills the screen */
      const arrowOn =
        mostlyVisible && stage.classList.contains("aptitude-cover-stage--final");
      setShowNextArrow((prev) => (prev === arrowOn ? prev : arrowOn));
    };

    const paintType = (count: number) => {
      const slice = CINEMA_FULL.slice(0, Math.max(0, Math.min(CINEMA_FULL.length, count)));
      const parts = slice.split("\n");
      typeEl.replaceChildren();
      parts.forEach((line, i) => {
        const span = document.createElement("span");
        span.className = "aptitude-cinema-line";
        span.textContent = line;
        typeEl.appendChild(span);
        if (i < parts.length - 1) typeEl.appendChild(document.createElement("br"));
      });
    };

    /** Final framed Mac — same box through hold + scroll into next section. */
    const lockFinalFrame = () => {
      const wasFinal = stage.classList.contains("aptitude-cover-stage--final");
      stage.classList.add("aptitude-cover-stage--settled", "aptitude-cover-stage--final");
      if (!wasFinal) setShowNextArrow(true);
      gsap.set(stage, {
        rotateX: 0,
        scale: 1,
        yPercent: 0,
        xPercent: 0,
        x: 0,
        y: 0,
        z: 0,
        borderRadius: deviceFrameRadius(),
        boxShadow:
          "0 0 0 1.5px rgba(28, 32, 40, 0.45), 0 0 0 3px rgba(210, 214, 220, 0.22), 0 24px 64px rgba(4, 12, 32, 0.28)",
        force3D: true,
      });
      gsap.set(content, { opacity: 1, y: 0, scale: 1, visibility: "visible" });
      gsap.set(cinema, { opacity: 0, filter: "blur(20px) brightness(0.7)" });
      if (bezel) gsap.set(bezel, { opacity: 1 });
      if (depth) gsap.set(depth, { scale: 1, opacity: 1 });
      if (caret) gsap.set(caret, { opacity: 0 });
    };

    const unlockFinalFrame = () => {
      if (!stage.classList.contains("aptitude-cover-stage--final")) return;
      stage.classList.remove("aptitude-cover-stage--settled", "aptitude-cover-stage--final");
      setShowNextArrow(false);
    };

    if (reduced) {
      paintType(CINEMA_FULL.length);
      lockFinalFrame();
      setShowNextArrow(true);
      const sync = () => {
        const rect = gate.getBoundingClientRect();
        const vh = window.innerHeight || 1;
        setImmersive(rect.top <= 8 && rect.bottom >= vh * 0.55);
      };
      sync();
      window.addEventListener("scroll", sync, { passive: true });
      return () => {
        window.removeEventListener("scroll", sync);
        setImmersive(false);
      };
    }

    const typeState = { n: 0 };
    paintType(0);

    gsap.set(stage, {
      transformOrigin: "50% 12%",
      rotateX: 22,
      scale: 0.72,
      yPercent: 95,
      borderRadius: Math.max(20, deviceFrameRadius()),
      boxShadow:
        "0 0 0 1.5px rgba(28, 32, 40, 0.55), 0 0 0 3px rgba(210, 214, 220, 0.35), 0 40px 100px rgba(4, 12, 32, 0.5), 0 12px 28px rgba(4, 12, 32, 0.28)",
      force3D: true,
    });
    gsap.set(content, { opacity: 0, y: 20, scale: 0.99 });
    gsap.set(cinema, { opacity: 1, filter: "blur(0px) brightness(1)" });
    if (bezel) gsap.set(bezel, { opacity: 1 });
    if (depth) gsap.set(depth, { scale: 1.08, opacity: 0.9 });
    if (caret) gsap.set(caret, { opacity: 1 });

    let settled = false;

    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: gate,
        start: "top top",
        /* Dive to final frame, short hold, then next section — no further size change */
        end: () =>
          `+=${Math.round(window.innerHeight * (window.innerWidth <= 639 ? 1.1 : window.innerWidth <= 1024 ? 1.45 : 2.6))}`,
        pin: true,
        pinSpacing: true,
        scrub: window.innerWidth <= 1024 ? 0.12 : 0.4,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          syncImmersiveFromGate();
          if (self.progress >= SETTLE_AT) {
            settled = true;
            /* Re-assert every tick past settle so scrub can't shrink the frame */
            lockFinalFrame();
          } else if (settled) {
            /* Scroll back past settle — unlock so the dive reverses */
            settled = false;
            unlockFinalFrame();
          }
        },
        onLeave: () => {
          /* Entering next section — keep THIS framed size, never shrink */
          settled = true;
          lockFinalFrame();
          syncImmersiveFromGate();
        },
        onLeaveBack: () => {
          settled = false;
          unlockFinalFrame();
          syncImmersiveFromGate();
        },
        onEnterBack: () => {
          settled = true;
          lockFinalFrame();
          syncImmersiveFromGate();
        },
      },
    });

    window.addEventListener("scroll", syncImmersiveFromGate, { passive: true });
    window.addEventListener("resize", syncImmersiveFromGate, { passive: true });

    // —— Dive in (ends at SETTLE_AT) ——
    tl.to(
      typeState,
      {
        n: CINEMA_FULL.length,
        duration: 0.18,
        onUpdate: () => paintType(Math.round(typeState.n)),
      },
      0,
    );
    tl.to({}, { duration: 0.04 }, 0.18);

    tl.to(
      stage,
      {
        rotateX: 8,
        scale: 0.84,
        yPercent: 16,
        duration: 0.08,
      },
      0.22,
    );

    tl.to(
      stage,
      {
        rotateX: 0,
        scale: 1,
        yPercent: 0,
        borderRadius: deviceFrameRadius(),
        boxShadow:
          "0 0 0 1.5px rgba(28, 32, 40, 0.45), 0 0 0 3px rgba(210, 214, 220, 0.22), 0 24px 64px rgba(4, 12, 32, 0.28)",
        duration: 0.14,
        onComplete: () => {
          settled = true;
          lockFinalFrame();
        },
      },
      0.3,
    );

    if (depth) {
      tl.to(depth, { scale: 1, opacity: 1, duration: 0.14 }, 0.3);
    }

    tl.to(
      cinema,
      {
        opacity: 0,
        filter: "blur(20px) brightness(0.7)",
        duration: 0.08,
      },
      0.32,
    );
    if (caret) tl.to(caret, { opacity: 0, duration: 0.04 }, 0.3);

    tl.to(
      content,
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.08,
        onComplete: () => {
          settled = true;
          lockFinalFrame();
        },
      },
      0.34,
    );

    // —— Hold at FINAL framed size, then pin ends → next section ——
    tl.to({}, { duration: 0.9 }, SETTLE_AT);

    return () => {
      window.removeEventListener("scroll", syncImmersiveFromGate);
      window.removeEventListener("resize", syncImmersiveFromGate);
      tl.scrollTrigger?.kill();
      tl.kill();
      setImmersive(false);
    };
  }, []);

  return (
    <section
      ref={gateRef}
      className="aptitude-cover-gate relative min-h-[100dvh]"
      aria-labelledby="aptitude-band-title"
    >
      <div
        ref={frameRef}
        className="aptitude-cover-frame relative z-[95] h-[100dvh] min-h-[100dvh] w-full overflow-hidden"
      >
        <div
          ref={cinemaRef}
          className="aptitude-cinema absolute inset-0 z-[1] flex items-center justify-center"
        >
          <AptitudeCinemaShader className="absolute inset-0 h-full w-full" />
          <div className="aptitude-cinema-scrim" aria-hidden />
          <div className="aptitude-cinema-copy relative z-[1] mx-auto w-full max-w-[1100px] px-5 text-center sm:px-10">
            <p className="aptitude-cinema-kicker font-loop-mono text-[11px] uppercase">
              Loop
            </p>
            <p
              ref={typeRef}
              className="aptitude-cinema-type mt-5 font-loop font-medium tracking-[-0.045em]"
              aria-live="polite"
            />
            <span
              ref={caretRef}
              className="aptitude-cinema-caret mx-auto mt-4 block h-[1.1em] w-[0.07em]"
              aria-hidden
            />
          </div>
        </div>

        <div
          ref={stageRef}
          className="aptitude-premium aptitude-premium--stage aptitude-cover-stage absolute inset-0 z-[2] flex flex-col will-change-transform"
        >
          <div ref={bezelRef} className="aptitude-macbook-bezel" aria-hidden>
            <div className="aptitude-macbook-notch">
              <span className="aptitude-macbook-camera" />
            </div>
          </div>

          <div ref={depthRef} className="aptitude-cover-depth" aria-hidden>
            <AptitudeCinemaShader tone="light" className="aptitude-premium-shader" />
            <div className="aptitude-premium-shader-veil" />
            <div className="aptitude-premium-grid" />
            <div className="aptitude-premium-shine" />
            <div className="aptitude-premium-noise" />
          </div>

          <div
            ref={contentRef}
            className="aptitude-premium-content relative z-[3] flex min-h-0 flex-1 flex-col"
          >
            <AptitudeDesktop className="absolute inset-0 min-h-0" />
          </div>
        </div>

        <button
          type="button"
          className={`aptitude-next-arrow${showNextArrow ? " aptitude-next-arrow--on" : ""}${holding ? " aptitude-next-arrow--hold" : ""}`}
          aria-label="Hold and drag to continue down"
          onPointerDown={(e: ReactPointerEvent<HTMLButtonElement>) => {
            if (e.button !== 0) return;
            e.preventDefault();
            e.stopPropagation();
            const target = e.currentTarget;
            target.setPointerCapture(e.pointerId);
            holdDrag.current = { y: e.clientY, moved: false, pid: e.pointerId };
            setHolding(true);
            smooth?.beginScrub();
          }}
          onPointerMove={(e: ReactPointerEvent<HTMLButtonElement>) => {
            const d = holdDrag.current;
            if (!d || e.pointerId !== d.pid) return;
            const dy = e.clientY - d.y;
            if (Math.abs(dy) < 1) return;
            d.moved = true;
            d.y = e.clientY;
            /* Arrow only drives forward — drag up or down both scroll down; back = normal wheel */
            smooth?.scrollBy(Math.abs(dy) * 2.4);
          }}
          onPointerUp={(e: ReactPointerEvent<HTMLButtonElement>) => {
            const d = holdDrag.current;
            if (!d || e.pointerId !== d.pid) return;
            try {
              e.currentTarget.releasePointerCapture(e.pointerId);
            } catch {
              /* already released */
            }
            const wasTap = !d.moved;
            holdDrag.current = null;
            setHolding(false);
            smooth?.endScrub();
            if (wasTap) {
              smooth?.scrollTo("#devpro-keep-going", { offset: 0 });
            }
          }}
          onPointerCancel={() => {
            holdDrag.current = null;
            setHolding(false);
            smooth?.endScrub();
          }}
        >
          <ChevronDown className="aptitude-next-arrow__icon" strokeWidth={2} aria-hidden />
        </button>
      </div>
    </section>
  );
}
