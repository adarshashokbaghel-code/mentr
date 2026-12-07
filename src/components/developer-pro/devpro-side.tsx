"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import "./devpro-side.css";

/** Right-hand block. The loader copy is already open. The page copy opens with it, filled. */
export function SideMotion({
  label,
  children,
  present,
}: {
  label: string;
  children: ReactNode;
  present?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState(Boolean(present));
  const [open, setOpen] = useState(Boolean(present));

  useEffect(() => {
    const node = ref.current;
    if (!node || present) return;
    let dead = false;

    const field = node.parentElement?.querySelector(".hero-field");

    let started = false;

    const play = () => {
      if (dead || started) return;
      started = true;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      field?.classList.add("is-spread");
      setLines(true);
      if (reduced) {
        setOpen(true);
        return;
      }
      // Lines draw first, then the cards fill.
      window.setTimeout(() => {
        if (!dead) setOpen(true);
      }, 280);
    };

    const playAfterCover = () => {
      const cover = document.getElementById("devpro-preloader");
      if (!cover) {
        play();
        return;
      }
      // The cover is already sliding off. Draw the outlines as it clears.
      window.setTimeout(() => {
        if (!dead) play();
      }, 520);
    };

    const host = node.closest("#devpro-preloader");
    if (host) {
      const sync = () => {
        if (host.classList.contains("is-lines") || host.classList.contains("is-live")) setLines(true);
        if (host.classList.contains("is-live")) setOpen(true);
      };
      sync();
      const mo = new MutationObserver(sync);
      mo.observe(host, { attributes: true, attributeFilter: ["class"] });
      return () => {
        dead = true;
        mo.disconnect();
      };
    }

    const pre = document.getElementById("devpro-preloader");
    if (!pre) {
      play();
      return () => {
        dead = true;
      };
    }

    const settle = () => {
      if (!dead) playAfterCover();
    };
    window.addEventListener("devpro-reveal", settle, { once: true });
    const watch = window.setInterval(() => {
      if (dead || started) return;
      if (!document.getElementById("devpro-preloader")) play();
    }, 200);
    const fallback = window.setTimeout(settle, 7000);
    return () => {
      dead = true;
      window.clearInterval(watch);
      window.clearTimeout(fallback);
      window.removeEventListener("devpro-reveal", settle);
    };
  }, [present]);

  return (
    <div
      ref={ref}
      className={`side-motion absolute inset-0${lines ? " is-lines" : ""}${open ? " is-open" : ""}`}
      aria-label={label}
    >
      {children}
    </div>
  );
}
