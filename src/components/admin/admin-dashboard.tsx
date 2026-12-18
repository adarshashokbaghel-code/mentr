"use client";

import {
  AdminBarList,
  AdminSection,
  AdminStatCard,
  AdminTrendChart,
} from "@/components/admin/admin-ui";
import { formatCount } from "@/lib/format-count";
import { AdminCoupons } from "@/components/admin/admin-coupons";
import { AdminEngagementTables } from "@/components/admin/admin-engagement-tables";
import { AdminInteractions } from "@/components/admin/admin-interactions";
import { AdminLearnPython } from "@/components/admin/admin-learn-python";
import { AdminLoop } from "@/components/admin/admin-loop";
import { AdminPythonCompiler } from "@/components/admin/admin-python-compiler";
import { AdminMarketing } from "@/components/admin/admin-marketing";
import { AdminMessenger } from "@/components/admin/admin-messenger";
import { AdminDemoRequestsTable } from "@/components/admin/admin-demo-requests-table";
import { AdminRequirementsTable } from "@/components/admin/admin-requirements-table";
import { AdminFeaturedTutors } from "@/components/admin/admin-featured-tutors";
import { AdminPremiumMentors } from "@/components/admin/admin-premium-mentors";
import { AdminPremiumCheckoutLeads } from "@/components/admin/admin-premium-checkout-leads";
import { AdminPremiumReveals } from "@/components/admin/admin-premium-reveals";
import { AdminUsersTable } from "@/components/admin/admin-users-table";
import { fetchAdminStats, type AdminStats } from "@/lib/admin-api";
import { cn } from "@/lib/utils";
import {
  Activity,
  BookOpen,
  CalendarDays,
  ChevronDown,
  Crown,
  Eye,
  GraduationCap,
  Heart,
  LayoutDashboard,
  Mail,
  Megaphone,
  RefreshCw,
  MessageSquareText,
  Star,
  Target,
  Ticket,
  Terminal,
  Users,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";

const NAV = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "users", label: "Users", icon: Users },
  { id: "featured", label: "Featured", icon: Star },
  { id: "premium", label: "Premium", icon: Crown },
  { id: "premium-reveals", label: "Reveals", icon: Eye },
  { id: "coupons", label: "Coupons", icon: Ticket },
  { id: "requirements", label: "Board", icon: Megaphone },
  { id: "demo-requests", label: "Demos", icon: CalendarDays },
  { id: "messenger", label: "Messenger", icon: Mail },
  { id: "engagement", label: "Engagement", icon: Activity },
  { id: "marketing", label: "Marketing", icon: Target },
  { id: "interactions", label: "Interactions", icon: MessageSquareText },
] as const;

type SectionId =
  | (typeof NAV)[number]["id"]
  | "learn-python"
  | "python-compiler"
  | "loop";

function signupPoints(stats: AdminStats) {
  return (stats.registrations?.timeseries ?? []).map((p) => ({
    key: p.date,
    total: p.total,
    title: `${p.date}: ${formatCount(p.total)} (${formatCount(p.parents)} parents · ${formatCount(p.faculty)} tutors)`,
    segments: [
      { value: p.parents, className: "bg-coral" },
      { value: p.faculty, className: "bg-sage" },
    ],
  }));
}

function windowTotal(stats: AdminStats, endOffset: number, days: number) {
  const series = stats.registrations?.timeseries ?? [];
  const end = series.length - endOffset;
  const start = Math.max(0, end - days);
  return series.slice(start, end).reduce((sum, p) => sum + p.total, 0);
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function AdminDashboard({ adminKey }: { adminKey: string }) {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [section, setSection] = useState<SectionId>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [learnOpen, setLearnOpen] = useState(true);
  const [compilerOpen, setCompilerOpen] = useState(true);
  const [loopOpen, setLoopOpen] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAdminStats(adminKey);
      setStats(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
      setStats(null);
    } finally {
      setLoading(false);
    }
  }, [adminKey]);

  useEffect(() => {
    void load();
  }, [load]);

  const pick = (id: SectionId) => {
    setSection(id);
    setSidebarOpen(false);
  };

  const learnActive = section === "learn-python";
  const compilerActive = section === "python-compiler";
  const loopActive = section === "loop";
  const headerLabel =
    section === "learn-python"
      ? "Learn Python"
      : section === "python-compiler"
        ? "Python compiler"
        : section === "loop"
          ? "Loop"
          : (NAV.find((item) => item.id === section)?.label ?? "Admin");

  return (
    <div className="flex min-h-screen bg-[#e7efe6]">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-[220px] flex-col border-r border-white/10 bg-ink text-white transition-transform lg:static lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="border-b border-white/10 px-4 py-4">
          <p className="text-xs font-bold uppercase tracking-wider text-white/50">
            Mentr
          </p>
          <p className="text-sm font-bold text-white">Admin</p>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto p-2">
          {NAV.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => pick(id)}
              className={cn(
                "flex min-h-10 w-full items-center gap-2.5 px-3 text-left text-sm font-medium touch-manipulation transition",
                section === id
                  ? "bg-white/10 text-butter"
                  : "text-white/70 hover:bg-white/5 hover:text-white",
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </button>
          ))}

          <div className="pt-2">
            <button
              type="button"
              onClick={() => setLearnOpen((o) => !o)}
              className={cn(
                "flex min-h-10 w-full items-center gap-2.5 px-3 text-left text-sm font-medium touch-manipulation transition",
                learnActive
                  ? "bg-white/10 text-butter"
                  : "text-white/70 hover:bg-white/5 hover:text-white",
              )}
            >
              <BookOpen className="h-4 w-4 shrink-0" />
              <span className="flex-1">Learn</span>
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 shrink-0 opacity-70 transition",
                  learnOpen && "rotate-180",
                )}
              />
            </button>
            {learnOpen ? (
              <div className="ml-4 mt-0.5 space-y-0.5 border-l border-white/10 pl-2">
                <button
                  type="button"
                  onClick={() => pick("learn-python")}
                  className={cn(
                    "flex min-h-9 w-full items-center gap-2 px-2.5 text-left text-[13px] font-medium touch-manipulation transition",
                    section === "learn-python"
                      ? "bg-white/10 text-butter"
                      : "text-white/60 hover:bg-white/5 hover:text-white",
                  )}
                >
                  <span className="flex-1 truncate">Learn Python</span>
                </button>
              </div>
            ) : null}
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => setLoopOpen((o) => !o)}
              className={cn(
                "flex min-h-10 w-full items-center gap-2.5 px-3 text-left text-sm font-medium touch-manipulation transition",
                loopActive
                  ? "bg-white/10 text-butter"
                  : "text-white/70 hover:bg-white/5 hover:text-white",
              )}
            >
              <GraduationCap className="h-4 w-4 shrink-0" />
              <span className="flex-1">Loop</span>
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 shrink-0 opacity-70 transition",
                  loopOpen && "rotate-180",
                )}
              />
            </button>
            {loopOpen ? (
              <div className="ml-4 mt-0.5 space-y-0.5 border-l border-white/10 pl-2">
                <button
                  type="button"
                  onClick={() => pick("loop")}
                  className={cn(
                    "flex min-h-9 w-full items-center gap-2 px-2.5 text-left text-[13px] font-medium touch-manipulation transition",
                    section === "loop"
                      ? "bg-white/10 text-butter"
                      : "text-white/60 hover:bg-white/5 hover:text-white",
                  )}
                >
                  <span className="flex-1 truncate">Users & activity</span>
                </button>
              </div>
            ) : null}
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => setCompilerOpen((o) => !o)}
              className={cn(
                "flex min-h-10 w-full items-center gap-2.5 px-3 text-left text-sm font-medium touch-manipulation transition",
                compilerActive
                  ? "bg-white/10 text-butter"
                  : "text-white/70 hover:bg-white/5 hover:text-white",
              )}
            >
              <Terminal className="h-4 w-4 shrink-0" />
              <span className="flex-1">Compiler</span>
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 shrink-0 opacity-70 transition",
                  compilerOpen && "rotate-180",
                )}
              />
            </button>
            {compilerOpen ? (
              <div className="ml-4 mt-0.5 space-y-0.5 border-l border-white/10 pl-2">
                <button
                  type="button"
                  onClick={() => pick("python-compiler")}
                  className={cn(
                    "flex min-h-9 w-full items-center gap-2 px-2.5 text-left text-[13px] font-medium touch-manipulation transition",
                    section === "python-compiler"
                      ? "bg-white/10 text-butter"
                      : "text-white/60 hover:bg-white/5 hover:text-white",
                  )}
                >
                  <span className="flex-1 truncate">Python compiler</span>
                </button>
              </div>
            ) : null}
          </div>
        </nav>

        <div className="border-t border-white/10 p-3">
          <button
            type="button"
            onClick={() => void load()}
            disabled={loading}
            className="flex min-h-10 w-full items-center justify-center gap-2 border border-white/15 text-xs font-semibold text-white/80 touch-manipulation hover:bg-white/5 disabled:opacity-50"
          >
            <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
            Refresh
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-30 bg-ink/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-ink/15 bg-white px-4 py-3 sm:px-5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center border border-hairline lg:hidden"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <LayoutDashboard className="h-4 w-4" />
            </button>
            <div>
              <p className="text-sm font-bold text-ink">
                {headerLabel}
              </p>
              {stats && (
                <p className="text-[11px] text-muted">
                  Updated {formatTime(stats.generatedAt)}
                </p>
              )}
            </div>
          </div>
        </header>

        <main
          className={cn(
            "flex-1 overflow-y-auto",
            section === "messenger" ? "overflow-hidden p-0" : "p-4 sm:p-5 lg:p-6",
          )}
        >
          {error && section !== "messenger" && !learnActive && !compilerActive && (
            <div className="mb-4 border-2 border-ink bg-butter/50 px-4 py-3 text-sm text-ink">
              {error}
            </div>
          )}

          {loading && !stats && !learnActive && !compilerActive && (
            <p className="text-sm text-muted">Loading analytics…</p>
          )}

          {stats && section === "overview" && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <AdminStatCard
                  label="Users"
                  value={stats.users.total}
                  sub={`${formatCount(stats.users.newLast7Days)} joined this week`}
                  accent="coral"
                  icon={Users}
                  onClick={() => pick("users")}
                  delta={{
                    current: windowTotal(stats, 0, 7),
                    previous: windowTotal(stats, 7, 7),
                  }}
                />
                <AdminStatCard
                  label="Live tutors"
                  value={stats.users.facultyLive}
                  sub={`${formatCount(stats.users.faculty)} registered`}
                  accent="sage"
                  icon={GraduationCap}
                />
                <AdminStatCard
                  label="Premium"
                  value={stats.users.premiumActive ?? 0}
                  sub={`${formatCount(stats.users.premiumEver ?? 0)} have paid`}
                  accent="premium"
                  icon={Crown}
                  onClick={() => pick("premium")}
                />
                <AdminStatCard
                  label="Parents"
                  value={stats.users.parents}
                  sub={`${formatCount(stats.users.parentsComplete)} profiles complete`}
                  icon={Heart}
                />
              </div>

              <div className="grid gap-3 lg:grid-cols-5">
                <div className="border border-ink/15 bg-white p-4 lg:col-span-3">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                    Signups · 30 days
                  </p>
                  <p className="mt-1 text-sm font-bold text-ink">
                    {formatCount(windowTotal(stats, 0, 30))} new accounts
                  </p>
                  <div className="mt-3">
                    <AdminTrendChart
                      height={220}
                      emptyLabel="No signups in the last 30 days"
                      points={signupPoints(stats)}
                      legend={[
                        { label: "Parents", className: "bg-coral" },
                        { label: "Tutors", className: "bg-sage" },
                      ]}
                    />
                  </div>
                </div>
                <div className="border border-ink/15 bg-white p-4 lg:col-span-2">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                    Where they came from
                  </p>
                  <p className="mt-1 text-sm font-bold text-ink">Last 30 days</p>
                  <div className="mt-3">
                    <AdminBarList
                      items={(stats.registrations?.bySource ?? [])
                        .slice(0, 8)
                        .map((s) => ({ label: s.label, value: s.total }))}
                      emptyLabel="No source data yet"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <AdminStatCard
                  label="Active in 30 days"
                  value={stats.users.activeLast30Days}
                  accent="butter"
                  icon={Activity}
                  onClick={() => pick("users")}
                />
                <AdminStatCard
                  label="Open board posts"
                  value={stats.requirements.open}
                  sub={`${formatCount(stats.requirements.total)} posted`}
                  icon={Megaphone}
                  onClick={() => pick("requirements")}
                />
                <AdminStatCard
                  label="Board interests"
                  value={stats.requirements.totalInterests}
                  sub={`${stats.requirements.avgInterestsPerPost} per post`}
                  accent="coral"
                />
                <AdminStatCard
                  label="Profile views"
                  value={stats.engagement.profileViews}
                  sub={`${formatCount(stats.engagement.teachersViewed)} tutors seen`}
                  icon={Eye}
                  onClick={() => pick("engagement")}
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => pick("loop")}
                  className="border border-ink bg-[#1c241f] px-4 py-4 text-left text-white"
                >
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/60">Library</p>
                  <p className="mt-1 text-base font-bold">Loop</p>
                  <p className="mt-1 text-xs text-white/70">Company OA practice, packs, and runs.</p>
                </button>
                <button
                  type="button"
                  onClick={() => pick("python-compiler")}
                  className="border border-[#1f6b45] bg-[#1f6b45] px-4 py-4 text-left text-white"
                >
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/70">Library</p>
                  <p className="mt-1 text-base font-bold">Python compiler</p>
                  <p className="mt-1 text-xs text-white/75">Runs, errors, and shares.</p>
                </button>
                <button
                  type="button"
                  onClick={() => pick("learn-python")}
                  className="border border-[#e6b325] bg-[#e6b325] px-4 py-4 text-left text-ink"
                >
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink/60">Library</p>
                  <p className="mt-1 text-base font-bold">Learn Python</p>
                  <p className="mt-1 text-xs text-ink/70">Lessons, certificates, and progress.</p>
                </button>
              </div>
            </div>
          )}

          {section === "messenger" && <AdminMessenger adminKey={adminKey} />}

          {stats && section === "users" && (
            <AdminSection
              id="users"
              title="Users"
              description="Parents and tutors. Demo accounts are excluded."
            >
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <AdminStatCard label="Total" value={stats.users.total} />
                <AdminStatCard label="Parents" value={stats.users.parents} accent="coral" />
                <AdminStatCard label="Faculty" value={stats.users.faculty} accent="sage" />
                <AdminStatCard label="Email verified" value={stats.users.verified} />
                <AdminStatCard label="Live tutor profiles" value={stats.users.facultyLive} accent="sage" />
                <AdminStatCard label="Complete parent profiles" value={stats.users.parentsComplete} />
                <AdminStatCard label="New (7 days)" value={stats.users.newLast7Days} accent="coral" />
                <AdminStatCard label="Active (30 days)" value={stats.users.activeLast30Days} />
              </div>

              <div className="mt-4 grid gap-4 lg:grid-cols-2">
                <div className="border border-hairline bg-white p-4 lg:col-span-2">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                    Registration trend · last 30 days
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted">
                    Daily signups by role
                  </p>
                  <div className="mt-4">
                    <AdminTrendChart
                      height={200}
                      emptyLabel="No registrations in the last 30 days"
                      points={signupPoints(stats)}
                      legend={[
                        { label: "Parents", className: "bg-coral" },
                        { label: "Tutors", className: "bg-sage" },
                      ]}
                    />
                  </div>
                </div>

                <div className="border border-hairline bg-white p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                    Signups by source · 30 days
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted">
                    From registration links, UTMs, blogs &amp; social
                  </p>
                  <div className="mt-3">
                    <AdminBarList
                      items={(stats.registrations?.bySource ?? [])
                        .slice(0, 12)
                        .map((s) => ({
                          label: s.label,
                          value: s.total,
                        }))}
                      emptyLabel="No registration sources yet"
                    />
                  </div>
                </div>

                <div className="border border-hairline bg-white p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                    Source breakdown
                  </p>
                  <ul className="mt-3 space-y-2">
                    {(stats.registrations?.bySource ?? []).slice(0, 10).map((s) => (
                      <li
                        key={s.key}
                        className="border border-hairline bg-cream/50 px-3 py-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-xs font-medium text-ink">
                            {s.label}
                          </span>
                          <span className="shrink-0 text-[11px] tabular-nums text-muted">
                            {s.total}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-muted">
                          {s.parents} parents · {s.faculty} tutors
                          {s.slug ? ` · ${s.slug}` : ""}
                        </p>
                      </li>
                    ))}
                    {(stats.registrations?.bySource?.length ?? 0) === 0 && (
                      <p className="text-xs text-muted">
                        No attributed registration links yet
                      </p>
                    )}
                  </ul>
                </div>
              </div>

              <AdminUsersTable adminKey={adminKey} />
            </AdminSection>
          )}

          {section === "featured" && (
            <AdminFeaturedTutors adminKey={adminKey} />
          )}

          {section === "premium" && (
            <>
              <AdminPremiumCheckoutLeads adminKey={adminKey} />
              <AdminPremiumMentors adminKey={adminKey} />
            </>
          )}

          {section === "premium-reveals" && (
            <AdminPremiumReveals adminKey={adminKey} />
          )}

          {section === "coupons" && <AdminCoupons adminKey={adminKey} />}

          {stats && section === "requirements" && (
            <AdminSection
              id="requirements"
              title="Board"
              description="Parent requirement posts and the interests they drew."
            >
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
                <AdminStatCard label="Total posted" value={stats.requirements.total} />
                <AdminStatCard label="Open" value={stats.requirements.open} accent="sage" />
                <AdminStatCard label="Closed" value={stats.requirements.closed} />
                <AdminStatCard label="Expired" value={stats.requirements.expired} />
                <AdminStatCard label="Total interests" value={stats.requirements.totalInterests} accent="coral" />
                <AdminStatCard label="Avg interests / post" value={stats.requirements.avgInterestsPerPost} />
              </div>
              <div className="mt-4 border border-hairline bg-white p-4">
                <p className="text-xs font-bold text-ink">Top subjects on board</p>
                <div className="mt-3">
                  <AdminBarList
                    items={stats.requirements.topSubjects.map((s) => ({
                      label: s.subject,
                      value: s.count,
                    }))}
                  />
                </div>
              </div>
              <AdminRequirementsTable adminKey={adminKey} />
            </AdminSection>
          )}

          {section === "demo-requests" && (
            <AdminSection
              id="demo-requests"
              title="Demos"
              description="Demos parents booked. The parent's phone is shared when the form is sent."
            >
              <AdminDemoRequestsTable adminKey={adminKey} />
            </AdminSection>
          )}

          {section === "marketing" && <AdminMarketing adminKey={adminKey} />}

          {section === "interactions" && (
            <AdminInteractions adminKey={adminKey} />
          )}

          {stats && section === "engagement" && (
            <AdminSection
              id="engagement"
              title="Engagement"
              description="Profile views, tutors opened, and sign-in codes in the last day."
            >
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
                <AdminStatCard label="Profile views (total)" value={stats.engagement.profileViews} accent="coral" />
                <AdminStatCard label="Teachers viewed" value={stats.engagement.teachersViewed} />
                <AdminStatCard label="OTP sessions (24h)" value={stats.engagement.otpSessions24h} accent="butter" />
              </div>
              <AdminEngagementTables adminKey={adminKey} />
            </AdminSection>
          )}

          {section === "learn-python" ? <AdminLearnPython adminKey={adminKey} /> : null}
          {section === "loop" ? <AdminLoop adminKey={adminKey} /> : null}
          {section === "python-compiler" ? <AdminPythonCompiler adminKey={adminKey} /> : null}
        </main>
      </div>
    </div>
  );
}
