import React, { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Easing, Img, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";

export const FPS = 60;

const fontHandle = delayRender("fonts");
Promise.all(
  [
    new FontFace("Geist", `url(${staticFile("fonts/geist-latin.woff2")})`, { weight: "100 900" }),
    new FontFace("Geist Mono", `url(${staticFile("fonts/geist-mono-latin.woff2")})`, { weight: "100 900" }),
  ].map((f) => f.load().then((l) => (document.fonts as unknown as Set<FontFace>).add(l))),
).then(() => continueRender(fontHandle));

export const SANS = "Geist, system-ui, sans-serif";
export const MONO = "'Geist Mono', ui-monospace, monospace";

export const ACCENT = "#0076ff";
export const ACCENT_D = "#4c9bff";
export const GREEN = "#10b981";

export const LIGHT = { field: "#f7f6f3", field2: "#efece6", rule: "#e6e1d8", quiet: "#6f6a63", faint: "#9c968e", type: "#17161a", card: "#ffffff", elev: "#ffffff", editor: "#ffffff", dark: false };
export const DARK = { field: "#121110", field2: "#262522", rule: "#3a3732", quiet: "#c9c0b4", faint: "#8f897f", type: "#f5f2ea", card: "#1e1d1b", elev: "#262522", editor: "#1a1917", dark: true };
export type Theme = typeof LIGHT;

export type Peer = { name: string; color: string; av: string };
export const AARAV: Peer = { name: "Aarav", color: ACCENT, av: "06" };
export const RIYA: Peer = { name: "Riya", color: "#d9480f", av: "18" };
export const KABIR: Peer = { name: "Kabir", color: "#0f8a5f", av: "12" };
export const ALL: Peer[] = [
  AARAV, RIYA, KABIR,
  { name: "Meera", color: "#c2255c", av: "03" },
  { name: "Dev", color: "#7048e8", av: "20" },
  { name: "Isha", color: "#a86b00", av: "09" },
  { name: "Zoya", color: "#0b7f99", av: "13" },
  { name: "Nikhil", color: "#5c7c1a", av: "17" },
];

export const useT = () => useCurrentFrame() / FPS;
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const out = Easing.bezier(0.16, 1, 0.3, 1);
export const io = Easing.bezier(0.7, 0, 0.2, 1);
export const soft = Easing.bezier(0.45, 0, 0.2, 1);
export const inn = Easing.bezier(0.6, 0, 0.9, 0.4);
export const back = Easing.bezier(0.34, 1.45, 0.64, 1);
export const lin = (x: number) => x;
export const p = (t: number, a: number, d: number, e: (x: number) => number = out) => e(clamp((t - a) / d));

/** Keyframed track: [time, ...values] */
export function track(t: number, k: number[][], e: (x: number) => number = io): number[] {
  if (t <= k[0][0]) return k[0].slice(1);
  for (let i = 0; i < k.length - 1; i++) {
    const [t0, ...a] = k[i];
    const [t1, ...b] = k[i + 1];
    if (t <= t1) {
      const q = e(clamp((t - t0) / (t1 - t0)));
      return a.map((v, j) => lerp(v, b[j], q));
    }
  }
  return k[k.length - 1].slice(1);
}

export const row = (gap = 0, s: CSSProperties = {}): CSSProperties => ({ display: "flex", alignItems: "center", gap, ...s });
export const abs = (left: number, top: number, s: CSSProperties = {}): CSSProperties => ({ position: "absolute", left, top, ...s });

/* ---------- backdrop: faint frame rules and a dot field ---------- */
const DOTS = (() => {
  const pts: [number, number, number][] = [];
  let s = 7;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let y = 0; y < 9; y++)
    for (let x = 0; x < 160; x++) {
      const wave = 0.5 + 0.5 * Math.sin(x * 0.11 + y * 0.5) * Math.sin(x * 0.037);
      if (r() < wave * (y / 9) * 0.9) pts.push([x * 12 + 4, 960 + y * 12, 0.3 + r() * 0.7]);
    }
  return pts;
})();

export function Backdrop({ dark = false, drift = 0 }: { dark?: boolean; drift?: number }) {
  const line = dark ? "rgba(245,242,234,0.07)" : "rgba(23,22,26,0.07)";
  const dot = dark ? "245,242,234" : "23,22,26";
  return (
    <AbsoluteFill style={{ background: dark ? "#121110" : "#f7f6f3", overflow: "hidden" }}>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {[120, 1800].map((x) => <line key={x} x1={x} x2={x} y1={0} y2={1080} stroke={line} strokeWidth={1.5} />)}
        {[110, 950].map((y) => <line key={y} x1={0} x2={1920} y1={y} y2={y} stroke={line} strokeWidth={1.5} />)}
        <g transform={`translate(${-(drift % 12)} 0)`}>
          {DOTS.map(([x, y, o], i) => <rect key={i} x={x} y={y} width={4} height={4} fill={`rgba(${dot},${o * (dark ? 0.16 : 0.13)})`} />)}
        </g>
      </svg>
    </AbsoluteFill>
  );
}

/* ---------- kinetic headline ---------- */
export function Headline({ t, lines, size = 104, stagger = 0.075, start = 0, accentAll = false, color = LIGHT.type, exit }: { t: number; lines: string[]; size?: number; stagger?: number; start?: number; accentAll?: boolean; color?: string; exit?: number }) {
  let i = 0;
  const ex = exit === undefined ? 0 : p(t, exit, 0.22, inn);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", fontFamily: SANS }}>
      <div style={{ fontSize: size, fontWeight: 520, letterSpacing: "-0.035em", lineHeight: 1.12, textAlign: "center", transform: `scale(${1 + t * 0.018 - ex * 0.04})`, opacity: 1 - ex, filter: ex > 0 ? `blur(${ex * 10}px)` : undefined }}>
        {lines.map((l, li) => (
          <div key={li} style={{ whiteSpace: "nowrap" }}>
            {l.split(" ").map((w, wi) => {
              const n = i++;
              const acc = w.startsWith("*") || accentAll;
              const q = p(t, start + n * stagger, 0.6);
              const side = (n % 2 ? 1 : -1) * 18;
              return (
                <span key={wi} style={{ display: "inline-block", marginRight: wi < l.split(" ").length - 1 ? "0.24em" : 0, color: acc ? ACCENT : color, opacity: clamp(q * 1.4) * lerp(0.3, 1, q), transform: `translate(${side * (1 - q)}px, ${(1 - q) * size * 0.7}px) rotate(${(1 - q) * (n % 2 ? 4 : -3)}deg) scale(${lerp(1.12, 1, q)})`, filter: q < 0.98 ? `blur(${(1 - q) * 9}px)` : undefined }}>
                  {w.replace("*", "")}
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
}

/* ---------- pixel grid loader ---------- */
export function PixelLoader({ t, label, dur }: { t: number; label: string; dur: number }) {
  const cells = [];
  const ex = p(t, dur - 0.16, 0.16, inn);
  for (let y = 0; y < 4; y++)
    for (let x = 0; x < 4; x++) {
      const appear = p(t, ((x * 7 + y * 3) % 5) * 0.025, 0.14);
      const wave = (t * 9 - y) % 5;
      const on = wave >= 0 && wave < 1.3;
      cells.push(<div key={`${x}${y}`} style={{ width: 44, height: 44, borderRadius: 3, background: on ? ACCENT : "#d9eaff", transform: `scale(${appear})` }} />);
    }
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: 1 - ex, transform: `scale(${1 - ex * 0.3})` }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,44px)", gap: 14 }}>{cells}</div>
      <div style={{ fontFamily: MONO, fontSize: 44, color: LIGHT.type, marginTop: 56, letterSpacing: "-0.02em", opacity: p(t, 0.08, 0.2) }}>{label}</div>
    </AbsoluteFill>
  );
}

/* ---------- avatars ---------- */
export function Avatar({ peer, size, ring = true, gap = "#fff" }: { peer: Peer; size: number; ring?: boolean; gap?: string }) {
  const r = Math.max(1.5, size / 14);
  return (
    <span style={{ display: "inline-flex", width: size, height: size, borderRadius: "50%", overflow: "hidden", flexShrink: 0, background: gap, boxShadow: ring ? `0 0 0 ${r}px ${gap}, 0 0 0 ${r * 2.3}px ${peer.color}` : `0 0 0 1px ${LIGHT.rule}` }}>
      <Img src={staticFile(`avatars/${peer.av}.svg`)} style={{ width: size, height: size }} />
    </span>
  );
}

/* ---------- named pointer ---------- */
export function Pointer({ x, y, peer, scale = 1, press = 0, opacity = 1, ripple = -1 }: { x: number; y: number; peer: Peer; scale?: number; press?: number; opacity?: number; ripple?: number }) {
  return (
    <div style={abs(x, y, { transform: `scale(${scale})`, transformOrigin: "0 0", opacity, zIndex: 50 })}>
      {ripple >= 0 && ripple < 1 && (
        <div style={abs(-40, -40, { width: 80, height: 80, borderRadius: "50%", border: `4px solid ${peer.color}`, background: `${peer.color}22`, transform: `scale(${0.2 + ripple * 1.1})`, opacity: 1 - ripple })} />
      )}
      <svg width={54} height={60} viewBox="0 0 27 30" style={abs(-4, -4, { transform: `scale(${1 - press * 0.16})`, transformOrigin: "4px 4px", overflow: "visible", filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.25))" })}>
        <path d="M2 2 L2 24 L8.2 18.6 L12.4 27.6 L16.4 25.8 L12.3 17 L20.5 16.6 Z" fill="#17161a" stroke="#fff" strokeWidth={2} strokeLinejoin="round" />
      </svg>
      <div style={abs(34, 46, row(10, { background: "#17161a", color: "#f5f2ea", padding: "7px 16px 7px 8px", borderRadius: 10, fontFamily: SANS, fontSize: 24, fontWeight: 500, whiteSpace: "nowrap", letterSpacing: "-0.01em", boxShadow: "0 10px 24px rgba(23,22,26,0.28)", border: "1.5px solid rgba(255,255,255,0.18)" }))}>
        <Avatar peer={peer} size={30} gap="#17161a" />
        <span style={{ marginLeft: 4 }}>{peer.name}</span>
      </div>
    </div>
  );
}
export const pressAt = (t: number, clicks: number[]) => Math.max(0, ...clicks.map((c) => clamp(1 - Math.abs(t - c - 0.03) / 0.09)));
export const rippleAt = (t: number, clicks: number[]) => {
  const c = clicks.find((c) => t >= c && t < c + 0.45);
  return c === undefined ? -1 : out((t - c) / 0.45);
};

/* ---------- camera ---------- */
export function Camera({ cx, cy, z, children }: { cx: number; cy: number; z: number; children: ReactNode }) {
  return <div style={abs(0, 0, { transformOrigin: "0 0", transform: `translate(${960 - cx * z}px, ${540 - cy * z}px) scale(${z})` })}>{children}</div>;
}

/* ---------- code ---------- */
const KW = /^(def|for|in|return|if|else|while|pass|function|let|const|of|var)$/;
export function tokens(line: string, dark: boolean): { s: string; c: string }[] {
  const base = dark ? "#f0ece3" : "#1f1d22";
  const res: { s: string; c: string }[] = [];
  const re = /(#.*|\/\/.*|\/\*.*|\s*\*.*)|("[^"]*"?)|(\d+)|([A-Za-z_]\w*)|(\s+)|(.)/g;
  let m: RegExpExecArray | null;
  let prev = "";
  while ((m = re.exec(line))) {
    const s = m[0];
    let c = base;
    if (m[1]) c = dark ? "#8a847a" : "#8a847a";
    else if (m[2]) c = dark ? "#c9a98a" : "#9a5b2e";
    else if (m[3]) c = dark ? "#b5cea8" : "#0f7a55";
    else if (m[4]) {
      if (KW.test(s)) c = dark ? "#7db4ff" : "#1a62c4";
      else if (prev === "def" || prev === "function" || line[re.lastIndex] === "(") c = dark ? "#e8cf9a" : "#795e26";
    }
    if (!m[5]) prev = s;
    res.push({ s, c });
  }
  return res;
}

export type Glow = { upto: number; color: string; tail: number; strength: number };
function mix(a: string, b: string, q: number) {
  const h = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const A = h(a), B = h(b);
  return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], q))).join(",")})`;
}
export function CodeLine({ line, upto = line.length, dark, glow }: { line: string; upto?: number; dark: boolean; glow?: Glow }) {
  let i = 0;
  const spans: ReactNode[] = [];
  for (const tk of tokens(line, dark)) {
    const start = i;
    i += tk.s.length;
    if (start >= upto) break;
    const s = tk.s.slice(0, upto - start);
    if (glow && glow.strength > 0.01 && start + s.length > upto - glow.tail) {
      const cut = Math.max(0, upto - glow.tail - start);
      if (cut > 0) spans.push(<span key={start} style={{ color: tk.c }}>{s.slice(0, cut)}</span>);
      for (let j = cut; j < s.length; j++) {
        const q = (1 - (upto - 1 - (start + j)) / glow.tail) * glow.strength;
        spans.push(<span key={`${start}-${j}`} style={{ color: mix(tk.c, glow.color, q), textShadow: dark ? `0 0 ${0.35 * q + 0.05}em ${glow.color}${Math.round(q * 230).toString(16).padStart(2, "0")}` : undefined }}>{s[j]}</span>);
      }
    } else spans.push(<span key={start} style={{ color: tk.c }}>{s}</span>);
  }
  return <>{spans}</>;
}

export const CW = 0.6; // Geist Mono advance

export function Caret({ x, y, fs, lh, peer, glow = 0, label = 1, below = false, opacity = 1 }: { x: number; y: number; fs: number; lh: number; peer: Peer; glow?: number; label?: number; below?: boolean; opacity?: number }) {
  const w = Math.max(2, fs * 0.13);
  const ls = Math.max(11, fs * 0.62);
  return (
    <div style={abs(x - w / 2, y, { width: w, height: lh, background: peer.color, opacity, zIndex: 5, boxShadow: glow ? `0 0 ${fs * 0.3}px ${fs * 0.06}px ${peer.color}, 0 0 ${fs * 1.1}px ${fs * 0.25}px ${peer.color}${Math.round(glow * 200).toString(16).padStart(2, "0")}` : undefined })}>
      <div style={abs(-w, -w * 0.4, { width: w * 3, height: w * 2.2, background: peer.color })} />
      {label > 0 && (
        <div style={{ position: "absolute", left: 0, ...(below ? { top: "100%" } : { bottom: "100%" }), background: peer.color, color: "#fff", fontFamily: SANS, fontWeight: 500, fontSize: ls, lineHeight: `${ls * 1.4}px`, padding: `0 ${ls * 0.45}px`, whiteSpace: "nowrap", borderRadius: below ? `0 ${ls * 0.2}px ${ls * 0.2}px ${ls * 0.2}px` : `${ls * 0.2}px ${ls * 0.2}px ${ls * 0.2}px 0`, opacity: label, transform: `scale(${lerp(0.7, 1, label)})`, transformOrigin: below ? "0 0" : "0 100%" }}>
          {peer.name}
        </div>
      )}
    </div>
  );
}

export const PY = [
  "def count_subarrays_sum(arr, k):",
  "    pref = 0",
  "    ans = 0",
  "    freq = {0: 1}",
  "    for v in arr:",
  "        pref += v",
  "        ans += freq.get(pref - k, 0)",
  "        freq[pref] = freq.get(pref, 0) + 1",
  "    return ans",
];
export const JS = ["/**", " * @param {number[]} arr", " * @param {number} k", " * @return {number}", " */", "function countSubarraysSum(arr, k) {", "  // Write your code here, then return the answer", "}"];
export const PY_START = ["def count_subarrays_sum(arr, k):", '    """Return how many subarrays sum to k."""', "    # Write your code here, then return the answer", "    pass"];
