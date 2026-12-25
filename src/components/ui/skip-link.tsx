"use client";

import { useState } from "react";

function mainTarget() {
  return document.getElementById("main-content") ?? document.querySelector("main");
}

function skipToMain() {
  const main = mainTarget();
  if (!main) return;
  if (!main.hasAttribute("tabindex")) {
    main.setAttribute("tabindex", "-1");
    main.addEventListener(
      "blur",
      () => main.removeAttribute("tabindex"),
      { once: true },
    );
  }
  main.focus({ preventScroll: true });
  main.scrollIntoView({ block: "start" });
}

export function SkipLink() {
  const [visible, setVisible] = useState(false);

  return (
    <a
      href="#main-content"
      className={visible ? "skip-link is-visible" : "skip-link"}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
      onClick={(e) => {
        if (!mainTarget()) return;
        e.preventDefault();
        skipToMain();
      }}
    >
      Skip to main content
    </a>
  );
}
