"use client";

import { useAuth } from "@/components/auth/auth-provider";
import { PythonBadge } from "@/components/learn-python/python-badge";
import { PyToasts, Stars, XpChip } from "@/components/learn-python/lms/py-game-ui";
import { PyProgressGuide } from "@/components/learn-python/lms/py-progress-guide";
import { PyTrackPathNav } from "@/components/learn-python/lms/py-track-path-nav";
import { usePyLms } from "@/components/learn-python/lms/py-lms-provider";
import { LEARN_PYTHON_PATH } from "@/lib/learn-python";
import {
  PY_COMPILER_PATH,
  PY_FINAL_PATH,
  PY_INT_LESSON_INDEX,
  PY_LESSON_INDEX,
  PY_LMS_BASE,
  PY_LMS_INTERMEDIATE,
  PY_LMS_PATH_TEST,
  PY_PRACTICE_PATH,
  PY_PROFILE_PATH,
  isIntermediateLmsPath,
  isPlacementLmsPath,
  isPyEntryOpen,
  pyLessonHref,
  pyTrackTheme,
  type PyLessonEntry,
  type PyTrackTheme,
} from "@/lib/python-lms";
import { PY_STAGES, resumeStage, stageDone } from "@/lib/python-lms/progress";
import { completedProjects } from "@/lib/python-lms/project-progress";
import { PY_PROJECTS, getPyProject } from "@/lib/python-lms/projects";
import { cn } from "@/lib/utils";
import { ArrowUpRight, Check, LayoutGrid, List, ListChecks, Lock, Menu, Terminal, Trophy, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, type ReactNode } from "react";

export function PyLmsShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "";
  const [drawerOpen, setDrawerOpen] = useState(false);
  const placementView = isPlacementLmsPath(pathname);
  const intermediateView = isIntermediateLmsPath(pathname);
  const trackTheme = pyTrackTheme(intermediateView ? "intermediate" : "beginner");
  const navLessons = intermediateView ? PY_INT_LESSON_INDEX : PY_LESSON_INDEX;
  const activeLesson = navLessons.find((l) => !l.final && pathname === pyLessonHref(l.slug));
  const onFinal = pathname === PY_FINAL_PATH || pathname.startsWith(`${PY_FINAL_PATH}/`);
  const activeProject = pathname.startsWith(`${PY_FINAL_PATH}/`) ? getPyProject(pathname.slice(PY_FINAL_PATH.length + 1)) : null;

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawerOpen(false);
    document.addEventListener("keydown", onKey);
    const active = document.getElementById("py-nav-active");
    active?.scrollIntoView({ block: "nearest" });
    return () => document.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  return (
    <div
      className="flex h-dvh max-h-dvh flex-col overflow-hidden text-ink lg:flex-row"
      style={{ backgroundColor: trackTheme.shellBg }}
    >
      <aside className="hidden h-full w-[288px] shrink-0 flex-col border-r border-hairline bg-white lg:flex">
        <Sidebar id="desk" theme={trackTheme} onNavigate={() => undefined} />
      </aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden" role="dialog" aria-modal="true" aria-label="Course menu">
          <button
            type="button"
            className="absolute inset-0 bg-ink/45"
            aria-label="Close menu"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="py-slide-prev absolute inset-y-0 left-0 flex w-full max-w-[420px] flex-col bg-white shadow-xl sm:max-w-[360px]">
            <Sidebar id="drawer" theme={trackTheme} dense onNavigate={() => setDrawerOpen(false)} onClose={() => setDrawerOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-3 border-b border-hairline bg-white px-3 sm:px-5 lg:px-8">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex h-9 shrink-0 items-center gap-1 border border-hairline px-2 text-[11px] font-bold text-ink lg:hidden"
            aria-label="Open course menu"
          >
            <Menu className="h-4 w-4" />
            Menu
          </button>
          <nav aria-label="Breadcrumb" className="min-w-0 flex-1 truncate font-mono text-[12px] text-muted">
            <Link href={intermediateView ? PY_LMS_INTERMEDIATE : PY_LMS_BASE} className="hover:text-ink">
              {intermediateView ? "Python Intermediate" : "Python Beginner"}
            </Link>
            {pathname === PY_LMS_INTERMEDIATE && (
              <>
                <span className="mx-1.5 text-hairline">/</span>
                <span className="text-ink">Home</span>
              </>
            )}
            {placementView && (
              <>
                <span className="mx-1.5 text-hairline">/</span>
                <span className="text-ink">Test to Intermediate</span>
              </>
            )}
            {activeLesson && (
              <>
                <span className="mx-1.5 text-hairline">/</span>
                <span className="text-ink">Lesson {activeLesson.number}</span>
              </>
            )}
            {pathname === PY_PRACTICE_PATH && (
              <>
                <span className="mx-1.5 text-hairline">/</span>
                <span className="text-ink">Practice</span>
              </>
            )}
            {pathname === PY_COMPILER_PATH && (
              <>
                <span className="mx-1.5 text-hairline">/</span>
                <span className="text-ink">Compiler</span>
              </>
            )}
            {onFinal && (
              <>
                <span className="mx-1.5 text-hairline">/</span>
                {activeProject ? (
                  <>
                    <Link href={PY_FINAL_PATH} className="hover:text-ink">
                      Final Challenge
                    </Link>
                    <span className="mx-1.5 text-hairline">/</span>
                    <span className="text-ink">{activeProject.title}</span>
                  </>
                ) : (
                  <span className="text-ink">Final Challenge</span>
                )}
              </>
            )}
            {pathname === PY_PROFILE_PATH && (
              <>
                <span className="mx-1.5 text-hairline">/</span>
                <span className="text-ink">Profile</span>
              </>
            )}
          </nav>
          <CompilerHeaderButton theme={trackTheme} />
          <XpChip />
          <Link
            href={LEARN_PYTHON_PATH}
            className="hidden items-center gap-1 text-[13px] font-semibold text-muted transition hover:text-ink xl:inline-flex"
          >
            Course page <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </header>

        <main
          id="py-lms-main"
          className={cn(
            "relative min-h-0 flex-1 overflow-x-hidden overscroll-contain",
            pathname === PY_COMPILER_PATH ? "overflow-hidden" : "overflow-y-auto",
          )}
        >
          {children}
        </main>
        <MobileNav pathname={pathname} lessonsOpen={drawerOpen} onOpenLessons={() => setDrawerOpen(true)} />
      </div>
      <PyToasts />
      <PyProgressGuide />
    </div>
  );
}

function MobileNav({
  pathname,
  lessonsOpen,
  onOpenLessons,
}: {
  pathname: string;
  lessonsOpen: boolean;
  onOpenLessons: () => void;
}) {
  const onLesson =
    PY_LESSON_INDEX.some((l) => !l.final && pathname === pyLessonHref(l.slug)) ||
    PY_INT_LESSON_INDEX.some((l) => pathname === pyLessonHref(l.slug)) ||
    pathname === PY_LMS_INTERMEDIATE ||
    pathname === PY_LMS_PATH_TEST;
  const onFinal = pathname === PY_FINAL_PATH || pathname.startsWith(`${PY_FINAL_PATH}/`);
  const practiceHref = isIntermediateLmsPath(pathname) ? `${PY_PRACTICE_PATH}?track=intermediate` : PY_PRACTICE_PATH;
  const item = "flex min-h-11 min-w-0 touch-manipulation flex-col items-center justify-center gap-0.5 px-0.5 py-1.5 text-[10px] font-semibold leading-none";
  return (
    <nav
      aria-label="Course"
      className="grid shrink-0 grid-cols-5 border-t border-hairline bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <Link href={PY_LMS_BASE} className={cn(item, pathname === PY_LMS_BASE ? "text-ink" : "text-muted")}>
        <LayoutGrid className="h-4 w-4" />
        Home
      </Link>
      <button type="button" onClick={onOpenLessons} className={cn(item, lessonsOpen || onLesson || onFinal ? "text-ink" : "text-muted")}>
        <List className="h-4 w-4" />
        Lessons
      </button>
      <Link href={practiceHref} className={cn(item, pathname === PY_PRACTICE_PATH ? "text-ink" : "text-muted")}>
        <ListChecks className="h-4 w-4" />
        Practice
      </Link>
      <a href={PY_COMPILER_PATH} className={cn(item, pathname === PY_COMPILER_PATH ? "text-ink" : "text-muted")}>
        <Terminal className="h-4 w-4" />
        Compiler
      </a>
      <Link href={PY_PROFILE_PATH} className={cn(item, pathname === PY_PROFILE_PATH ? "text-ink" : "text-muted")}>
        <Trophy className="h-4 w-4" />
        Profile
      </Link>
    </nav>
  );
}

function Sidebar({
  id,
  theme,
  onNavigate,
  dense = false,
  onClose,
}: {
  id: string;
  theme: PyTrackTheme;
  onNavigate: () => void;
  dense?: boolean;
  onClose?: () => void;
}) {
  const pathname = usePathname() ?? "";
  const { user } = useAuth();
  const { progress, isLessonUnlocked, projects, canAccessIntermediate } = usePyLms();
  const intermediateView = theme.course === "intermediate";
  const lessonIndex: PyLessonEntry[] = intermediateView ? PY_INT_LESSON_INDEX : PY_LESSON_INDEX;
  const projectsDone = completedProjects(projects).length;
  const entryDone = (l: PyLessonEntry) => (l.final ? projectsDone > 0 : Boolean(progress[l.slug]?.completedAt));
  const done = lessonIndex.filter(entryDone).length;
  const name =
    (user?.role === "parent" ? user.parentProfile?.name : user?.profile?.name)?.trim() || user?.email || "";

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className={cn("flex shrink-0 items-center gap-2 border-b border-hairline", dense ? "px-3 py-2.5" : "px-5 py-4")}>
        <Link href={LEARN_PYTHON_PATH} onClick={onNavigate} className="flex min-w-0 flex-1 items-center gap-2.5">
          <PythonBadge
            tier={intermediateView ? "intermediate" : "beginner"}
            idSuffix={`sidebar-${id}`}
            still
            className={dense ? "w-8 shrink-0" : "w-10 shrink-0"}
          />
          <span className="min-w-0">
            <span className={cn("block font-extrabold leading-tight", dense ? "text-[13px]" : "text-[15px]")}>Learn Python</span>
            <span className="block font-mono text-[10.5px] text-muted">
              {intermediateView ? "Intermediate · job prep" : "Beginner · free"}
            </span>
          </span>
        </Link>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center text-muted hover:text-ink"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className={cn("shrink-0 border-b border-hairline", dense ? "px-3 py-2.5" : "px-5 py-4")}>
        <div className="flex items-baseline justify-between">
          <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted">Progress</span>
          <span className="font-mono text-[12px] font-semibold">
            {done} / {lessonIndex.length}
          </span>
        </div>
        <div
          className="mt-2 grid gap-[3px]"
          style={{ gridTemplateColumns: `repeat(${lessonIndex.length}, minmax(0, 1fr))` }}
          aria-hidden
        >
          {lessonIndex.map((l) => (
            <span
              key={l.slug}
              className={cn("h-1.5", !entryDone(l) && "bg-[#ece8e0]")}
              style={entryDone(l) ? { backgroundColor: theme.accent } : undefined}
            />
          ))}
        </div>
      </div>

      <nav className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain", dense ? "px-2 py-2" : "px-3 py-3")} aria-label="Lessons">
        <PyTrackPathNav dense={dense} onNavigate={onNavigate} placementPassed={canAccessIntermediate} />

        <p className="px-2.5 pb-1.5 pt-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted">
          {intermediateView ? "Intermediate lessons" : "Beginner lessons"}
        </p>
        <ol className="space-y-0.5">
          {lessonIndex.map((l) => {
            const href = pyLessonHref(l.slug);
            const active = l.final ? pathname === href || pathname.startsWith(`${href}/`) : pathname === href;
            const lessonDone = entryDone(l);
            const open = isPyEntryOpen(l, isLessonUnlocked);
            const rowInner = (
              <>
                <span
                  className={cn(
                    "flex shrink-0 items-center justify-center border font-mono font-semibold",
                    dense ? "h-6 w-6 text-[10.5px]" : "h-7 w-7 text-[11.5px]",
                    lessonDone
                      ? "text-white"
                      : active
                        ? "border-ink bg-ink text-white"
                        : open
                          ? "border-ink/25 text-ink"
                          : "border-hairline text-muted/70",
                  )}
                  style={
                    lessonDone
                      ? { borderColor: theme.accent, backgroundColor: theme.accent }
                      : undefined
                  }
                >
                  {lessonDone ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : String(l.number).padStart(2, "0")}
                </span>
                <span className="min-w-0 flex-1">
                  <span className={cn("block truncate font-semibold", dense ? "text-[12.5px]" : "text-[13.5px]", !open && "text-muted/80")}>
                    {l.title}
                  </span>
                  {!open && (
                    <span className="block font-mono text-[10.5px] text-muted/70">
                      {l.available ? `Finish Lesson ${l.number - 1} study` : "Coming soon"}
                    </span>
                  )}
                  {l.final ? (
                    <span className="block font-mono text-[10.5px] text-muted">
                      {projectsDone}/{PY_PROJECTS.length} projects · all open
                    </span>
                  ) : (
                    lessonDone && <Stars count={progress[l.slug]?.stars ?? 1} size={11} className="mt-0.5 text-ink" />
                  )}
                </span>
                {!open && <Lock className="h-3.5 w-3.5 shrink-0 text-muted/50" />}
              </>
            );

            return (
              <li key={l.slug}>
                {open ? (
                  <Link
                    href={href}
                    onClick={onNavigate}
                    id={active ? "py-nav-active" : undefined}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-2.5 border-l-2 px-2 py-1.5 transition",
                      active ? "text-ink" : "border-transparent hover:bg-[#faf8f4]",
                    )}
                    style={
                      active
                        ? { borderColor: theme.accent, backgroundColor: theme.accentWash }
                        : undefined
                    }
                  >
                    {rowInner}
                  </Link>
                ) : (
                  <div className="flex cursor-not-allowed items-center gap-2.5 border-l-2 border-transparent px-2 py-1.5">
                    {rowInner}
                  </div>
                )}
                {active && !l.final && (
                  <Suspense fallback={null}>
                    <StageLinks slug={l.slug} theme={theme} onNavigate={onNavigate} />
                  </Suspense>
                )}
              </li>
            );
          })}
        </ol>

        <Link
          href={intermediateView ? `${PY_PRACTICE_PATH}?track=intermediate` : PY_PRACTICE_PATH}
          onClick={onNavigate}
          aria-current={pathname === PY_PRACTICE_PATH ? "page" : undefined}
          className={cn(
            "mt-1.5 flex items-center gap-2 px-2 py-1.5 font-semibold transition",
            dense ? "text-[12.5px]" : "text-[13.5px]",
            pathname === PY_PRACTICE_PATH ? "bg-[#f3f0e9] text-ink" : "text-muted hover:text-ink",
          )}
        >
          <ListChecks className="h-3.5 w-3.5" /> Practice
        </Link>
        <a
          href={PY_COMPILER_PATH}
          onClick={onNavigate}
          aria-current={pathname === PY_COMPILER_PATH ? "page" : undefined}
          className={cn(
            "flex items-center gap-2 px-2 py-1.5 font-semibold transition",
            dense ? "text-[12.5px]" : "text-[13.5px]",
            pathname === PY_COMPILER_PATH ? "bg-[#f3f0e9] text-ink" : "text-muted hover:text-ink",
          )}
        >
          <Terminal className="h-3.5 w-3.5" /> Python compiler
        </a>
        <Link
          href={PY_PROFILE_PATH}
          onClick={onNavigate}
          aria-current={pathname === PY_PROFILE_PATH ? "page" : undefined}
          className={cn(
            "flex items-center gap-2 px-2 py-1.5 font-semibold transition",
            dense ? "text-[12.5px]" : "text-[13.5px]",
            pathname === PY_PROFILE_PATH ? "bg-[#f3f0e9] text-ink" : "text-muted hover:text-ink",
          )}
        >
          <Trophy className="h-3.5 w-3.5" /> Profile & certificate
        </Link>
      </nav>

      {name && (
        <div className={cn("shrink-0 border-t border-hairline", dense ? "px-3 py-2" : "px-5 py-3.5")}>
          <p className={cn("truncate font-semibold", dense ? "text-[12px]" : "text-[13px]")}>{name}</p>
          <p className="font-mono text-[10.5px] text-muted">{user?.role === "faculty" ? "Tutor" : "Parent"} account</p>
        </div>
      )}
    </div>
  );
}

function CompilerHeaderButton({ theme }: { theme: PyTrackTheme }) {
  const pathname = usePathname() ?? "";
  const active = pathname === PY_COMPILER_PATH;
  const onTrack = isIntermediateLmsPath(pathname);
  return (
    <a
      href={PY_COMPILER_PATH}
      aria-current={active ? "page" : undefined}
      aria-label="Python compiler"
      title="Python compiler"
      className={cn(
        "flex h-8 items-center gap-1.5 border px-2 text-[12.5px] font-bold transition",
        active ? "text-white" : "border-hairline bg-white text-ink hover:border-ink",
      )}
      style={
        active
          ? { borderColor: theme.heroBorder, backgroundColor: onTrack ? theme.heroBg : "#0f1612" }
          : undefined
      }
    >
      <Terminal className="h-3.5 w-3.5" />
      <span className="hidden 2xl:inline">Compiler</span>
    </a>
  );
}

function StageLinks({ slug, theme, onNavigate }: { slug: string; theme: PyTrackTheme; onNavigate: () => void }) {
  const params = useSearchParams();
  const { progress } = usePyLms();
  const p = progress[slug];
  const current = params?.get("stage") ?? resumeStage(p);

  return (
    <ol className="mb-1 ml-[22px] border-l border-hairline py-1 pl-4">
      {PY_STAGES.map((s) => {
        const isDone = stageDone(p, s.id);
        const isCurrent = current === s.id;
        const cls = cn("flex items-center gap-2 py-1.5 text-[12.5px] transition", isCurrent ? "font-bold text-ink" : "text-muted hover:text-ink");
        const dot = (
          <span
            className={cn(
              "h-2 w-2 shrink-0",
              !isDone && !isCurrent && "border border-muted/40",
            )}
            style={
              isDone
                ? { backgroundColor: theme.accent }
                : isCurrent
                  ? { backgroundColor: theme.accent }
                  : undefined
            }
          />
        );
        return (
          <li key={s.id}>
            <Link href={`${pyLessonHref(slug)}?stage=${s.id}`} onClick={onNavigate} className={cls} scroll={false}>
              {dot}
              {s.label}
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
