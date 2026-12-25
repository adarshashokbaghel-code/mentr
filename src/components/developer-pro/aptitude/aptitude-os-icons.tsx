/** Modern macOS-style desktop / Finder glyphs — custom per name. */

"use client";

import { useId } from "react";

type IconProps = { size?: number; className?: string; selected?: boolean };

export function IconDisk({ size = 48, className, selected }: IconProps) {
  const uid = useId().replace(/:/g, "");
  const g = `disk-${uid}`;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden>
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={selected ? "#d7e8ff" : "#f7f9fc"} />
          <stop offset="55%" stopColor={selected ? "#8eb8ef" : "#c9d4e4"} />
          <stop offset="100%" stopColor={selected ? "#4a86d4" : "#95a4b8"} />
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="15" rx="20" ry="7" fill={`url(#${g})`} />
      <path d="M12 15 v26 c0 3.8 9 7 20 7 s20-3.2 20-7 V15" fill={`url(#${g})`} />
      <ellipse cx="32" cy="41" rx="20" ry="7" fill={`url(#${g})`} />
      <ellipse cx="32" cy="41" rx="6.5" ry="2.4" fill="#fff" opacity="0.7" />
      <rect x="21" y="23" width="22" height="11" rx="3" fill="#1d3558" opacity={selected ? 0.5 : 0.38} />
      <text
        x="32"
        y="31"
        textAnchor="middle"
        fontSize="7"
        fontWeight="800"
        fill="#fff"
        fontFamily="ui-sans-serif, system-ui, -apple-system"
        letterSpacing="0.06em"
      >
        LOOP
      </text>
    </svg>
  );
}

export type FolderGlyphKind = "sigma" | "logic" | "alpha" | "company" | "none";
export type CompanyBrandId = "deloitte" | "oracle";

export function IconFolderColored({
  size = 48,
  className,
  selected,
  tint = "#5ac8fa",
  glyph,
  brand,
}: IconProps & {
  tint?: string;
  glyph?: FolderGlyphKind;
  brand?: CompanyBrandId | string;
}) {
  const tab = selected ? "#ffe6a0" : "#ffd978";
  const face = lighten(tint, selected ? 0.12 : 0.22);
  const body = darken(tint, selected ? 0.02 : 0.1);
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden>
      {/* Soft shadow */}
      <ellipse cx="32" cy="56" rx="18" ry="3" fill="#000" opacity="0.08" />
      <path d="M8 20 h16 l4-5 h26 a3 3 0 0 1 3 3 v4 H8 z" fill={tab} />
      <path
        d="M8 22 h48 a3 3 0 0 1 3 3 v26 a3 3 0 0 1-3 3 H11 a3 3 0 0 1-3-3 V22 z"
        fill={body}
      />
      <path d="M9 23 h46 a2 2 0 0 1 2 2 v12 H9 z" fill={face} />
      <path d="M8 28 h51 v1.5 H8 z" fill="#fff" opacity="0.35" />
      {brand ? <CompanyFolderMark brand={brand} /> : <FolderGlyph kind={glyph ?? "none"} />}
    </svg>
  );
}

/** Public logo paths used on company folder faces. */
export const COMPANY_LOGO_SRC: Record<string, string> = {
  google: "/companies/google.svg",
  ibm: "/companies/ibm.svg",
  amazon: "/companies/amazon.svg",
  microsoft: "/companies/microsoft.svg",
  meta: "/companies/meta.svg",
  meesho: "/companies/meesho.png",
  adobe: "/companies/adobe.svg",
  medianet: "/companies/medianet-icon.png",
  flipkart: "/companies/flipkart.png?v=3",
  deshaw: "/companies/deshaw.png",
  uber: "/companies/uber.svg?v=2",
  accenture: "/companies/accenture.svg",
  greyorange: "/companies/greyorange.png",
  towerresearch: "/companies/towerresearch.png",
  razorpay: "/companies/razorpay.svg?v=2",
  phonepe: "/companies/phonepe.svg?v=2",
  tcs: "/companies/tcs.svg",
  infosys: "/companies/infosys.svg",
  atlassian: "/companies/atlassian.svg",
  linkedin: "/companies/linkedin.svg",
  oracle: "/companies/oracle.svg",
  deloitte: "/companies/deloitte.svg",
};

/** Company mark on folder face — still reads as a folder, opens like one. */
function CompanyFolderMark({ brand }: { brand: string }) {
  const src = COMPANY_LOGO_SRC[brand];
  if (src) {
    return (
      <g transform="translate(32 42)">
        <rect x="-10" y="-10" width="20" height="20" rx="5" fill="#fff" opacity="0.98" />
        <image href={src} x="-8.5" y="-8.5" width="17" height="17" preserveAspectRatio="xMidYMid meet" />
      </g>
    );
  }
  return (
    <g transform="translate(32 42)">
      <circle r="8" fill="#fff" opacity="0.92" />
      <text
        x="0"
        y="3.8"
        textAnchor="middle"
        fontSize="9"
        fontWeight="800"
        fill="#334155"
        fontFamily="ui-sans-serif, system-ui, -apple-system"
      >
        {brand.slice(0, 2).toUpperCase()}
      </text>
    </g>
  );
}

function FolderGlyph({ kind }: { kind: FolderGlyphKind }) {
  const ink = "rgba(255,255,255,0.95)";
  if (kind === "sigma") {
    return (
      <text x="32" y="47" textAnchor="middle" fontSize="17" fontWeight="700" fill={ink} fontFamily="ui-serif, Georgia, serif">
        Σ
      </text>
    );
  }
  if (kind === "logic") {
    return (
      <g transform="translate(32 41)" fill="none" stroke={ink} strokeWidth="2" strokeLinejoin="round">
        <path d="M0-8 L7.5 0 L0 8 L-7.5 0 Z" />
        <circle cx="0" cy="0" r="2" fill={ink} stroke="none" />
      </g>
    );
  }
  if (kind === "alpha") {
    return (
      <text x="32" y="47" textAnchor="middle" fontSize="14" fontWeight="800" fill={ink} fontFamily="ui-sans-serif, system-ui, -apple-system">
        Aa
      </text>
    );
  }
  if (kind === "company") {
    return (
      <g transform="translate(32 41)" fill="none" stroke={ink} strokeWidth="1.8">
        <circle r="7.5" />
        <circle r="3" fill={ink} stroke="none" />
      </g>
    );
  }
  return null;
}

export function IconDocReadme({ size = 48, className, selected }: IconProps) {
  const uid = useId().replace(/:/g, "");
  const g = `doc-${uid}`;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden>
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor={selected ? "#d9e9ff" : "#eef1f6"} />
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="56" rx="14" ry="2.5" fill="#000" opacity="0.07" />
      <path
        d="M16 6 h24 l12 12 v36 a3 3 0 0 1-3 3 H16 a3 3 0 0 1-3-3 V9 a3 3 0 0 1 3-3 z"
        fill={`url(#${g})`}
        stroke="#b0b8c6"
        strokeWidth="1"
      />
      <path d="M40 6 v10 h10" fill="#dde2ea" stroke="#b0b8c6" strokeWidth="1" />
      <rect x="21" y="26" width="22" height="2.2" rx="1" fill="#0a64ff" opacity="0.85" />
      <rect x="21" y="32" width="18" height="2" rx="1" fill="#aeb6c4" />
      <rect x="21" y="38" width="20" height="2" rx="1" fill="#aeb6c4" />
      <rect x="21" y="44" width="14" height="2" rx="1" fill="#aeb6c4" />
      <text
        x="28"
        y="19"
        textAnchor="middle"
        fontSize="6"
        fontWeight="800"
        fill="#0a64ff"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
      >
        TXT
      </text>
    </svg>
  );
}

export function IconQuizApp({ size = 48, className, selected }: IconProps) {
  const uid = useId().replace(/:/g, "");
  const g = `quiz-${uid}`;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden>
      <defs>
        <linearGradient id={g} x1="0.15" y1="0" x2="0.85" y2="1">
          <stop offset="0%" stopColor={selected ? "#9cc8ff" : "#79b4ff"} />
          <stop offset="100%" stopColor={selected ? "#0a64ff" : "#0b5ae0"} />
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="56" rx="16" ry="2.5" fill="#000" opacity="0.08" />
      <rect x="8" y="8" width="48" height="48" rx="12" fill={`url(#${g})`} />
      <rect x="8" y="8" width="48" height="20" rx="12" fill="#fff" opacity="0.16" />
      <text
        x="32"
        y="41"
        textAnchor="middle"
        fontSize="24"
        fontWeight="700"
        fill="#fff"
        fontFamily="ui-sans-serif, system-ui, -apple-system"
      >
        ?
      </text>
    </svg>
  );
}

export function IconWallpaperPref({ size = 48, className, selected }: IconProps) {
  const uid = useId().replace(/:/g, "");
  const g = `wall-${uid}`;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden>
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#a8cbff" />
          <stop offset="55%" stopColor="#ffd4b0" />
          <stop offset="100%" stopColor="#fd9340" />
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="56" rx="16" ry="2.5" fill="#000" opacity="0.08" />
      <rect
        x="7"
        y="10"
        width="50"
        height="38"
        rx="7"
        fill={`url(#${g})`}
        stroke={selected ? "#0a64ff" : "#8a96a8"}
        strokeWidth="1.2"
      />
      <rect x="11" y="14" width="42" height="26" rx="4" fill="#fff" opacity="0.16" />
      <circle cx="22" cy="24" r="4.5" fill="#fff" opacity="0.8" />
      <path d="M11 36 l10-8 7 5 9-10 12 13 H11 z" fill="#1a2a40" opacity="0.28" />
      <rect x="25" y="50" width="14" height="3" rx="1" fill="#9aa3b2" />
    </svg>
  );
}

/** 16px Finder list glyphs */
export function IconListFolder({
  tint = "#5ac8fa",
  brand,
}: {
  tint?: string;
  brand?: CompanyBrandId | string;
}) {
  return (
    <svg width="16" height="14" viewBox="0 0 16 14" aria-hidden className="shrink-0">
      <path d="M1 3.5 h5 l1.2-1.5 H14 a1 1 0 0 1 1 1 V4 H1 z" fill="#ffd56a" />
      <path d="M1 4 h14 a1 1 0 0 1 1 1 v7 a1 1 0 0 1-1 1 H2 a1 1 0 0 1-1-1 V4 z" fill={tint} />
      {brand && COMPANY_LOGO_SRC[brand] ? (
        <g>
          <rect x="4.2" y="5.6" width="8" height="6.4" rx="1.4" fill="#fff" />
          <image
            href={COMPANY_LOGO_SRC[brand]}
            x="4.7"
            y="6"
            width="7"
            height="5.6"
            preserveAspectRatio="xMidYMid meet"
          />
        </g>
      ) : null}
    </svg>
  );
}

export function IconListDisk() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden className="shrink-0">
      <ellipse cx="7" cy="3.2" rx="5.2" ry="2" fill="#d0d8e4" />
      <path d="M1.8 3.2 v6.2 c0 1.1 2.3 2 5.2 2 s5.2-0.9 5.2-2 V3.2" fill="#b4c0d0" />
      <ellipse cx="7" cy="9.4" rx="5.2" ry="2" fill="#c2ccd8" />
    </svg>
  );
}

export function IconListFile({ kind }: { kind: "mcq" | "input" }) {
  const tag = kind === "mcq" ? "MCQ" : "IN";
  const fill = kind === "mcq" ? "#e8f1ff" : "#fff4e8";
  const ink = kind === "mcq" ? "#0a64ff" : "#e26512";
  return (
    <svg width="14" height="16" viewBox="0 0 14 16" aria-hidden className="shrink-0">
      <path
        d="M2 0.5 h7 l3.5 3.5 V14.5 a1 1 0 0 1-1 1 H2 a1 1 0 0 1-1-1 V1.5 a1 1 0 0 1 1-1 z"
        fill={fill}
        stroke="#9aa3b2"
        strokeWidth="0.8"
      />
      <path d="M9 0.5 V4 h3.5" fill="#d8dde6" stroke="#9aa3b2" strokeWidth="0.7" />
      <text
        x="7"
        y="11"
        textAnchor="middle"
        fontSize="4.5"
        fontWeight="700"
        fill={ink}
        fontFamily="ui-monospace, monospace"
      >
        {tag}
      </text>
    </svg>
  );
}

export const FOLDER_ICON_TINT: Record<
  string,
  { tint: string; glyph: FolderGlyphKind; brand?: CompanyBrandId }
> = {
  all: { tint: "#8fa0b8", glyph: "none" },
  math: { tint: "#4f90e8", glyph: "sigma" },
  logical: { tint: "#7c6cf0", glyph: "logic" },
  verbal: { tint: "#2bb673", glyph: "alpha" },
  "company-apt": { tint: "#fd882f", glyph: "company" },
  companies: { tint: "#fd882f", glyph: "company" },
  "company-deloitte": { tint: "#86BC25", glyph: "company", brand: "deloitte" },
  "company-oracle": { tint: "#C74634", glyph: "company", brand: "oracle" },
};

function lighten(hex: string, amt: number) {
  return mix(hex, "#ffffff", amt);
}
function darken(hex: string, amt: number) {
  return mix(hex, "#000000", amt);
}
function mix(a: string, b: string, t: number) {
  const pa = hexToRgb(a);
  const pb = hexToRgb(b);
  if (!pa || !pb) return a;
  const r = Math.round(pa.r + (pb.r - pa.r) * t);
  const g = Math.round(pa.g + (pb.g - pa.g) * t);
  const bl = Math.round(pa.b + (pb.b - pa.b) * t);
  return `rgb(${r},${g},${bl})`;
}
function hexToRgb(hex: string) {
  const h = hex.replace("#", "");
  if (h.length !== 6) return null;
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  };
}
