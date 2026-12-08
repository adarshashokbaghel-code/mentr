"use client";

import "@/components/developer-pro/aptitude/aptitude-premium.css";
import {
  FOLDER_ICON_TINT,
  IconDisk,
  IconDocReadme,
  IconFolderColored,
  IconListDisk,
  IconListFile,
  IconListFolder,
  IconQuizApp,
  IconWallpaperPref,
} from "@/components/developer-pro/aptitude/aptitude-os-icons";
import {
  APTITUDE_CATEGORIES,
  APTITUDE_QUESTIONS,
  DEVELOPER_PRO_APTITUDE_PATH,
  aptitudeCategoryById,
  aptitudeSolvePath,
  type AptitudeDifficulty,
  type AptitudeQuestion,
} from "@/lib/developer-pro";
import { useLoopTheme } from "@/lib/developer-pro/theme-store";
import { runLoopThemeToggleFromEvent } from "@/lib/developer-pro/theme-transition";
import { cn } from "@/lib/utils";
import { BookOpen, Moon, RefreshCw, Search, Sun, Wallpaper } from "lucide-react";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
} from "react";

const MCQ_KEYS = ["A", "B", "C", "D"] as const;
const STORAGE_WALL = "loop-aptitude-wallpaper-v2";
const STORAGE_ICONS = "loop-aptitude-icon-pos-v6";

const DIFF: Record<AptitudeDifficulty, string> = {
  Easy: "text-emerald-600",
  Medium: "text-amber-600",
  Hard: "text-red-600",
};

export const APTITUDE_WALLPAPERS = [
  {
    id: "live",
    name: "Live blossom drift",
    blurb: "Moving Loop blue → peach mesh",
    src: null as string | null,
    srcDark: null as string | null,
  },
  {
    id: "sigil",
    name: "Loop sigil",
    blurb: "Centered mark · cobalt–ember glow",
    src: null as string | null,
    srcDark: null as string | null,
  },
  {
    id: "dawn",
    name: "Dawn petals",
    blurb: "Morning light · cobalt & peach",
    src: "/loop/aptitude/wallpapers/dawn.jpg",
    srcDark: "/loop/aptitude/wallpapers/dawn-dark.jpg",
  },
  {
    id: "zen",
    name: "Zen drift",
    blurb: "Stillness over powder sky",
    src: "/loop/aptitude/wallpapers/zen.jpg",
    srcDark: "/loop/aptitude/wallpapers/zen-dark.jpg",
  },
  {
    id: "ink",
    name: "Ink blossom",
    blurb: "Watercolor peony dissolve",
    src: "/loop/aptitude/wallpapers/ink.jpg",
    srcDark: "/loop/aptitude/wallpapers/ink-dark.jpg",
  },
  {
    id: "field",
    name: "Infinite field",
    blurb: "High-key ivory bloom",
    src: "/loop/aptitude/wallpapers/field.jpg",
    srcDark: "/loop/aptitude/wallpapers/field-dark.jpg",
  },
  {
    id: "dew",
    name: "Dew philosophy",
    blurb: "Magnolia · cobalt dew",
    src: "/loop/aptitude/wallpapers/dew.jpg",
    srcDark: "/loop/aptitude/wallpapers/dew-dark.jpg",
  },
] as const;

function wallpaperSrc(
  wall: (typeof APTITUDE_WALLPAPERS)[number],
  isDark: boolean,
): string | null {
  if (isDark && wall.srcDark) return wall.srcDark;
  return wall.src;
}

type WallpaperId = (typeof APTITUDE_WALLPAPERS)[number]["id"];

type OpenWindow =
  | { kind: "folder"; categoryId: string | "all" }
  | { kind: "instructions" }
  | { kind: "try" }
  | { kind: "wallpaper" }
  | { kind: "search"; query: string }
  | { kind: "soon"; label?: string }
  | null;

type IconId =
  | "all"
  | "math"
  | "logical"
  | "verbal"
  | "company-apt"
  | "howto"
  | "try"
  | "wallpaper";

type IconPos = Record<string, { x: number; y: number }>;

const FOLDER_META: { id: IconId; label: string; count?: number; categoryId?: string | "all" }[] = [
  { id: "all", label: "All questions", count: APTITUDE_QUESTIONS.length, categoryId: "all" },
  {
    id: "math",
    label: "Mathematical",
    count: APTITUDE_CATEGORIES.find((c) => c.id === "math")?.questionCount,
    categoryId: "math",
  },
  {
    id: "logical",
    label: "Logical",
    count: APTITUDE_CATEGORIES.find((c) => c.id === "logical")?.questionCount,
    categoryId: "logical",
  },
  {
    id: "verbal",
    label: "Verbal",
    count: APTITUDE_CATEGORIES.find((c) => c.id === "verbal")?.questionCount,
    categoryId: "verbal",
  },
  {
    id: "company-apt",
    label: "Company",
    count: APTITUDE_CATEGORIES.find((c) => c.id === "company-apt")?.questionCount,
    categoryId: "company-apt",
  },
];

/** Desktop 4-col grid. */
const DESKTOP_ICON_POS: IconPos = {
  all: { x: 20, y: 48 },
  math: { x: 126, y: 48 },
  logical: { x: 232, y: 48 },
  verbal: { x: 338, y: 48 },
  "company-apt": { x: 20, y: 158 },
  howto: { x: 126, y: 158 },
  try: { x: 232, y: 158 },
  wallpaper: { x: 338, y: 158 },
};

/** Phone 3-col compact — stays above home indicator. */
const PHONE_ICON_POS: IconPos = {
  all: { x: 4, y: 32 },
  math: { x: 92, y: 32 },
  logical: { x: 180, y: 32 },
  verbal: { x: 4, y: 118 },
  "company-apt": { x: 92, y: 118 },
  howto: { x: 180, y: 118 },
  try: { x: 4, y: 204 },
  wallpaper: { x: 92, y: 204 },
};

/** Tablet 3-col. */
const TABLET_ICON_POS: IconPos = {
  all: { x: 18, y: 48 },
  math: { x: 124, y: 48 },
  logical: { x: 230, y: 48 },
  verbal: { x: 18, y: 158 },
  "company-apt": { x: 124, y: 158 },
  howto: { x: 230, y: 158 },
  try: { x: 18, y: 268 },
  wallpaper: { x: 124, y: 268 },
};

function defaultIconPos(width = typeof window !== "undefined" ? window.innerWidth : 1280): IconPos {
  if (width <= 639) return PHONE_ICON_POS;
  if (width <= 1024) return TABLET_ICON_POS;
  return DESKTOP_ICON_POS;
}

const DEFAULT_ICON_POS = DESKTOP_ICON_POS;

function loadWallpaper(): WallpaperId {
  if (typeof window === "undefined") return "live";
  const v = window.localStorage.getItem(STORAGE_WALL);
  return APTITUDE_WALLPAPERS.some((w) => w.id === v) ? (v as WallpaperId) : "sigil";
}

function loadIconPos(): IconPos {
  const fallback = defaultIconPos();
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_ICONS);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

export function AptitudeDesktop({
  initialCategoryId,
  linkOut = false,
  className,
}: {
  initialCategoryId?: string;
  linkOut?: boolean;
  className?: string;
}) {
  const { isDark } = useLoopTheme();
  const deskRef = useRef<HTMLDivElement>(null);
  const [wallpaper, setWallpaper] = useState<WallpaperId>("sigil");
  const [iconPos, setIconPos] = useState<IconPos>(DEFAULT_ICON_POS);
  const [open, setOpen] = useState<OpenWindow>(() =>
    initialCategoryId &&
    (initialCategoryId === "all" || aptitudeCategoryById(initialCategoryId))
      ? {
          kind: "soon",
          label:
            aptitudeCategoryById(initialCategoryId)?.name ??
            (initialCategoryId === "all" ? "All questions" : "Aptitude"),
        }
      : null,
  );
  /** Desktop icon selection (Mac: click selects, double-click opens). */
  const [deskSel, setDeskSel] = useState<IconId | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQ, setSearchQ] = useState("");
  const [winOffset, setWinOffset] = useState({ x: 0, y: 0 });
  const [tick, setTick] = useState(0);
  const [clock, setClock] = useState("");

  useEffect(() => {
    setWallpaper(loadWallpaper());
    setIconPos(loadIconPos());
  }, []);

  useEffect(() => {
    const fmt = () => {
      const d = new Date();
      setClock(
        d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
      );
    };
    fmt();
    const id = window.setInterval(fmt, 30_000);
    return () => window.clearInterval(id);
  }, []);

  const applyWallpaper = useCallback((id: WallpaperId) => {
    setWallpaper(id);
    window.localStorage.setItem(STORAGE_WALL, id);
  }, []);

  const persistIcons = useCallback((next: IconPos) => {
    setIconPos(next);
    window.localStorage.setItem(STORAGE_ICONS, JSON.stringify(next));
  }, []);

  const refreshDesktop = useCallback(() => {
    setMenu(null);
    setOpen(null);
    setDeskSel(null);
    setSelectedId(null);
    setWinOffset({ x: 0, y: 0 });
    persistIcons(defaultIconPos());
    setTick((t) => t + 1);
  }, [persistIcons]);

  /* Reflow stock icon grid when crossing phone / tablet / desktop. */
  useEffect(() => {
    let last = defaultIconPos();
    const samePos = (a: IconPos, b: IconPos) =>
      Object.keys(b).every((k) => a[k]?.x === b[k]?.x && a[k]?.y === b[k]?.y);
    const onResize = () => {
      const next = defaultIconPos();
      if (samePos(next, last)) return;
      setIconPos((prev) => {
        const wasStock =
          samePos(prev, DESKTOP_ICON_POS) ||
          samePos(prev, TABLET_ICON_POS) ||
          samePos(prev, PHONE_ICON_POS);
        if (!wasStock) return prev;
        last = next;
        return next;
      });
      last = next;
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const openIcon = useCallback((id: IconId) => {
    setMenu(null);
    setDeskSel(id);
    setWinOffset({ x: 0, y: 0 });
    setSelectedId(null);
    const label =
      FOLDER_META.find((f) => f.id === id)?.label ??
      (id === "howto" ? "How to use" : id === "try" ? "Try one" : id === "wallpaper" ? "Wallpapers" : "Aptitude");
    /* Folders open a blurred next screen — content ships later */
    setOpen({ kind: "soon", label });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === "Escape") {
        setMenu(null);
        setSearchOpen(false);
        setDeskSel(null);
      }
      if (e.key === "Enter" && deskSel) {
        openIcon(deskSel);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [deskSel, openIcon]);

  const folderId = open?.kind === "folder" ? open.categoryId : "all";
  const activeCat = folderId === "all" ? null : aptitudeCategoryById(folderId);

  const visible = useMemo(() => {
    if (open?.kind === "search") {
      const q = open.query.trim().toLowerCase();
      if (!q) return APTITUDE_QUESTIONS;
      return APTITUDE_QUESTIONS.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.blurb.toLowerCase().includes(q) ||
          item.tags.some((t) => t.toLowerCase().includes(q)),
      );
    }
    if (folderId === "all") return APTITUDE_QUESTIONS;
    return APTITUDE_QUESTIONS.filter((q) => q.categoryId === folderId);
  }, [folderId, open]);

  const selected = selectedId
    ? APTITUDE_QUESTIONS.find((q) => q.id === selectedId)
    : visible.find((q) => q.kind === "mcq" && q.options?.length) ?? visible[0];

  const wallMeta = APTITUDE_WALLPAPERS.find((w) => w.id === wallpaper) ?? APTITUDE_WALLPAPERS[0];
  const wallSrc = wallpaperSrc(wallMeta, isDark);

  const folderLabel =
    FOLDER_META.find((f) => f.categoryId === folderId)?.label ??
    activeCat?.name ??
    "All questions";

  const windowTitle =
    open?.kind === "soon"
      ? open.label ?? "Coming soon"
      : open?.kind === "instructions"
        ? "How to use"
        : open?.kind === "try"
          ? "Try one"
          : open?.kind === "wallpaper"
            ? "Wallpapers"
            : open?.kind === "search"
              ? `Search — ${open.query || "all"}`
              : folderLabel;

  const onDeskContext = (e: React.MouseEvent) => {
    e.preventDefault();
    const rect = deskRef.current?.getBoundingClientRect();
    if (!rect) return;
    setMenu({
      x: Math.min(e.clientX - rect.left, rect.width - 200),
      y: Math.min(e.clientY - rect.top, rect.height - 220),
    });
  };

  const searchHits = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    if (!q) return [];
    return APTITUDE_QUESTIONS.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q)),
    ).slice(0, 8);
  }, [searchQ]);

  return (
    <div
      ref={deskRef}
      key={tick}
      className={cn("aptitude-sys aptitude-desk", className)}
      onContextMenu={onDeskContext}
      onClick={() => {
        setMenu(null);
        setDeskSel(null);
      }}
    >
      {/* Wallpaper */}
      <div
        className={cn(
          "aptitude-wallpaper",
          wallpaper === "sigil" && "aptitude-wallpaper--sigil",
        )}
        aria-hidden
      >
        {wallpaper === "sigil" ? (
          <>
            <span className="aptitude-wallpaper__orbit aptitude-wallpaper__orbit--a" />
            <span className="aptitude-wallpaper__orbit aptitude-wallpaper__orbit--b" />
            <span className="aptitude-wallpaper__orbit aptitude-wallpaper__orbit--c" />
            <span className="aptitude-wallpaper__veil" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={isDark ? "/loop-logo-ai-dark.png" : "/loop-logo-ai.png"}
              alt=""
              className="aptitude-wallpaper__logo"
              draggable={false}
            />
          </>
        ) : wallSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={wallSrc}
            src={wallSrc}
            alt=""
            className="aptitude-wallpaper__img"
          />
        ) : (
          <>
            <i />
            <i />
            <i />
            <i />
          </>
        )}
      </div>

      <h2 id="aptitude-band-title" className="sr-only">
        Non-coding OA questions for the same drives
      </h2>

      {/* Mac menu bar */}
      <header className="aptitude-menubar" onClick={(e) => e.stopPropagation()}>
        <div className="aptitude-menubar__left">
          <span className="aptitude-menubar__apple" aria-hidden>
            <svg viewBox="0 0 14 17" fill="currentColor" aria-hidden>
              <path d="M13.07 5.9c-.08.06-1.44.83-1.44 2.54 0 1.98 1.74 2.68 1.79 2.7-.03.07-.28.97-.92 1.92-.56.83-1.14 1.65-2.02 1.65-.86 0-1.14-.5-2.18-.5-1.01 0-1.37.52-2.2.52-.85 0-1.44-.76-2.02-1.65C3.08 11.6 2.5 9.7 2.5 7.92c0-2.86 1.86-4.38 3.7-4.38.97 0 1.78.64 2.19.64.4 0 1.32-.68 2.3-.68.37 0 1.71.03 2.38 1.4ZM9.6 2.44c.42-.5.72-1.2.72-1.9 0-.1 0-.19-.01-.27-.69.03-1.52.46-2.02 1.04-.39.44-.75 1.14-.75 1.85 0 .1.02.21.03.24.06.01.15.02.24.02.62 0 1.4-.42 1.79-.98Z" />
            </svg>
          </span>
          <span className="aptitude-menubar__app">
            <span className="max-[639px]:hidden">Aptitude Ground</span>
            <span className="min-[640px]:hidden">Aptitude</span>
          </span>
          <button
            type="button"
            className="aptitude-menubar__item max-[639px]:hidden"
            onClick={() => setSearchOpen(true)}
          >
            Search
          </button>
          <button
            type="button"
            className="aptitude-menubar__item hidden sm:inline"
            onClick={() => openIcon("wallpaper")}
          >
            View
          </button>
          <button
            type="button"
            className="aptitude-menubar__item hidden md:inline"
            onClick={() => openIcon("howto")}
          >
            Help
          </button>
        </div>
        <div className="aptitude-menubar__right">
          <MenubarThemeToggle />
          <button
            type="button"
            className="aptitude-menubar__spot"
            onClick={() => setSearchOpen(true)}
            aria-label="Spotlight search"
          >
            <Search className="h-3.5 w-3.5" />
            <kbd>⌘K</kbd>
          </button>
          <span className="aptitude-menubar__clock">{clock || wallMeta.name}</span>
        </div>
      </header>

      {/* Desktop icons — name-matched glyphs + Mac label (select ≠ open) */}
      {FOLDER_META.map((f) => (
        <DeskIcon
          key={f.id}
          id={f.id}
          label={f.label}
          detail={f.count != null ? `${f.count} items` : undefined}
          glyph={
            f.id === "all" ? (
              <IconDisk size={48} selected={deskSel === f.id} />
            ) : (
              <IconFolderColored
                size={48}
                selected={deskSel === f.id}
                tint={FOLDER_ICON_TINT[f.id]?.tint}
                glyph={FOLDER_ICON_TINT[f.id]?.glyph}
              />
            )
          }
          pos={iconPos[f.id] ?? DEFAULT_ICON_POS[f.id]!}
          selected={deskSel === f.id}
          open={open?.kind === "folder" && open.categoryId === f.categoryId}
          deskRef={deskRef}
          onSelect={() => setDeskSel(f.id)}
          onOpen={() => openIcon(f.id)}
          onMove={(x, y) => persistIcons({ ...iconPos, [f.id]: { x, y } })}
        />
      ))}
      <DeskIcon
        id="howto"
        label="How to use"
        detail="Read Me"
        glyph={<IconDocReadme size={48} selected={deskSel === "howto"} />}
        pos={iconPos.howto ?? DEFAULT_ICON_POS.howto!}
        selected={deskSel === "howto"}
        open={open?.kind === "instructions"}
        deskRef={deskRef}
        onSelect={() => setDeskSel("howto")}
        onOpen={() => openIcon("howto")}
        onMove={(x, y) => persistIcons({ ...iconPos, howto: { x, y } })}
      />
      <DeskIcon
        id="try"
        label="Try one"
        detail="MCQ app"
        glyph={<IconQuizApp size={48} selected={deskSel === "try"} />}
        pos={iconPos.try ?? DEFAULT_ICON_POS.try!}
        selected={deskSel === "try"}
        open={open?.kind === "try"}
        deskRef={deskRef}
        onSelect={() => setDeskSel("try")}
        onOpen={() => openIcon("try")}
        onMove={(x, y) => persistIcons({ ...iconPos, try: { x, y } })}
      />
      <DeskIcon
        id="wallpaper"
        label="Wallpapers"
        detail="Desktop & Screen Saver"
        glyph={<IconWallpaperPref size={48} selected={deskSel === "wallpaper"} />}
        pos={iconPos.wallpaper ?? DEFAULT_ICON_POS.wallpaper!}
        selected={deskSel === "wallpaper"}
        open={open?.kind === "wallpaper"}
        deskRef={deskRef}
        onSelect={() => setDeskSel("wallpaper")}
        onOpen={() => openIcon("wallpaper")}
        onMove={(x, y) => persistIcons({ ...iconPos, wallpaper: { x, y } })}
      />

      {/* Context menu */}
      {menu ? (
        <ul
          className="aptitude-ctx"
          style={{ left: menu.x, top: menu.y }}
          role="menu"
          onClick={(e) => e.stopPropagation()}
        >
          <li>
            <button type="button" role="menuitem" onClick={refreshDesktop}>
              <RefreshCw className="h-3.5 w-3.5" /> Refresh Desktop
            </button>
          </li>
          <li>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenu(null);
                setSearchOpen(true);
              }}
            >
              <Search className="h-3.5 w-3.5" /> Search…
            </button>
          </li>
          <li>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenu(null);
                setOpen({ kind: "soon", label: "Wallpapers" });
              }}
            >
              <Wallpaper className="h-3.5 w-3.5" /> Change Wallpaper…
            </button>
          </li>
          <li className="aptitude-ctx__sep" aria-hidden />
          <li>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenu(null);
                setOpen({ kind: "soon", label: "How to use" });
              }}
            >
              How to use
            </button>
          </li>
          <li>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenu(null);
                setOpen({ kind: "soon", label: "All questions" });
              }}
            >
              Open All questions
            </button>
          </li>
        </ul>
      ) : null}

      {/* Spotlight */}
      {searchOpen ? (
        <div
          className="aptitude-spot"
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-label="Search"
        >
          <div className="aptitude-spot__bar">
            <Search className="h-4 w-4 shrink-0 text-[var(--sys-faint)]" />
            <input
              autoFocus
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              placeholder="Search aptitude questions…"
              className="aptitude-spot__input"
              onKeyDown={(e) => {
                if (e.key === "Enter" && searchQ.trim()) {
                  setOpen({ kind: "soon", label: "Search" });
                  setSearchOpen(false);
                }
              }}
            />
            <button type="button" className="text-[12px] text-[var(--sys-quiet)]" onClick={() => setSearchOpen(false)}>
              Esc
            </button>
          </div>
          <ul className="aptitude-spot__list">
            {searchHits.map((q) => (
              <li key={q.id}>
                <button
                  type="button"
                  onClick={() => {
                    setOpen({ kind: "soon", label: q.title });
                    setSelectedId(q.id);
                    setSearchOpen(false);
                    setSearchQ("");
                  }}
                >
                  <span className="font-medium">{q.title}</span>
                  <span className="text-[var(--sys-quiet)]">
                    {aptitudeCategoryById(q.categoryId)?.name} · {q.difficulty}
                  </span>
                </button>
              </li>
            ))}
            {searchQ.trim() && searchHits.length === 0 ? (
              <li className="px-3 py-4 text-center text-[13px] text-[var(--sys-quiet)]">No matches</li>
            ) : null}
          </ul>
        </div>
      ) : null}

      {/* Coming soon — any folder open */}
      {open?.kind === "soon" ? (
        <div
          className="aptitude-coming-soon"
          role="dialog"
          aria-modal="true"
          aria-label="Coming soon"
          onClick={(e) => {
            e.stopPropagation();
            setOpen(null);
            setDeskSel(null);
          }}
        >
          <div className="aptitude-coming-soon__blur" aria-hidden />
          <div className="aptitude-coming-soon__panel" onClick={(e) => e.stopPropagation()}>
            <p className="aptitude-coming-soon__kicker font-loop-mono">
              {open.label ?? "Aptitude"}
            </p>
            <p className="aptitude-coming-soon__title font-loop">Coming soon</p>
            <p className="aptitude-coming-soon__sub font-loop">
              Non-coding OA packs are almost ready.
            </p>
            <button
              type="button"
              className="aptitude-coming-soon__close font-loop"
              onClick={() => {
                setOpen(null);
                setDeskSel(null);
              }}
            >
              Back to desk
            </button>
          </div>
        </div>
      ) : null}

      {/* Window */}
      {open && open.kind !== "soon" ? (
        <div
          className="aptitude-desk-stage"
          onClick={(e) => e.stopPropagation()}
          style={{ transform: `translate(${winOffset.x}px, ${winOffset.y}px)` }}
        >
          <div className="aptitude-sys-window aptitude-desk-window">
            <div
              className="aptitude-sys-titlebar aptitude-sys-titlebar--drag"
              onPointerDown={(e) => {
                if ((e.target as HTMLElement).closest("button")) return;
                const startX = e.clientX;
                const startY = e.clientY;
                const origin = { ...winOffset };
                const move = (ev: PointerEvent) => {
                  setWinOffset({
                    x: origin.x + (ev.clientX - startX),
                    y: origin.y + (ev.clientY - startY),
                  });
                };
                const up = () => {
                  window.removeEventListener("pointermove", move);
                  window.removeEventListener("pointerup", up);
                };
                window.addEventListener("pointermove", move);
                window.addEventListener("pointerup", up);
              }}
            >
              <div className="aptitude-sys-traffic">
                <button
                  type="button"
                  className="aptitude-sys-dot aptitude-sys-dot--close aptitude-sys-dot--btn"
                  aria-label="Close window"
                  onClick={() => {
                    setOpen(null);
                    setSelectedId(null);
                    setWinOffset({ x: 0, y: 0 });
                  }}
                >
                  <span className="aptitude-sys-dot__glyph" aria-hidden>
                    ×
                  </span>
                </button>
              </div>
              <p className="aptitude-sys-title">{windowTitle}</p>
            </div>

            {open.kind === "instructions" ? (
              <InstructionsBody
                onOpenFolder={() => setOpen({ kind: "folder", categoryId: "all" })}
                onWallpaper={() => setOpen({ kind: "wallpaper" })}
              />
            ) : open.kind === "try" ? (
              <TryOneBody />
            ) : open.kind === "wallpaper" ? (
              <WallpaperBody active={wallpaper} onPick={applyWallpaper} isDark={isDark} />
            ) : (
              <div className="aptitude-sys-body aptitude-desk-body">
                <aside className="aptitude-sys-sidebar" aria-label="Folders">
                  <p className="aptitude-sys-side-label">Favorites</p>
                  {FOLDER_META.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      className={cn(
                        "aptitude-sys-folder",
                        folderId === f.categoryId && "aptitude-sys-folder--active",
                        f.id === "company-apt" &&
                          APTITUDE_CATEGORIES.find((c) => c.id === "company-apt")?.status !==
                            "open" &&
                          "aptitude-sys-folder--dim",
                      )}
                      onClick={() => {
                        setDeskSel(f.id);
                        setOpen({ kind: "folder", categoryId: f.categoryId ?? "all" });
                        setSelectedId(null);
                      }}
                    >
                      {f.id === "all" ? (
                        <IconListDisk />
                      ) : (
                        <IconListFolder tint={FOLDER_ICON_TINT[f.id]?.tint ?? "#5ac8fa"} />
                      )}
                      <span className="min-w-0 flex-1 truncate text-left">{f.label}</span>
                      {f.count != null ? (
                        <span className="font-loop-mono text-[10px] opacity-60">{f.count}</span>
                      ) : null}
                    </button>
                  ))}
                </aside>

                <div className="aptitude-sys-list">
                  <div className="aptitude-finder-toolbar" aria-hidden>
                    <span className="aptitude-finder-toolbar__path">
                      {folderId === "all" ? <IconListDisk /> : (
                        <IconListFolder tint={FOLDER_ICON_TINT[folderId]?.tint ?? "#5ac8fa"} />
                      )}
                      <span>{windowTitle}</span>
                    </span>
                    <span className="aptitude-finder-toolbar__meta">
                      {visible.length} item{visible.length === 1 ? "" : "s"}
                    </span>
                  </div>
                  <div className="aptitude-sys-cols">
                    <span>#</span>
                    <span>Name</span>
                    <span>Kind</span>
                    <span>Difficulty</span>
                    <span className="text-right">Status</span>
                  </div>
                  <ul className="aptitude-sys-rows">
                    {visible.length === 0 ? (
                      <li className="px-4 py-16 text-center text-[14px] text-[var(--sys-quiet)]">
                        {folderId === "company-apt" ? (
                          <>
                            Company packs are packing — TCS, Infosys, and product OA sets land in this
                            folder.
                          </>
                        ) : (
                          "No items in this view."
                        )}
                      </li>
                    ) : (
                      visible.map((q) => (
                        <QuestionRow
                          key={q.id}
                          question={q}
                          active={selected?.id === q.id}
                          href={
                            linkOut
                              ? `${DEVELOPER_PRO_APTITUDE_PATH}?cat=${q.categoryId}`
                              : aptitudeSolvePath(q.slug)
                          }
                          onSelect={() => setSelectedId(q.id)}
                        />
                      ))
                    )}
                  </ul>
                  <div className="aptitude-sys-status">
                    <span className="aptitude-sys-status__pill">
                      {visible.length} item{visible.length === 1 ? "" : "s"}
                    </span>
                    <button
                      type="button"
                      className="text-[11px] text-[#0a64ff] hover:underline"
                      onClick={() => setOpen({ kind: "instructions" })}
                    >
                      How to use
                    </button>
                  </div>
                </div>

                {selected?.options ? (
                  <aside className="aptitude-desk-inspector">
                    <QuickMcq question={selected} />
                  </aside>
                ) : null}
              </div>
            )}
          </div>
        </div>
      ) : null}

      {!open ? (
        <p className="aptitude-desk-hint">
          <span className="max-[639px]:hidden">
            Click to select · double-click to open · drag to arrange · right-click desk · <strong>⌘K</strong>
          </span>
          <span className="min-[640px]:hidden">
            Tap a folder to open · drag to arrange · search with the magnifier
          </span>
        </p>
      ) : null}
    </div>
  );
}

function MenubarThemeToggle() {
  const { isDark, canUseDark } = useLoopTheme();
  if (!canUseDark) return null;
  return (
    <button
      type="button"
      className="aptitude-menubar__theme max-[767px]:hidden"
      onClick={(e) => runLoopThemeToggleFromEvent(e)}
      aria-pressed={isDark}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      {isDark ? <Sun className="h-3 w-3" strokeWidth={2} /> : <Moon className="h-3 w-3" strokeWidth={2} />}
      <span className="hidden sm:inline">{isDark ? "Light" : "Dark"}</span>
    </button>
  );
}

function DeskIcon({
  id,
  label,
  detail,
  glyph,
  pos,
  selected,
  open,
  deskRef,
  onSelect,
  onOpen,
  onMove,
}: {
  id: string;
  label: string;
  detail?: string;
  glyph: ReactNode;
  pos: { x: number; y: number };
  selected?: boolean;
  open?: boolean;
  deskRef: RefObject<HTMLDivElement | null>;
  onSelect: () => void;
  onOpen: () => void;
  onMove: (x: number, y: number) => void;
}) {
  const drag = useRef<{ ox: number; oy: number; moved: boolean; pid: number } | null>(null);
  const lastTap = useRef(0);

  const onPointerDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    const desk = deskRef.current;
    if (!desk) return;
    const rect = desk.getBoundingClientRect();
    const target = e.currentTarget;
    target.setPointerCapture(e.pointerId);
    drag.current = {
      ox: e.clientX - rect.left - pos.x,
      oy: e.clientY - rect.top - pos.y,
      moved: false,
      pid: e.pointerId,
    };
    const startX = e.clientX;
    const startY = e.clientY;

    const move = (ev: PointerEvent) => {
      if (!drag.current || ev.pointerId !== drag.current.pid) return;
      const dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);
      if (dist < 6) return;
      drag.current.moved = true;
      const d = deskRef.current?.getBoundingClientRect();
      if (!d) return;
      const iconW = d.width <= 420 ? 86 : 100;
      const iconH = d.width <= 420 ? 86 : 100;
      const x = Math.max(4, Math.min(d.width - iconW, ev.clientX - d.left - drag.current.ox));
      const y = Math.max(28, Math.min(d.height - iconH - 8, ev.clientY - d.top - drag.current.oy));
      onMove(x, y);
    };
    const up = (ev: PointerEvent) => {
      if (drag.current && ev.pointerId !== drag.current.pid) return;
      try {
        target.releasePointerCapture(e.pointerId);
      } catch {
        /* already released */
      }
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      const wasDrag = drag.current?.moved;
      drag.current = null;
      if (wasDrag) return;
      /* Phone / touch: single tap opens. Desktop: select, double-tap opens. */
      const coarse =
        typeof window !== "undefined" &&
        (window.matchMedia("(pointer: coarse)").matches || window.innerWidth <= 639);
      if (coarse) {
        onSelect();
        onOpen();
        return;
      }
      const now = Date.now();
      if (now - lastTap.current < 380) {
        lastTap.current = 0;
        onOpen();
      } else {
        lastTap.current = now;
        onSelect();
      }
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  const tip = detail ? `${label} — ${detail}` : label;

  return (
    <button
      type="button"
      role="option"
      aria-selected={!!selected}
      aria-label={tip}
      title={tip}
      className={cn(
        "aptitude-desk-icon aptitude-desk-icon--abs",
        selected && "aptitude-desk-icon--selected",
        open && "aptitude-desk-icon--open",
      )}
      style={{ left: pos.x, top: pos.y }}
      onPointerDown={onPointerDown}
      onClick={(e) => e.stopPropagation()}
      onDoubleClick={(e) => {
        e.stopPropagation();
        e.preventDefault();
        onOpen();
      }}
      data-icon={id}
    >
      <span className={cn("aptitude-desk-icon__art", selected && "aptitude-desk-icon__art--sel")}>
        {glyph}
      </span>
      <span className="aptitude-desk-icon__label">
        <span className="aptitude-desk-icon__name">{label}</span>
      </span>
    </button>
  );
}

function WallpaperBody({
  active,
  onPick,
  isDark,
}: {
  active: WallpaperId;
  onPick: (id: WallpaperId) => void;
  isDark: boolean;
}) {
  return (
    <div className="aptitude-instr">
      <div className="aptitude-instr__scroll">
        <p className="aptitude-instr__kicker">System Preferences</p>
        <h3 className="aptitude-instr__title">Choose a wallpaper</h3>
        <p className="aptitude-instr__note" style={{ marginTop: 8, marginBottom: 16 }}>
          Philosophical blossom lights — tap to apply live. Your pick is remembered on this device.
        </p>
        <div className="aptitude-wall-grid">
          {APTITUDE_WALLPAPERS.map((w) => {
            const previewSrc = wallpaperSrc(w, isDark);
            return (
              <button
                key={w.id}
                type="button"
                className={cn("aptitude-wall-card", active === w.id && "aptitude-wall-card--on")}
                onClick={() => onPick(w.id)}
              >
                <span className="aptitude-wall-card__preview">
                  {w.id === "sigil" ? (
                    <span className="aptitude-wallpaper aptitude-wallpaper--mini aptitude-wallpaper--sigil" aria-hidden>
                      <span className="aptitude-wallpaper__orbit aptitude-wallpaper__orbit--a" />
                      <span className="aptitude-wallpaper__orbit aptitude-wallpaper__orbit--b" />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={isDark ? "/loop-logo-ai-dark.png" : "/loop-logo-ai.png"}
                        alt=""
                        className="aptitude-wallpaper__logo"
                      />
                    </span>
                  ) : previewSrc ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={previewSrc} alt="" />
                  ) : (
                    <span className="aptitude-wallpaper aptitude-wallpaper--mini" aria-hidden>
                      <i />
                      <i />
                      <i />
                    </span>
                  )}
                </span>
                <span className="aptitude-wall-card__name">{w.name}</span>
                <span className="aptitude-wall-card__blurb">{w.blurb}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="aptitude-sys-status">
        <span className="aptitude-sys-status__pill">Desktop & Screen Saver</span>
        <span>{APTITUDE_WALLPAPERS.find((w) => w.id === active)?.name}</span>
      </div>
    </div>
  );
}

function InstructionsBody({
  onOpenFolder,
  onWallpaper,
}: {
  onOpenFolder: () => void;
  onWallpaper: () => void;
}) {
  return (
    <div className="aptitude-instr">
      <div className="aptitude-instr__scroll">
        <p className="aptitude-instr__kicker">Read Me — Aptitude Ground</p>
        <h3 className="aptitude-instr__title">How to use this Mac</h3>
        <ol className="aptitude-instr__list">
          <li>
            <strong>Drag</strong> any desktop icon to rearrange. Positions save on this device.
          </li>
          <li>
            <strong>Click</strong> selects an icon · <strong>double-click</strong> (or Enter) opens
            Mathematical, Logical, Verbal, Company. <strong>Right-click</strong> the desk for
            Refresh, Search, Wallpaper.
          </li>
          <li>
            <strong>⌘K</strong> opens Spotlight search across seeded questions.
          </li>
          <li>
            <strong>Wallpapers</strong> — five philosophical blossom lights + a live drifting theme.
          </li>
        </ol>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className="aptitude-sys-tool aptitude-sys-tool--active" onClick={onOpenFolder}>
            Open All questions
          </button>
          <button type="button" className="aptitude-sys-tool" onClick={onWallpaper}>
            Change wallpaper
          </button>
        </div>
      </div>
      <div className="aptitude-sys-status">
        <span className="aptitude-sys-status__pill">SimpleText · read-only</span>
        <span>Close with the red light</span>
      </div>
    </div>
  );
}

function TryOneBody() {
  const q = useMemo(
    () => APTITUDE_QUESTIONS.find((item) => item.kind === "mcq" && item.options?.length),
    [],
  );
  if (!q?.options) return null;
  return (
    <div className="aptitude-instr">
      <div className="aptitude-instr__scroll">
        <QuickMcq question={q} large />
      </div>
      <div className="aptitude-sys-status">
        <span className="aptitude-sys-status__pill">MCQ · sample</span>
        <span>Edutorial soon</span>
      </div>
    </div>
  );
}

function QuickMcq({
  question,
  large,
}: {
  question: AptitudeQuestion;
  large?: boolean;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  if (!question.options) return null;

  return (
    <div className={cn(large ? "pt-1" : "p-3")}>
      <p className="aptitude-sys-preview-kicker">Try one</p>
      <p className={cn("aptitude-sys-preview-title", !large && "text-[14px]")}>{question.title}</p>
      <p className="aptitude-sys-preview-blurb">{question.blurb}</p>
      <div className="aptitude-sys-options">
        {question.options.map((opt, i) => {
          const show = picked != null;
          const correct = show && question.answerIndex === i;
          const wrong = show && picked === i && question.answerIndex !== i;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => setPicked(i)}
              className={cn(
                "aptitude-sys-option",
                correct && "aptitude-sys-option--correct",
                wrong && "aptitude-sys-option--wrong",
              )}
            >
              <span className="aptitude-sys-option-key">{MCQ_KEYS[i] ?? i + 1}</span>
              <span className="min-w-0 flex-1 text-[13px]">{opt}</span>
              {correct ? (
                <span className="font-loop-mono text-[9px] tracking-[0.1em] text-emerald-700 uppercase">
                  Correct
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function QuestionRow({
  question,
  active,
  href,
  onSelect,
}: {
  question: AptitudeQuestion;
  active?: boolean;
  href?: string;
  onSelect: () => void;
}) {
  const n = String(question.number).padStart(2, "0");
  const cat = aptitudeCategoryById(question.categoryId);
  const kindLabel = question.kind === "input" ? "Input" : "MCQ";
  const fileKind = question.kind === "input" ? "input" : "mcq";

  const inner = (
    <>
      <span className="aptitude-sys-row__num">{n}</span>
      <span className="aptitude-sys-row__name min-w-0">
        <span className="aptitude-sys-row__title">
          <IconListFile kind={fileKind} />
          <span className="truncate">{question.title}</span>
        </span>
        <span className="aptitude-sys-row__meta">
          {cat?.name ?? question.categoryId}
          <span aria-hidden> · </span>
          {question.tags.join(", ")}
        </span>
      </span>
      <span className="aptitude-sys-row__kind">{kindLabel}</span>
      <span className={cn("aptitude-sys-row__diff", DIFF[question.difficulty])}>
        {question.difficulty}
      </span>
      <span className="aptitude-sys-row__status">
        <span className="aptitude-sys-row__badge">
          <BookOpen className="h-3 w-3" />
          {href?.includes("/solve/") ? "Solve" : "Open"}
        </span>
      </span>
    </>
  );

  return (
    <li className={cn("aptitude-sys-row", active && "aptitude-sys-row--active")}>
      {href ? (
        <Link href={href} onClick={onSelect}>
          {inner}
        </Link>
      ) : (
        <button type="button" className="w-full text-left" onClick={onSelect}>
          {inner}
        </button>
      )}
    </li>
  );
}
