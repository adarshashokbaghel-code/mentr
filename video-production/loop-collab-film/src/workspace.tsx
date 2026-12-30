import React, { CSSProperties, ReactNode } from "react";
import { Img, staticFile } from "remotion";
import { Check, CheckCircle2, ChevronDown, ChevronLeft, Copy, GripHorizontal, Link2, Loader2, LogOut, Play, RotateCcw, Send, Timer, Users, X } from "lucide-react";
import { ACCENT, Avatar, CW, CodeLine, GREEN, LIGHT, MONO, Peer, SANS, Theme, abs, row } from "./kit";

export const W = 1280, H = 720, HEAD = 48, LEFT = 400, BAR = 44;
// Fixed anchor points for the pointer.
export const COLLAB_R = 1078;
export const PANEL_X = COLLAB_R - 360, PANEL_Y = 48;
export const PT = {
  collab: [1062, 32],
  create: [PANEL_X + 262, PANEL_Y + 228],
  copy: [PANEL_X + 360 - 16 - 14, PANEL_Y + 80],
  run: [W - 12 - 84 - 8 - 34, HEAD + 22],
};

export const Spin = ({ t, size = 14, color }: { t: number; size?: number; color?: string }) => (
  <Loader2 size={size} color={color} style={{ transform: `rotate(${t * 540}deg)`, flexShrink: 0 }} />
);
const Dot = ({ c = GREEN, s = 6 }: { c?: string; s?: number }) => <span style={{ width: s, height: s, borderRadius: "50%", background: c, flexShrink: 0 }} />;

export function Logo({ h, dark = false }: { h: number; dark?: boolean }) {
  return <Img src={staticFile(dark ? "brand/loop-logo-bar-dark.png" : "brand/loop-logo-bar.png")} style={{ height: h, width: (h * 750) / 370, display: "block" }} />;
}

const btn = (th: Theme, s: CSSProperties = {}): CSSProperties => row(6, { height: 32, padding: "0 10px", borderRadius: 7, border: `1px solid ${th.rule}`, background: th.field, fontSize: 12, fontWeight: 500, color: th.type, boxSizing: "border-box", whiteSpace: "nowrap", ...s });

export function EditorBar({ th, py, t = 0, running = false, hoverRun = 0, flash = 0 }: { th: Theme; py: boolean; t?: number; running?: boolean; hoverRun?: number; flash?: number }) {
  return (
    <div style={row(0, { height: BAR, borderBottom: `1px solid ${th.rule}`, padding: "0 12px", justifyContent: "space-between", boxSizing: "border-box", background: th.card, fontFamily: SANS })}>
      <div style={row(8)}>
        <span style={{ fontFamily: MONO, fontSize: 12, color: th.quiet }}>{py ? "solution.py" : "solution.js"}</span>
        <div style={btn(th, { borderRadius: 6, fontWeight: 400, paddingRight: 8, borderColor: flash > 0 ? ACCENT : th.rule, boxShadow: flash > 0 ? `0 0 0 ${3 * flash}px rgba(0,118,255,0.25)` : undefined })}>
          {py ? "Python3" : "JavaScript"}
          <ChevronDown size={12} color={th.faint} style={{ marginLeft: 4 }} />
        </div>
      </div>
      <div style={row(8)}>
        <div style={row(6, { padding: "0 8px", fontSize: 12, color: th.quiet })}><RotateCcw size={14} />Reset</div>
        <div style={btn(th, { width: 68, justifyContent: "center", padding: 0, borderRadius: 6, border: "none", background: hoverRun > 0 ? (th.dark ? "#3a3732" : "#e3ded4") : th.field2, opacity: running ? 0.6 : 1 })}>
          {running ? <Spin t={t} /> : <Play size={14} />}Run
        </div>
        <div style={btn(th, { width: 84, justifyContent: "center", padding: 0, borderRadius: 6, border: "none", background: ACCENT, color: "#fff", opacity: running ? 0.5 : 1 })}><Send size={14} />Submit</div>
      </div>
    </div>
  );
}

export function Strip({ th, peer, t, done }: { th: Theme; peer: Peer; t: number; done: boolean }) {
  return (
    <div style={row(8, { height: 28, padding: "0 12px", borderBottom: `1px solid ${th.rule}`, background: th.field, fontSize: 12, color: th.quiet, boxSizing: "border-box", fontFamily: SANS })}>
      {done ? <Dot c={peer.color} s={8} /> : <Spin t={t} size={12} color={peer.color} />}
      {done ? `${peer.name} ran · 2/2 passed` : `${peer.name} is running tests…`}
    </div>
  );
}

function Io({ th, title, children, pass, span }: { th: Theme; title: string; children: ReactNode; pass?: boolean; span?: boolean }) {
  return (
    <div style={{ borderRadius: 6, border: `1px solid ${pass ? "rgba(16,185,129,0.25)" : th.rule}`, background: pass ? "rgba(16,185,129,0.06)" : th.field, padding: "9px 12px", gridColumn: span ? "span 2" : undefined }}>
      <div style={{ fontFamily: MONO, fontSize: 10, letterSpacing: "0.14em", textTransform: "uppercase", color: th.faint, marginBottom: 5 }}>{title}</div>
      <div style={{ fontFamily: MONO, fontSize: 12, lineHeight: "20px", color: th.type }}>{children}</div>
    </div>
  );
}

export function Dock({ th, h, py, result = false, judging = false, t = 0, reveal = 1, compact = false }: { th: Theme; h: number; py: boolean; result?: boolean; judging?: boolean; t?: number; reveal?: number; compact?: boolean }) {
  const g = th.dark ? "#34d399" : "#059669";
  const tab = (l: string, on: boolean) => (
    <div style={{ position: "relative", padding: "0 12px", height: 36, ...row(0), fontSize: 12, color: on ? th.type : th.quiet }}>
      {l}
      {on && <div style={{ position: "absolute", left: 8, right: 8, bottom: 0, height: 2, background: ACCENT }} />}
    </div>
  );
  const st = (i: number): CSSProperties => {
    const q = Math.min(1, Math.max(0, reveal * 1.6 - i * 0.3));
    return { opacity: q, transform: `translateY(${(1 - q) * 10}px)` };
  };
  return (
    <div style={{ height: h, borderTop: `1px solid ${th.rule}`, background: th.card, boxSizing: "border-box", overflow: "hidden", fontFamily: SANS, color: th.type }}>
      <div style={row(0, { height: 12, justifyContent: "center" })}><GripHorizontal size={12} color={th.faint} /></div>
      <div style={row(2, { height: 36, borderBottom: `1px solid ${th.rule}`, padding: "0 8px" })}>
        {tab("Testcases", !result && !judging)}
        {tab("Result", result || judging)}
        {judging && <div style={row(6, { marginLeft: 8, fontSize: 11, color: th.quiet })}><Spin t={t} size={12} />Judging…</div>}
        {result && <div style={{ marginLeft: 8, borderRadius: 4, padding: "2px 6px", fontFamily: MONO, fontSize: 10, letterSpacing: "0.05em", background: "rgba(16,185,129,0.15)", color: g, textTransform: "uppercase" }}>2/2 run · 2 cases</div>}
        <ChevronDown size={16} color={th.quiet} style={{ marginLeft: "auto", marginRight: 6 }} />
      </div>
      {judging ? (
        <div style={{ padding: "16px", fontSize: 13, color: th.quiet, lineHeight: "20px" }}>
          <span style={{ color: th.type }}>Run</span> checks the first 2 sample cases.
          <div style={{ fontFamily: MONO, fontSize: 11, color: th.faint, marginTop: 8 }}>⌘/Ctrl + Enter to Run</div>
        </div>
      ) : (
        <>
          {result && (
            <div style={row(8, { margin: "10px 12px 0", borderRadius: 6, border: "1px solid rgba(16,185,129,0.3)", background: "rgba(16,185,129,0.1)", color: g, padding: "8px 12px", ...st(0) })}>
              <CheckCircle2 size={16} />
              <div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>Accepted</div>
                <div style={{ fontFamily: MONO, fontSize: 10, opacity: 0.75, marginTop: 2 }}>2/2 cases · run · 2 samples</div>
              </div>
            </div>
          )}
          <div style={row(6, { padding: "10px 12px", borderBottom: `1px solid ${th.rule}`, ...(result ? st(1) : {}) })}>
            {[1, 2].map((n) => (
              <div key={n} style={btn(th, { borderRadius: 6, fontWeight: 400, padding: "0 12px", background: n === 1 ? th.field2 : th.field, borderColor: n === 1 ? th.rule : "transparent", color: n === 1 ? th.type : result ? g : th.quiet })}>
                {result ? <CheckCircle2 size={14} color={g} /> : <span style={{ fontFamily: MONO, fontSize: 10, color: th.faint }}>{n}</span>}Case {n}
              </div>
            ))}
          </div>
          <div style={{ padding: 12, ...(result ? st(2) : {}) }}>
            {!compact && <div style={{ fontFamily: MONO, fontSize: 11, color: th.faint, marginBottom: 10 }}>{py ? "count_subarrays_sum" : "countSubarraysSum"}(arr, k)</div>}
            <div style={{ display: "grid", gridTemplateColumns: compact && result ? "1.3fr 0.8fr 1.6fr" : "1fr 1fr", gap: 10 }}>
              <Io th={th} title="Input"><div><span style={{ color: th.faint }}>arr</span> = [1,1,1]</div><div><span style={{ color: th.faint }}>k</span> = 2</div></Io>
              <Io th={th} title="Expected">2</Io>
              {result && <Io th={th} title="Output (return value)" pass span={!compact}><span style={{ color: g }}>2</span></Io>}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export const CODE_X = 52, CODE_Y = 14, FS = 14, LH = 22;
export function Code({ th, lines, fs = FS, lh = LH, x0 = CODE_X, y0 = CODE_Y, render }: { th: Theme; lines: string[]; fs?: number; lh?: number; x0?: number; y0?: number; render?: (l: string, i: number) => ReactNode }) {
  return (
    <>
      {lines.map((l, i) => (
        <div key={i} style={abs(0, y0 + i * lh, { fontFamily: MONO, fontSize: fs, lineHeight: `${lh}px`, height: lh, whiteSpace: "pre", fontVariantLigatures: "none" })}>
          <span style={abs(0, 0, { width: x0 - fs * 1.3, textAlign: "right", color: th.faint, opacity: 0.8 })}>{i + 1}</span>
          <span style={abs(x0, 0)}>{render ? render(l, i) : <CodeLine line={l} dark={th.dark} />}</span>
        </div>
      ))}
    </>
  );
}
export const colX = (c: number, fs = FS, x0 = CODE_X) => x0 + c * fs * CW;

export function Toast({ text, q = 1, bottom = 40, size = 12 }: { text: string; q?: number; bottom?: number; size?: number }) {
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom, display: "flex", justifyContent: "center", zIndex: 30 }}>
      <div style={{ background: "#17161a", color: "#fff", fontFamily: SANS, fontSize: size, padding: `${size * 0.55}px ${size * 1.1}px`, borderRadius: size * 0.5, boxShadow: "0 10px 30px rgba(0,0,0,0.25)", opacity: q, transform: `translateY(${(1 - q) * 14}px) scale(${0.94 + 0.06 * q})`, border: "1px solid rgba(255,255,255,0.14)" }}>{text}</div>
    </div>
  );
}

export function LiveChip({ th, peers, pops = [] }: { th: Theme; peers: Peer[]; pops?: number[] }) {
  return (
    <div style={btn(th, { gap: 10, fontWeight: 400, padding: "0 10px 0 10px" })}>
      <div style={row(0)}>
        {peers.map((pr, i) => {
          const q = pops[i] ?? 1;
          return <div key={pr.name} style={{ width: 20 + (i ? 8 : 0) * q + (q < 1 ? -20 * (1 - q) : 0), display: "flex", justifyContent: "flex-end" }}><div style={{ transform: `scale(${q})` }}><Avatar peer={pr} size={20} gap={th.field} /></div></div>;
        })}
      </div>
      <div style={row(6)}><Dot />Live</div>
    </div>
  );
}

function Problem({ th }: { th: Theme }) {
  return (
    <div style={abs(0, HEAD, { width: LEFT, bottom: 0, borderRight: `1px solid ${th.rule}`, background: th.card, overflow: "hidden" })}>
      <div style={row(4, { height: BAR, borderBottom: `1px solid ${th.rule}`, padding: "0 8px", boxSizing: "border-box" })}>
        {["Problem", "Hints", "Solution", "Editorial"].map((l, i) => (
          <div key={l} style={{ position: "relative", height: BAR, ...row(0), padding: "0 12px", fontSize: 13, fontWeight: i ? 400 : 500, color: i ? th.quiet : th.type }}>
            {l}{!i && <div style={{ position: "absolute", left: 8, right: 8, bottom: 0, height: 2, background: "#1a62c4" }} />}
          </div>
        ))}
      </div>
      <div style={{ padding: 16 }}>
        <div style={{ fontSize: 22, fontWeight: 500, letterSpacing: "-0.03em" }}>Subarray Sum Equals K</div>
        <div style={row(8, { marginTop: 8, fontSize: 12, color: th.quiet })}><span style={{ color: "#d97706", fontWeight: 500 }}>Medium</span><span style={{ color: th.faint }}>·</span>Flipkart · Prefix sum + frequency map</div>
        <div style={row(6, { marginTop: 12 })}>{["Arrays", "Prefix Sum", "Hash Map"].map((g) => <span key={g} style={{ background: th.field2, borderRadius: 4, padding: "2px 8px", fontSize: 11, color: th.quiet }}>{g}</span>)}</div>
        {["You are given an integer array arr and an integer k.", "Return the total number of contiguous subarrays whose sum equals k.", "Array elements may be negative."].map((s) => <div key={s} style={{ marginTop: 14, fontSize: 14, lineHeight: "24px" }}>{s}</div>)}
        {[["[1, 1, 1]", 2, "[1,1] at start and [1,1] at end."], ["[1, 2, 3]", 3, "[1,2] and [3]."]].map(([a, k, n], i) => (
          <div key={i} style={{ marginTop: 22 }}>
            <div style={{ fontSize: 14, fontWeight: 600 }}>Example {i + 1}:</div>
            <div style={{ marginTop: 8, border: `1px solid ${th.rule}`, background: th.field, padding: 12, fontFamily: MONO, fontSize: 12, lineHeight: "20px" }}>
              <div><span style={{ color: th.quiet }}>Input:</span> arr = {a} k = {k}</div>
              <div style={{ marginTop: 8 }}><span style={{ color: th.quiet }}>Output:</span> 2</div>
              <div style={{ marginTop: 8, fontFamily: SANS, color: th.quiet }}>{n}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Workspace({ th = LIGHT, me, peers, pops, lines, py = false, dock = 250, hoverCollab = 0, overlay, editor }: { th?: Theme; me: Peer; peers?: Peer[]; pops?: number[]; lines: string[]; py?: boolean; dock?: number; hoverCollab?: number; overlay?: ReactNode; editor?: ReactNode }) {
  return (
    <div style={{ position: "relative", width: W, height: H, background: th.card, color: th.type, fontFamily: SANS, overflow: "hidden" }}>
      <div style={abs(0, 0, row(12, { width: W, height: HEAD, borderBottom: `1px solid ${th.rule}`, padding: "0 16px", boxSizing: "border-box" }))}>
        <div style={row(6, { fontSize: 12, color: th.quiet, padding: "0 6px" })}><ChevronLeft size={16} />Back to sheet</div>
        <div style={{ width: 1, height: 16, background: th.rule }} />
        <Logo h={34} dark={th.dark} />
        <div style={{ fontSize: 14, fontWeight: 500, letterSpacing: "-0.02em" }}>Subarray Sum Equals K</div>
        <div style={{ position: "absolute", right: W - COLLAB_R, top: 8 }}>
          {peers ? <LiveChip th={th} peers={peers} pops={pops} /> : <div style={btn(th, { width: 112, justifyContent: "center", padding: 0, background: hoverCollab ? th.field2 : th.field })}><Users size={14} strokeWidth={1.75} />Collaborate</div>}
        </div>
        <div style={abs(COLLAB_R + 12, 8, btn(th, { width: 130, justifyContent: "center", gap: 8, padding: 0 }))}>
          <Timer size={14} color={th.faint} /><span style={{ fontFamily: MONO, fontSize: 13, fontWeight: 400 }}>00:00</span><Play size={12} fill={th.quiet} strokeWidth={0} /><RotateCcw size={13} color={th.quiet} />
        </div>
        <div style={abs(W - 48, 8)}><Avatar peer={me} size={32} ring={false} /></div>
      </div>
      <Problem th={th} />
      <div style={abs(LEFT + 1, HEAD, { right: 0, bottom: 0, display: "flex", flexDirection: "column" })}>
        <EditorBar th={th} py={py} />
        <div style={{ position: "relative", flex: 1, background: th.editor, overflow: "hidden" }}><Code th={th} lines={lines} />{editor}</div>
        <Dock th={th} h={dock} py={py} />
      </div>
      {overlay}
    </div>
  );
}

const primary = (s: CSSProperties = {}): CSSProperties => row(8, { height: 36, justifyContent: "center", borderRadius: 6, background: ACCENT, color: "#fff", fontSize: 13, fontWeight: 500, ...s });

export function CreatePanel({ q, t, creating, press }: { q: number; t: number; creating: boolean; press: number }) {
  const th = LIGHT;
  return (
    <div style={abs(PANEL_X, PANEL_Y, panelBox(q))}>
      <div style={abs(16, 16, { fontSize: 15, fontWeight: 500, letterSpacing: "-0.02em" })}>Solve together</div>
      <X size={16} color={th.quiet} style={{ position: "absolute", right: 14, top: 17 }} />
      <div style={abs(16, 44, { width: 328, fontSize: 13, lineHeight: "20px", color: th.quiet })}>Create a private link and edit this solution with others in real time.</div>
      <div style={abs(16, 96, { width: 328, borderTop: `1px solid ${th.rule}`, borderBottom: `1px solid ${th.rule}`, padding: "10px 0", fontSize: 12, lineHeight: "24px", color: th.quiet })}>
        {["Everyone gets their own colored cursor", "Code, language and test results stay in sync", "Up to 8 people. Submitting counts only for you."].map((s) => <div key={s} style={row(10)}><Dot c={th.faint} s={4} />{s}</div>)}
      </div>
      <div style={abs(16, 204, primary({ width: 328, opacity: creating ? 0.6 : 1, transform: `scale(${1 - press * 0.03})` }))}>{creating ? <Spin t={t} size={16} /> : <Link2 size={16} />}{creating ? "Creating link…" : "Create invite link"}</div>
    </div>
  );
}
const panelBox = (q: number): CSSProperties => ({ width: 360, height: 258, borderRadius: 8, border: `1px solid ${LIGHT.rule}`, background: "#fff", boxShadow: "0 12px 40px rgba(23,22,26,0.18)", overflow: "hidden", boxSizing: "border-box", opacity: Math.min(1, q * 1.5), transform: `translateY(${(1 - q) * -8}px) scale(${0.97 + 0.03 * q})`, transformOrigin: "100% 0", zIndex: 20 });

export const LINK = "https://mentr.in/loop/solve/subarray-sum-equals-k?collab=q7Xk2mVb9TzR4wLpN8cYh1sD";

export function ActivePanel({ q, peers, pops, copied, press, typed }: { q: number; peers: Peer[]; pops: number[]; copied: boolean; press: number; typed: number }) {
  const th = LIGHT;
  const listH = peers.reduce((s, _, i) => s + 40 * (pops[i] ?? 1), 0) + (peers.length < 2 ? 24 : 0);
  return (
    <div style={abs(PANEL_X, PANEL_Y, { ...panelBox(q), height: 150 + 40 + listH + 52 })}>
      <div style={abs(16, 16, row(10))}>
        <span style={{ fontSize: 15, fontWeight: 500, letterSpacing: "-0.02em" }}>Collaboration</span>
        <span style={row(6, { fontSize: 11, color: th.quiet })}><Dot />Live</span>
      </div>
      <X size={16} color={th.quiet} style={{ position: "absolute", right: 14, top: 17 }} />
      <div style={abs(16, 52, row(0, { width: 238, height: 36, border: `1px solid ${typed < 1 ? ACCENT : th.rule}`, background: th.field, borderRadius: 6, padding: "0 10px", boxSizing: "border-box", fontFamily: MONO, fontSize: 11, overflow: "hidden" }))}>
        <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: typed < 1 ? "clip" : "ellipsis" }}>{LINK.slice(0, Math.floor(typed * 40) + (typed >= 1 ? 100 : 0))}</span>
        {typed < 1 && <span style={{ width: 2, height: 16, background: ACCENT, boxShadow: `0 0 8px ${ACCENT}`, flexShrink: 0 }} />}
      </div>
      <div style={abs(360 - 16 - 86, 52, primary({ width: 84, transform: `scale(${1 - press * 0.05})` }))}>{copied ? <Check size={14} /> : <Copy size={14} />}{copied ? "Copied" : "Copy"}</div>
      <div style={abs(16, 98, { width: 328, fontSize: 12, lineHeight: "18px", color: th.quiet })}>Anyone with this link can join and edit after signing in. It expires after 24 hours of inactivity.</div>
      <div style={abs(0, 150, { right: 0, borderTop: `1px solid ${th.rule}`, padding: "8px 8px" })}>
        <div style={{ padding: "4px 8px 8px", fontFamily: MONO, fontSize: 10, letterSpacing: "0.16em", textTransform: "uppercase", color: th.faint, height: 12, lineHeight: "12px" }}>In this session · {peers.length}/8</div>
        {peers.map((pr, i) => (
          <div key={pr.name} style={row(12, { height: 40 * (pops[i] ?? 1), padding: "0 10px", opacity: pops[i] ?? 1, transform: `translateX(${(1 - (pops[i] ?? 1)) * 16}px)` })}>
            <Avatar peer={pr} size={24} />
            <span style={{ flex: 1, fontSize: 13 }}>{pr.name}{i === 0 && <span style={{ color: th.quiet }}> (you)</span>}</span>
            {i === 0 && <span style={{ background: th.field2, borderRadius: 4, padding: "2px 6px", fontSize: 10, color: th.quiet }}>Host</span>}
          </div>
        ))}
        {peers.length < 2 && <div style={{ padding: "2px 8px", fontSize: 12, color: th.quiet }}>Waiting for others to join…</div>}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 52, borderTop: `1px solid ${th.rule}`, background: th.field, padding: "0 16px", ...row(0), boxSizing: "border-box" }}>
        <div style={btn(th, { background: "#fff", borderRadius: 6, fontWeight: 400 })}><LogOut size={14} />Leave</div>
      </div>
    </div>
  );
}

/** Outer browser-like frame, as in the reference. */
export function Frame({ children, w = W, h = H, dark = false, url = "mentr.in/loop/solve/subarray-sum-equals-k", glow = 0 }: { children: ReactNode; w?: number; h?: number; dark?: boolean; url?: string; glow?: number }) {
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <div style={abs(-12, -34, { width: w + 24, height: h + 46, borderRadius: 18, background: dark ? "#262522" : "#e9e6df", boxShadow: dark ? `0 0 0 1px #3a3732, 0 30px 80px rgba(0,0,0,0.6), 0 0 ${120 * glow}px ${10 * glow}px rgba(0,118,255,${0.45 * glow})` : "0 0 0 1px rgba(23,22,26,0.06), 0 30px 80px rgba(60,50,30,0.14)" })}>
        <div style={{ margin: "8px auto 0", width: 300, height: 18, borderRadius: 5, background: dark ? "#1a1917" : "#f3f1ec", ...row(0, { justifyContent: "center" }), fontFamily: SANS, fontSize: 10, color: dark ? "#a8a196" : "#8a847a" }}>{url}</div>
      </div>
      <div style={{ position: "absolute", inset: 0, borderRadius: 8, overflow: "hidden", background: dark ? "#1e1d1b" : "#fff" }}>{children}</div>
    </div>
  );
}
