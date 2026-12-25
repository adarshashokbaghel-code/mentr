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
  APTITUDE_COMPANY_PACKS,
  aptitudeCategoryById,
  aptitudeCompanyPackById,
  aptitudeStem,
  type AptitudeDifficulty,
  type AptitudeListItem,
  type AptitudeMeta,
  type AptitudeQuestion,
} from "@/lib/developer-pro/aptitude";
import {
  APTITUDE_LIST_PAGE,
  fetchAptitudeItem,
  fetchAptitudeList,
  fetchAptitudeMeta,
  fetchAptitudeSample,
} from "@/lib/developer-pro/aptitude-catalog-client";
import { useAuth } from "@/components/auth/auth-provider";
import { fetchLoopProgress } from "@/lib/developer-pro/loop-client";
import { useLoopTheme } from "@/lib/developer-pro/theme-store";
import { runLoopThemeToggleFromEvent } from "@/lib/developer-pro/theme-transition";
import { cn } from "@/lib/utils";
import { Check, Moon, RefreshCw, Search, Sun, Wallpaper, X } from "lucide-react";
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
const STORAGE_WALL = "loop-aptitude-wallpaper-v4";
const STORAGE_ICONS = "loop-aptitude-icon-pos-v10";
/** Fresh asset path — old /loop/aptitude/* 308s were cached to /loop/sheet. */
const WALL_BASE = "/media/loop-aptitude/wallpapers";

const DIFF: Record<AptitudeDifficulty, string> = {
  Easy: "text-emerald-600",
  Medium: "text-amber-600",
  Hard: "text-red-600",
};

export const APTITUDE_WALLPAPERS = [
  {
    id: "dawn",
    name: "Dawn petals",
    blurb: "Morning light · cobalt & peach",
    src: `${WALL_BASE}/dawn.jpg`,
    srcDark: `${WALL_BASE}/dawn-dark.jpg`,
  },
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
    id: "zen",
    name: "Zen drift",
    blurb: "Stillness over powder sky",
    src: `${WALL_BASE}/zen.jpg`,
    srcDark: `${WALL_BASE}/zen-dark.jpg`,
  },
  {
    id: "ink",
    name: "Ink blossom",
    blurb: "Watercolor peony dissolve",
    src: `${WALL_BASE}/ink.jpg`,
    srcDark: `${WALL_BASE}/ink-dark.jpg`,
  },
  {
    id: "field",
    name: "Infinite field",
    blurb: "High-key ivory bloom",
    src: `${WALL_BASE}/field.jpg`,
    srcDark: `${WALL_BASE}/field-dark.jpg`,
  },
  {
    id: "dew",
    name: "Dew philosophy",
    blurb: "Magnolia · cobalt dew",
    src: `${WALL_BASE}/dew.jpg`,
    srcDark: `${WALL_BASE}/dew-dark.jpg`,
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
  | { kind: "folder"; categoryId: string | "all"; companyId?: string }
  | { kind: "instructions" }
  | { kind: "try" }
  | { kind: "wallpaper" }
  | { kind: "search"; query: string }
  | { kind: "soon"; label?: string }
  | null;

type IconId = string;

type FolderDef = {
  id: IconId;
  label: string;
  count?: number;
  categoryId?: string | "all";
  companyId?: string;
};

type IconPos = Record<string, { x: number; y: number }>;

const TOPIC_FOLDERS: FolderDef[] = [
  { id: "all", label: "All questions", categoryId: "all" },
  { id: "math", label: "Mathematical", categoryId: "math" },
  { id: "logical", label: "Logical", categoryId: "logical" },
  { id: "verbal", label: "Verbal", categoryId: "verbal" },
  { id: "companies", label: "Companies", categoryId: "company-apt" },
];

const COMPANY_FOLDERS: FolderDef[] = APTITUDE_COMPANY_PACKS.map((pack) => ({
  id: `company-${pack.id}`,
  label: pack.name,
  categoryId: "company-apt",
  companyId: pack.id,
}));

const FOLDER_META: FolderDef[] = [...TOPIC_FOLDERS, ...COMPANY_FOLDERS];

function folderCount(meta: AptitudeMeta | null, folder: FolderDef) {
  if (!meta) return undefined;
  if (folder.companyId) return meta.companies[folder.companyId] ?? 0;
  if (folder.categoryId === "all") return meta.total;
  if (folder.categoryId === "math") return meta.math;
  if (folder.categoryId === "logical") return meta.logical;
  if (folder.categoryId === "verbal") return meta.verbal;
  if (folder.categoryId === "company-apt") {
    return Object.values(meta.companies).reduce((sum, n) => sum + n, 0);
  }
  return undefined;
}


/** Desktop 4-col grid — roomy so labels never collide. */
const DESKTOP_ICON_POS: IconPos = {
  all: { x: 24, y: 44 },
  math: { x: 148, y: 44 },
  logical: { x: 272, y: 44 },
  verbal: { x: 396, y: 44 },
  companies: { x: 24, y: 168 },
  howto: { x: 148, y: 168 },
  try: { x: 272, y: 168 },
  wallpaper: { x: 396, y: 168 },
};

/** Phone 3-col compact — sized for 72px icons inside the bezel. */
const PHONE_ICON_POS: IconPos = {
  all: { x: 6, y: 88 },
  math: { x: 78, y: 88 },
  logical: { x: 150, y: 88 },
  verbal: { x: 6, y: 184 },
  companies: { x: 78, y: 184 },
  howto: { x: 150, y: 184 },
  try: { x: 6, y: 268 },
  wallpaper: { x: 78, y: 268 },
};

/** Tablet 3-col. */
const TABLET_ICON_POS: IconPos = {
  all: { x: 20, y: 48 },
  math: { x: 140, y: 48 },
  logical: { x: 260, y: 48 },
  verbal: { x: 20, y: 168 },
  companies: { x: 140, y: 168 },
  howto: { x: 260, y: 168 },
  try: { x: 20, y: 288 },
  wallpaper: { x: 140, y: 288 },
};

function defaultIconPos(width = typeof window !== "undefined" ? window.innerWidth : 1280): IconPos {
  if (width <= 639) return PHONE_ICON_POS;
  if (width <= 1024) return TABLET_ICON_POS;
  return DESKTOP_ICON_POS;
}

const DEFAULT_ICON_POS = DESKTOP_ICON_POS;

function loadWallpaper(): WallpaperId {
  if (typeof window === "undefined") return "dawn";
  const v = window.localStorage.getItem(STORAGE_WALL);
  return APTITUDE_WALLPAPERS.some((w) => w.id === v) ? (v as WallpaperId) : "dawn";
}

function loadIconPos(): IconPos {
  const fallback = defaultIconPos();
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_ICONS);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as IconPos;
    const w = window.innerWidth;
    /* Never reuse desktop/tablet coords on phone — they land off-screen. */
    if (w <= 639) return { ...PHONE_ICON_POS };
    if (w <= 1024) {
      const merged = { ...TABLET_ICON_POS, ...parsed };
      const looksDesktop = Object.values(parsed).some((p) => p && (p.x > 320 || p.y > 360));
      return looksDesktop ? { ...TABLET_ICON_POS } : merged;
    }
    return { ...fallback, ...parsed };
  } catch {
    return fallback;
  }
}

export function AptitudeDesktop({
  initialCategoryId,
  linkOut: _linkOut = false,
  className,
}: {
  initialCategoryId?: string;
  linkOut?: boolean;
  className?: string;
}) {
  const { isDark } = useLoopTheme();
  const { user } = useAuth();
  const deskRef = useRef<HTMLDivElement>(null);
  const [solvedSlugs, setSolvedSlugs] = useState<Set<string>>(new Set());
  const [wallpaper, setWallpaper] = useState<WallpaperId>("dawn");
  const [iconPos, setIconPos] = useState<IconPos>(DEFAULT_ICON_POS);
  const [open, setOpen] = useState<OpenWindow>(() => {
    if (!initialCategoryId) return null;
    if (initialCategoryId === "all" || aptitudeCategoryById(initialCategoryId)) {
      return { kind: "folder", categoryId: initialCategoryId };
    }
    const pack = aptitudeCompanyPackById(initialCategoryId);
    if (pack) {
      return { kind: "folder", categoryId: "company-apt", companyId: pack.id };
    }
    return null;
  });
  /** Desktop icon selection (Mac: click selects, double-click opens). */
  const [deskSel, setDeskSel] = useState<IconId | null>(null);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [listFilter, setListFilter] = useState("");
  const [debouncedFilter, setDebouncedFilter] = useState("");
  const [meta, setMeta] = useState<AptitudeMeta | null>(null);
  const [listItems, setListItems] = useState<AptitudeListItem[]>([]);
  const [listTotal, setListTotal] = useState(0);
  const [listBusy, setListBusy] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState<AptitudeQuestion | null>(null);
  const [searchHits, setSearchHits] = useState<AptitudeListItem[]>([]);
  const [tryQuestion, setTryQuestion] = useState<AptitudeQuestion | null>(null);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQ, setSearchQ] = useState("");
  const [winOffset, setWinOffset] = useState({ x: 0, y: 0 });
  const [tick, setTick] = useState(0);
  const [clock, setClock] = useState("");

  useEffect(() => {
    if (!user) {
      setSolvedSlugs(new Set());
      return;
    }
    let cancelled = false;
    void fetchLoopProgress()
      .then((progress) => {
        if (!cancelled) setSolvedSlugs(new Set(progress.aptitudeSolved));
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [user]);

  useEffect(() => {
    setWallpaper(loadWallpaper());
    const next = loadIconPos();
    setIconPos(next);
    /* Rewrite storage so stale desktop coords don't stick on phone. */
    try {
      window.localStorage.setItem(STORAGE_ICONS, JSON.stringify(next));
    } catch {
      /* ignore */
    }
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
    setSelectedSlug(null);
    setSelectedQuestion(null);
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
    setSelectedSlug(null);
    setSelectedQuestion(null);
    setListFilter("");
    if (id === "howto") {
      setOpen({ kind: "instructions" });
      return;
    }
    if (id === "try") {
      setOpen({ kind: "try" });
      return;
    }
    if (id === "wallpaper") {
      setOpen({ kind: "wallpaper" });
      return;
    }
    const meta = FOLDER_META.find((f) => f.id === id);
    setOpen({
      kind: "folder",
      categoryId: meta?.categoryId ?? "all",
      companyId: meta?.companyId,
    });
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
  const companyId = open?.kind === "folder" ? open.companyId : undefined;
  const activeCat = folderId === "all" ? null : aptitudeCategoryById(folderId);
  const activeCompany = companyId ? aptitudeCompanyPackById(companyId) : undefined;
  const topicFolders = TOPIC_FOLDERS.map((f) => ({ ...f, count: folderCount(meta, f) }));
  const companyFolders = COMPANY_FOLDERS.map((f) => ({ ...f, count: folderCount(meta, f) }));
  const deskFolders = topicFolders;

  useEffect(() => {
    const ac = new AbortController();
    void fetchAptitudeMeta({}, ac.signal)
      .then(setMeta)
      .catch(() => undefined);
    return () => ac.abort();
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => setDebouncedFilter(listFilter.trim()), 220);
    return () => window.clearTimeout(id);
  }, [listFilter]);

  useEffect(() => {
    if (open?.kind !== "folder" && open?.kind !== "search") {
      setListItems([]);
      setListTotal(0);
      return;
    }
    const ac = new AbortController();
    setListBusy(true);
    const folder =
      open.kind === "search"
        ? "search"
        : companyId
          ? "all"
          : folderId === "company-apt"
            ? "company-apt"
            : folderId;
    void fetchAptitudeList(
      {
        folder,
        company: companyId,
        q: open.kind === "search" ? open.query : debouncedFilter || undefined,
        offset: 0,
        limit: APTITUDE_LIST_PAGE,
      },
      ac.signal,
    )
      .then((page) => {
        setListItems(page.items);
        setListTotal(page.total);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setListItems([]);
        setListTotal(0);
      })
      .finally(() => {
        if (!ac.signal.aborted) setListBusy(false);
      });
    return () => ac.abort();
  }, [open, folderId, companyId, debouncedFilter]);

  useEffect(() => {
    const slug = selectedSlug ?? listItems[0]?.slug ?? null;
    if (!slug || (open?.kind !== "folder" && open?.kind !== "search")) {
      setSelectedQuestion(null);
      return;
    }
    const ac = new AbortController();
    void fetchAptitudeItem(slug, ac.signal)
      .then(setSelectedQuestion)
      .catch(() => undefined);
    return () => ac.abort();
  }, [selectedSlug, listItems, open]);

  useEffect(() => {
    if (open?.kind !== "try") return;
    const ac = new AbortController();
    void fetchAptitudeSample(ac.signal)
      .then(setTryQuestion)
      .catch(() => undefined);
    return () => ac.abort();
  }, [open]);

  const visible = listItems;
  const selected = selectedQuestion;

  const wallMeta = APTITUDE_WALLPAPERS.find((w) => w.id === wallpaper) ?? APTITUDE_WALLPAPERS[0];
  const wallSrc = wallpaperSrc(wallMeta, isDark);

  const folderLabel =
    (companyId
      ? FOLDER_META.find((f) => f.companyId === companyId)?.label
      : FOLDER_META.find((f) => f.categoryId === folderId && !f.companyId)?.label) ??
    activeCompany?.name ??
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

  useEffect(() => {
    const q = searchQ.trim();
    if (!searchOpen || !q) {
      setSearchHits([]);
      return;
    }
    const ac = new AbortController();
    const id = window.setTimeout(() => {
      void fetchAptitudeList({ folder: "search", q, offset: 0, limit: 8 }, ac.signal)
        .then((page) => setSearchHits(page.items))
        .catch(() => undefined);
    }, 180);
    return () => {
      window.clearTimeout(id);
      ac.abort();
    };
  }, [searchOpen, searchQ]);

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
      {deskFolders.map((f) => {
        const pack = f.companyId ? aptitudeCompanyPackById(f.companyId) : undefined;
        const tint = pack?.tint ?? FOLDER_ICON_TINT[f.id]?.tint;
        const glyph = f.companyId ? "company" : FOLDER_ICON_TINT[f.id]?.glyph;
        const brand = f.companyId ?? FOLDER_ICON_TINT[f.id]?.brand;
        const isOpen =
          open?.kind === "folder" &&
          open.categoryId === f.categoryId &&
          (open.companyId ?? undefined) === (f.companyId ?? undefined);
        return (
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
                  tint={tint}
                  glyph={glyph}
                  brand={brand}
                />
              )
            }
            pos={iconPos[f.id] ?? DEFAULT_ICON_POS[f.id] ?? { x: 24, y: 280 }}
            selected={deskSel === f.id}
            open={isOpen}
            deskRef={deskRef}
            onSelect={() => setDeskSel(f.id)}
            onOpen={() => openIcon(f.id)}
            onMove={(x, y) => persistIcons({ ...iconPos, [f.id]: { x, y } })}
          />
        );
      })}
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
                setOpen({ kind: "wallpaper" });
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
                setOpen({ kind: "instructions" });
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
                setOpen({ kind: "folder", categoryId: "all" });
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
                  setOpen({ kind: "search", query: searchQ.trim() });
                  setSearchOpen(false);
                }
              }}
            />
            <button type="button" className="text-[12px] text-[var(--sys-quiet)]" onClick={() => setSearchOpen(false)}>
              Esc
            </button>
          </div>
          <ul className="aptitude-spot__list" data-lenis-prevent>
            {searchHits.map((q) => (
              <li key={q.id}>
                <button
                  type="button"
                  onClick={() => {
                    setOpen({
                      kind: "folder",
                      categoryId: q.categoryId,
                      companyId: q.companyId,
                    });
                    setSelectedSlug(q.slug);
                    setListFilter("");
                    setSearchOpen(false);
                    setSearchQ("");
                  }}
                >
                  <span className="font-medium">{q.title}</span>
                  <span className="text-[var(--sys-quiet)]">
                    {q.company ? `${q.company} · ` : ""}
                    {aptitudeCategoryById(q.categoryId)?.name} · {q.difficulty}
                    {q.tags[0] ? ` · ${q.tags[0]}` : ""}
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
                /* Phone / coarse: no drag — window fills the bezel and dragging clips content. */
                if (
                  window.matchMedia("(pointer: coarse)").matches ||
                  window.innerWidth <= 639
                ) {
                  return;
                }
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
                    setSelectedSlug(null);
                    setSelectedQuestion(null);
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
              <TryOneBody question={tryQuestion} />
            ) : open.kind === "wallpaper" ? (
              <WallpaperBody active={wallpaper} onPick={applyWallpaper} isDark={isDark} />
            ) : (
              <div className="aptitude-sys-body aptitude-desk-body">
                <aside className="aptitude-sys-sidebar" aria-label="Folders">
                  <p className="aptitude-sys-side-label">Topics</p>
                  {topicFolders.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      className={cn(
                        "aptitude-sys-folder",
                        folderId === f.categoryId && !companyId && "aptitude-sys-folder--active",
                      )}
                      onClick={() => {
                        setDeskSel(f.id);
                        setOpen({ kind: "folder", categoryId: f.categoryId ?? "all" });
                        setSelectedSlug(null);
                        setSelectedQuestion(null);
                        setListFilter("");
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
                  <p className="aptitude-sys-side-label mt-3">Companies</p>
                  {companyFolders.map((f) => {
                    const pack = f.companyId ? aptitudeCompanyPackById(f.companyId) : undefined;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        className={cn(
                          "aptitude-sys-folder",
                          companyId === f.companyId && "aptitude-sys-folder--active",
                        )}
                        onClick={() => {
                          setDeskSel(f.id);
                          setOpen({
                            kind: "folder",
                            categoryId: "company-apt",
                            companyId: f.companyId,
                          });
                          setSelectedSlug(null);
                          setSelectedQuestion(null);
                          setListFilter("");
                        }}
                      >
                        <IconListFolder
                          tint={pack?.tint ?? "#fd882f"}
                          brand={f.companyId}
                        />
                        <span className="min-w-0 flex-1 truncate text-left">{f.label}</span>
                        {f.count != null ? (
                          <span className="font-loop-mono text-[10px] opacity-60">{f.count}</span>
                        ) : null}
                      </button>
                    );
                  })}
                </aside>

                <div className="aptitude-sys-list">
                  <div className="aptitude-finder-toolbar">
                    <span className="aptitude-finder-toolbar__path">
                      {folderId === "all" && !companyId ? (
                        <IconListDisk />
                      ) : (
                        <IconListFolder
                          tint={
                            activeCompany?.tint ??
                            FOLDER_ICON_TINT[folderId]?.tint ??
                            "#5ac8fa"
                          }
                          brand={companyId}
                        />
                      )}
                      <span>{windowTitle}</span>
                    </span>
                    <label className="aptitude-finder-filter">
                      <Search className="h-3.5 w-3.5 shrink-0 opacity-50" aria-hidden />
                      <input
                        value={listFilter}
                        onChange={(e) => setListFilter(e.target.value)}
                        placeholder="Filter this folder…"
                        className="aptitude-finder-filter__input"
                      />
                    </label>
                    <span className="aptitude-finder-toolbar__meta">
                      {listTotal} item{listTotal === 1 ? "" : "s"}
                    </span>
                  </div>
                  <div className="aptitude-sys-cols">
                    <span>#</span>
                    <span>Name</span>
                    <span>Kind</span>
                    <span>Difficulty</span>
                    <span className="text-right">Tags</span>
                  </div>
                  <ul className="aptitude-sys-rows" data-lenis-prevent>
                    {visible.length === 0 ? (
                      <li className="px-4 py-16 text-center text-[14px] text-[var(--sys-quiet)]">
                        {listBusy
                          ? "Opening this folder…"
                          : listFilter.trim()
                            ? "No matches for this filter."
                            : companyId || folderId === "company-apt"
                              ? "No company questions in this filter yet."
                              : "No items in this view."}
                      </li>
                    ) : (
                      visible.map((q) => (
                        <QuestionRow
                          key={q.id}
                          question={q}
                          active={selected?.slug === q.slug}
                          solved={solvedSlugs.has(q.slug)}
                          onSelect={() => setSelectedSlug(q.slug)}
                        />
                      ))
                    )}
                    {visible.length > 0 && visible.length < listTotal ? (
                      <li className="px-4 py-3 text-center">
                        <button
                          type="button"
                          className="text-[12px] text-[var(--sys-quiet)]"
                          disabled={listBusy}
                          onClick={() => {
                            setListBusy(true);
                            const folder =
                              open?.kind === "search"
                                ? "search"
                                : companyId
                                  ? "all"
                                  : folderId === "company-apt"
                                    ? "company-apt"
                                    : folderId;
                            void fetchAptitudeList({
                              folder,
                              company: companyId,
                              q: open?.kind === "search" ? open.query : debouncedFilter || undefined,
                              offset: visible.length,
                              limit: APTITUDE_LIST_PAGE,
                            })
                              .then((page) => {
                                setListItems((prev) => [...prev, ...page.items]);
                                setListTotal(page.total);
                              })
                              .finally(() => setListBusy(false));
                          }}
                        >
                          {listBusy ? "Loading…" : `Load more · ${visible.length} of ${listTotal}`}
                        </button>
                      </li>
                    ) : null}
                  </ul>
                  <div className="aptitude-sys-status">
                    <span className="aptitude-sys-status__pill">
                      {listTotal} item{listTotal === 1 ? "" : "s"}
                    </span>
                    <span className="text-[11px] text-[var(--sys-quiet)]">
                      Select a question — solve on the right
                    </span>
                  </div>
                </div>

                <aside className="aptitude-desk-inspector" aria-label="Question panel">
                  {selected ? (
                    <QuestionPane key={selected.id} question={selected} />
                  ) : (
                    <div className="aptitude-pane-empty">
                      <p className="aptitude-sys-preview-kicker">Question</p>
                      <p className="aptitude-pane-empty__title">Tap a row above</p>
                      <p className="aptitude-pane-empty__blurb">
                        Pick a row on the left to read the stem and answer here.
                      </p>
                    </div>
                  )}
                </aside>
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
      const iconW = d.width <= 420 ? 72 : 100;
      const iconH = d.width <= 420 ? 88 : 100;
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
      <div className="aptitude-instr__scroll" data-lenis-prevent>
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
      <div className="aptitude-instr__scroll" data-lenis-prevent>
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

function TryOneBody({ question }: { question: AptitudeQuestion | null }) {
  const q = question;
  if (!q) {
    return (
      <div className="aptitude-instr">
        <div className="aptitude-instr__scroll" data-lenis-prevent>
          <p className="aptitude-instr__note">Opening a sample question…</p>
        </div>
      </div>
    );
  }
  return (
    <div className="aptitude-instr">
      <div className="aptitude-instr__scroll" data-lenis-prevent>
        <QuestionPane question={q} large />
      </div>
      <div className="aptitude-sys-status">
        <span className="aptitude-sys-status__pill">MCQ · sample</span>
        <span>Answer in this window</span>
      </div>
    </div>
  );
}

function QuestionPane({
  question,
  large,
}: {
  question: AptitudeQuestion;
  large?: boolean;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const [input, setInput] = useState("");
  const [revealed, setRevealed] = useState(false);
  const stem = aptitudeStem(question);
  const cat = aptitudeCategoryById(question.categoryId);
  const isMcq = question.kind === "mcq" && (question.options?.length ?? 0) > 0;
  const showGrade = revealed || picked != null;

  return (
    <div className={cn("aptitude-pane", large && "aptitude-pane--large")}>
      <div className="aptitude-pane__scroll" data-lenis-prevent>
        <p className="aptitude-sys-preview-kicker">
          {question.company
            ? `${question.company}${question.section ? ` · ${question.section}` : ""}`
            : cat?.name ?? question.categoryId}
          {question.marks != null
            ? ` · ${question.marks} mark${question.marks === 1 ? "" : "s"}`
            : ""}
        </p>
        <h3 className={cn("aptitude-sys-preview-title", !large && "text-[15px]")}>
          {question.title}
        </h3>
        <div className="aptitude-pane__tags">
          <span className="aptitude-pane__tag aptitude-pane__tag--diff">{question.difficulty}</span>
          <span className="aptitude-pane__tag">{question.kind.toUpperCase()}</span>
          {question.tags.map((tag) => (
            <span key={tag} className="aptitude-pane__tag">
              {tag}
            </span>
          ))}
        </div>
        <p className="aptitude-sys-preview-blurb whitespace-pre-wrap">{stem}</p>

        {isMcq ? (
          <div className="aptitude-sys-options">
            {question.options!.map((opt, i) => {
              const correct = showGrade && question.answerIndex === i;
              const wrong = showGrade && picked === i && question.answerIndex !== i;
              const active = picked === i;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    setPicked(i);
                    setRevealed(true);
                  }}
                  className={cn(
                    "aptitude-sys-option",
                    active && !showGrade && "aptitude-sys-option--active",
                    correct && "aptitude-sys-option--correct",
                    wrong && "aptitude-sys-option--wrong",
                  )}
                >
                  <span className="aptitude-sys-option-key">{MCQ_KEYS[i] ?? i + 1}</span>
                  <span className="min-w-0 flex-1 text-[13px] leading-snug text-[var(--sys-ink)]">
                    {opt}
                  </span>
                  {correct ? <Check className="h-4 w-4 shrink-0 text-emerald-600" /> : null}
                  {wrong ? <X className="h-4 w-4 shrink-0 text-orange-600" /> : null}
                </button>
              );
            })}
          </div>
        ) : (
          <label className="aptitude-pane__input">
            <span>Your answer</span>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your answer"
            />
            <button
              type="button"
              className="aptitude-pane__check"
              onClick={() => setRevealed(true)}
              disabled={!input.trim()}
            >
              Check
            </button>
          </label>
        )}

        {revealed && question.explanation ? (
          <div className="aptitude-pane__explain">
            <p className="aptitude-sys-preview-kicker">Explanation</p>
            <p>{question.explanation}</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function QuestionRow({
  question,
  active,
  solved = false,
  onSelect,
}: {
  question: AptitudeListItem;
  active?: boolean;
  solved?: boolean;
  onSelect: () => void;
}) {
  const n = String(question.number).padStart(2, "0");
  const cat = aptitudeCategoryById(question.categoryId);
  const kindLabel = question.kind === "input" ? "Input" : "MCQ";
  const fileKind = question.kind === "input" ? "input" : "mcq";
  const tags = question.tags.slice(0, 2);

  return (
    <li className={cn("aptitude-sys-row", active && "aptitude-sys-row--active")}>
      <button type="button" className="aptitude-sys-row__main" onClick={onSelect}>
        <span className="aptitude-sys-row__num">{n}</span>
        <span className="aptitude-sys-row__name min-w-0">
          <span className="aptitude-sys-row__title">
            <IconListFile kind={fileKind} />
            <span className="truncate">{question.title}</span>
            {solved ? (
              <span className="ml-1.5 shrink-0 rounded-full bg-cobalt-50 px-1.5 py-0.5 font-loop text-[10px] font-medium text-cobalt-600">
                Solved
              </span>
            ) : null}
          </span>
          <span className="aptitude-sys-row__meta">
            {question.company ? `${question.company} · ` : null}
            {cat?.name ?? question.categoryId}
            {question.marks != null
              ? ` · ${question.marks} mark${question.marks === 1 ? "" : "s"}`
              : ""}
          </span>
        </span>
        <span className="aptitude-sys-row__kind">{kindLabel}</span>
        <span className={cn("aptitude-sys-row__diff", DIFF[question.difficulty])}>
          {question.difficulty}
        </span>
        <span className="aptitude-sys-row__status">
          <span className="aptitude-sys-row__taglist">
            {tags.map((t) => (
              <span key={t} className="aptitude-sys-row__tag">
                {t}
              </span>
            ))}
          </span>
        </span>
      </button>
    </li>
  );
}
