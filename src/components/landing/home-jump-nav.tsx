"use client";

import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

const LINKS = [
  { href: "#post-requirement", label: "Find" },
  { href: "#featured-tutors", label: "Tutors" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#explore", label: "Subjects" },
  { href: "#why-mentr", label: "Why Mentr" },
  { href: "#faq", label: "Answers" },
] as const;

export function HomeJumpNav() {
  const [active, setActive] = useState<string>(LINKS[0].href);

  useEffect(() => {
    const ids = LINKS.map((link) => link.href.slice(1));
    const nodes = ids
      .map((id) => document.getElementById(id))
      .filter((node): node is HTMLElement => Boolean(node));
    if (nodes.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActive(`#${visible.target.id}`);
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0.15, 0.4] },
    );

    for (const node of nodes) observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <nav
      aria-label="On this page"
      className="sticky top-12 z-40 border-b border-hairline bg-cream/95 backdrop-blur-md short:top-11 sm:top-14 short:sm:top-12 lg:top-16 short:lg:top-12"
    >
      <div className="mx-auto flex max-w-[1400px] gap-1 overflow-x-auto px-3 py-2 [-ms-overflow-style:none] [scrollbar-width:none] sm:px-6 lg:px-8 [&::-webkit-scrollbar]:hidden">
        {LINKS.map((link) => (
          <a
            key={link.href}
            href={link.href}
            onClick={() => setActive(link.href)}
            className={cn(
              "shrink-0 rounded-full px-3 py-1.5 text-xs font-bold transition",
              active === link.href
                ? "bg-ink text-white"
                : "text-muted hover:bg-white hover:text-ink",
            )}
          >
            {link.label}
          </a>
        ))}
      </div>
    </nav>
  );
}
