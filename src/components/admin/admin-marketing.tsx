"use client";

import { AdminPassDialog } from "@/components/admin/admin-pass-dialog";
import {
  AdminBarList,
  AdminSection,
  AdminStatCard,
  AdminTrendChart,
} from "@/components/admin/admin-ui";
import {
  createAdminMarketingLink,
  deleteAdminMarketingLink,
  fetchAdminMarketing,
  type MarketingOverview,
  type MarketingPageRow,
  type MarketingSignup,
  type MarketingTrackedLink,
} from "@/lib/admin-api";
import { BLOG_POSTS, getPillar } from "@/lib/blog-posts";
import {
  blogFacultySignupUrl,
  blogParentSignupUrl,
  blogShareUrl,
  SOCIAL_CHANNELS,
  socialLinkBundle,
  type SocialChannelId,
  withBlogUtm,
} from "@/lib/marketing-utm";
import { SITE_URL } from "@/lib/seo";
import { cn } from "@/lib/utils";
import {
  Check,
  ChevronDown,
  Copy,
  Loader2,
  Plus,
  Search,
  Share2,
  Trash2,
  Users,
} from "lucide-react";
import { Fragment, useCallback, useEffect, useMemo, useState } from "react";

type TabId = "blogs" | "socials" | "ads" | "graphs";

const LINK_PATH_OPTIONS = [
  { value: "/", label: "Home" },
  { value: "/parents", label: "Parents landing" },
  { value: "/for-faculty", label: "Faculty landing" },
  { value: "/blog", label: "Blog index" },
  { value: "/search", label: "Search tutors" },
  { value: "/parent/signup", label: "Parent signup" },
  { value: "/faculty/signup", label: "Tutor signup" },
  { value: "/learnpython", label: "Learn Python" },
  { value: "/openpythoncompiler", label: "Python compiler" },
] as const;

function emptyRow(
  slug: string,
  kind: "blog" | "page" | "social" | "ads",
): MarketingPageRow {
  return {
    slug,
    kind,
    views: 0,
    uniqueViews: 0,
    redirects: 0,
    uniqueRedirects: 0,
    signups: 0,
    parentSignups: 0,
    facultySignups: 0,
    profilesCompleted: 0,
    usersWithConnections: 0,
    totalConnections: 0,
    recentSignups: [],
  };
}

function formatDate(iso?: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function pct(part: number, whole: number) {
  if (!whole) return "—";
  return `${Math.round((part / whole) * 1000) / 10}%`;
}

type BlogSortKey =
  | "uniqueViews"
  | "uniqueRedirects"
  | "signups"
  | "profilesCompleted"
  | "title";

function CopyField({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <div className="min-w-0">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
        {label}
      </p>
      <div className="mt-1 flex items-center gap-1.5">
        <code className="min-w-0 flex-1 truncate rounded-md bg-cream px-2 py-1 text-[11px] text-ink">
          {value}
        </code>
        <button
          type="button"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-hairline bg-white text-muted hover:text-ink"
          onClick={async () => {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1400);
          }}
          aria-label={`Copy ${label}`}
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-sage" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
        </button>
      </div>
    </div>
  );
}

function SignupList({ users }: { users: MarketingSignup[] }) {
  if (users.length === 0) {
    return (
      <p className="mt-2 text-[11px] text-muted">
        No attributed signups yet — share a UTM link and wait for registrations.
      </p>
    );
  }

  return (
    <ul className="mt-2 divide-y divide-hairline">
      {users.map((user) => (
        <li
          key={user.id}
          className="flex flex-wrap items-center justify-between gap-2 py-1.5"
        >
          <span>
            <span className="font-medium text-ink">{user.name}</span>
            <span className="ml-2 text-[11px] text-muted">{user.email}</span>
          </span>
          <span className="text-[11px] text-muted">
            {user.role}
            {user.profileCompleted ? " · profile done" : " · incomplete"}
            {user.connections > 0 ? ` · ${user.connections} conn` : ""}
            {" · "}
            {formatDate(user.createdAt)}
          </span>
        </li>
      ))}
    </ul>
  );
}

function BehaviorCards({ row }: { row: MarketingPageRow }) {
  return (
    <div className="mt-3 space-y-2">
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-hairline bg-sage-wash/40 px-3 py-2">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
            Unique views (IP)
          </p>
          <p className="mt-1 text-lg font-bold tabular-nums text-ink">
            {row.uniqueViews}
          </p>
          <p className="text-[11px] text-muted">
            {row.views} total page views
          </p>
        </div>
        <div className="rounded-lg border border-hairline bg-coral-wash/50 px-3 py-2">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
            Unique clicks (IP)
          </p>
          <p className="mt-1 text-lg font-bold tabular-nums text-ink">
            {row.uniqueRedirects}
          </p>
          <p className="text-[11px] text-muted">
            {row.redirects} total CTA / link clicks
          </p>
        </div>
        <div className="rounded-lg border border-hairline bg-white px-3 py-2">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
            Signups
          </p>
          <p className="mt-1 text-lg font-bold tabular-nums text-ink">
            {row.signups}
          </p>
          <p className="text-[11px] text-muted">
            {row.parentSignups} parents · {row.facultySignups} tutors
          </p>
        </div>
        <div className="rounded-lg border border-hairline bg-white px-3 py-2">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
            Profiles completed
          </p>
          <p className="mt-1 text-lg font-bold tabular-nums text-ink">
            {row.profilesCompleted}
          </p>
          <p className="text-[11px] text-muted">
            {pct(row.profilesCompleted, row.signups)} of signups
          </p>
        </div>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="rounded-lg border border-hairline bg-white px-3 py-2">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
            Active connectors
          </p>
          <p className="mt-1 text-lg font-bold tabular-nums text-ink">
            {row.usersWithConnections}
          </p>
          <p className="text-[11px] text-muted">
            {row.totalConnections} total connection rows
          </p>
        </div>
        <div className="rounded-lg border border-hairline bg-white px-3 py-2">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
            Signup → connect
          </p>
          <p className="mt-1 text-lg font-bold tabular-nums text-ink">
            {pct(row.usersWithConnections, row.signups)}
          </p>
          <p className="text-[11px] text-muted">Behaviour conversion</p>
        </div>
      </div>
    </div>
  );
}

function BlogPerfTable({
  statsByKey,
  expandedSlug,
  onExpand,
}: {
  statsByKey: Map<string, MarketingPageRow>;
  expandedSlug: string | null;
  onExpand: (slug: string | null) => void;
}) {
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<BlogSortKey>("uniqueRedirects");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [activeOnly, setActiveOnly] = useState(false);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = BLOG_POSTS.map((post) => {
      const stats =
        statsByKey.get(`blog:${post.slug}`) ?? emptyRow(post.slug, "blog");
      return { post, stats };
    }).filter(({ post, stats }) => {
      if (activeOnly) {
        const has =
          stats.uniqueViews > 0 ||
          stats.uniqueRedirects > 0 ||
          stats.signups > 0;
        if (!has) return false;
      }
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.slug.toLowerCase().includes(q) ||
        getPillar(post.pillar).shortLabel.toLowerCase().includes(q)
      );
    });

    list.sort((a, b) => {
      if (sortKey === "title") {
        const cmp = a.post.title.localeCompare(b.post.title);
        return sortDir === "asc" ? cmp : -cmp;
      }
      const av = a.stats[sortKey];
      const bv = b.stats[sortKey];
      if (av === bv) return a.post.title.localeCompare(b.post.title);
      return sortDir === "asc" ? av - bv : bv - av;
    });

    return list;
  }, [statsByKey, query, sortKey, sortDir, activeOnly]);

  function toggleSort(key: BlogSortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "desc" ? "asc" : "desc"));
      return;
    }
    setSortKey(key);
    setSortDir(key === "title" ? "asc" : "desc");
  }

  function SortBtn({
    label,
    col,
    className,
  }: {
    label: string;
    col: BlogSortKey;
    className?: string;
  }) {
    const active = sortKey === col;
    return (
      <button
        type="button"
        onClick={() => toggleSort(col)}
        className={cn(
          "inline-flex items-center gap-0.5 text-[10px] font-semibold uppercase tracking-wider transition",
          active ? "text-ink" : "text-muted hover:text-ink",
          className,
        )}
      >
        {label}
        {active ? (sortDir === "desc" ? " ↓" : " ↑") : ""}
      </button>
    );
  }

  return (
    <div className="mt-4 space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search blogs…"
            className="h-9 w-full rounded-lg border border-hairline bg-white pl-8 pr-3 text-xs text-ink outline-none focus:border-ink"
          />
        </div>
        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-hairline bg-white px-2.5 py-2 text-[11px] font-medium text-ink">
          <input
            type="checkbox"
            checked={activeOnly}
            onChange={(e) => setActiveOnly(e.target.checked)}
            className="h-3.5 w-3.5 accent-[var(--ink)]"
          />
          With activity only
        </label>
        <p className="text-[11px] text-muted">
          {rows.length} of {BLOG_POSTS.length} blogs
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-hairline bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="border-b border-hairline bg-cream/50">
                <th className="px-3 py-2.5">
                  <SortBtn label="Blog" col="title" />
                </th>
                <th className="px-2 py-2.5 text-right">
                  <SortBtn label="Views" col="uniqueViews" className="ml-auto" />
                </th>
                <th className="px-2 py-2.5 text-right">
                  <SortBtn
                    label="Clicks"
                    col="uniqueRedirects"
                    className="ml-auto"
                  />
                </th>
                <th className="px-2 py-2.5 text-right">
                  <SortBtn label="Signups" col="signups" className="ml-auto" />
                </th>
                <th className="px-2 py-2.5 text-right">
                  <SortBtn
                    label="Profiles"
                    col="profilesCompleted"
                    className="ml-auto"
                  />
                </th>
                <th className="px-3 py-2.5 text-right">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                    CTR
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-3 py-8 text-center text-xs text-muted"
                  >
                    No blogs match this filter.
                  </td>
                </tr>
              ) : (
                rows.map(({ post, stats }) => {
                  const open = expandedSlug === post.slug;
                  const ctr = pct(stats.uniqueRedirects, stats.uniqueViews);
                  const share = blogShareUrl(post.slug);
                  const parent = blogParentSignupUrl(post.slug);
                  const faculty = blogFacultySignupUrl(post.slug);
                  const cta = post.ctaHref
                    ? `${SITE_URL}${withBlogUtm(post.ctaHref, post.slug, "cta")}`
                    : parent;

                  return (
                    <Fragment key={post.slug}>
                      <tr
                        className={cn(
                          "border-b border-hairline/70 transition hover:bg-cream/40",
                          open && "bg-cream/60",
                        )}
                      >
                        <td className="px-3 py-2.5">
                          <button
                            type="button"
                            onClick={() => onExpand(open ? null : post.slug)}
                            className="flex max-w-[340px] items-start gap-2 text-left"
                          >
                            <ChevronDown
                              className={cn(
                                "mt-0.5 h-3.5 w-3.5 shrink-0 text-muted transition",
                                open && "rotate-180",
                              )}
                            />
                            <span>
                              <span className="block text-[12px] font-semibold leading-snug text-ink">
                                {post.title}
                              </span>
                              <span className="mt-0.5 block text-[10px] text-muted">
                                {getPillar(post.pillar).shortLabel} · /blog/
                                {post.slug}
                              </span>
                            </span>
                          </button>
                        </td>
                        <td className="px-2 py-2.5 text-right">
                          <span className="block text-[13px] font-bold tabular-nums text-ink">
                            {stats.uniqueViews}
                          </span>
                          <span className="text-[10px] tabular-nums text-muted">
                            {stats.views} tot
                          </span>
                        </td>
                        <td className="px-2 py-2.5 text-right">
                          <span className="block text-[13px] font-bold tabular-nums text-ink">
                            {stats.uniqueRedirects}
                          </span>
                          <span className="text-[10px] tabular-nums text-muted">
                            {stats.redirects} tot
                          </span>
                        </td>
                        <td className="px-2 py-2.5 text-right">
                          <span className="block text-[13px] font-bold tabular-nums text-ink">
                            {stats.signups}
                          </span>
                          <span className="text-[10px] text-muted">
                            {stats.parentSignups}P · {stats.facultySignups}T
                          </span>
                        </td>
                        <td className="px-2 py-2.5 text-right text-[13px] font-bold tabular-nums text-ink">
                          {stats.profilesCompleted}
                        </td>
                        <td className="px-3 py-2.5 text-right text-[12px] font-semibold tabular-nums text-muted">
                          {ctr}
                        </td>
                      </tr>
                      {open ? (
                        <tr className="border-b border-hairline bg-cream/30">
                          <td colSpan={6} className="px-3 py-3 sm:px-4">
                            <div className="rounded-lg border border-hairline bg-white p-3">
                              <BehaviorCards row={stats} />
                              <div className="mt-4">
                                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                                  UTM links
                                </p>
                                <div className="mt-2 grid gap-2 lg:grid-cols-2">
                                  <CopyField
                                    label="Share / campaign URL"
                                    value={share}
                                  />
                                  <CopyField
                                    label="Parent signup"
                                    value={parent}
                                  />
                                  <CopyField
                                    label="Tutor signup"
                                    value={faculty}
                                  />
                                  <CopyField
                                    label={
                                      post.cta
                                        ? `CTA · ${post.cta}`
                                        : "Primary CTA"
                                    }
                                    value={cta}
                                  />
                                </div>
                              </div>
                              <div className="mt-4 rounded-lg border border-hairline bg-cream/60 px-3 py-2">
                                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                                  Signups · {stats.signups}
                                </p>
                                <SignupList users={stats.recentSignups} />
                              </div>
                            </div>
                          </td>
                        </tr>
                      ) : null}
                    </Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function SignupTrendChart({
  points,
}: {
  points: MarketingOverview["timeseries"];
}) {
  return (
    <div className="rounded-xl border border-hairline bg-white p-4">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
        Signups · last 30 days
      </p>
      <div className="mt-4">
        <AdminTrendChart
          height={160}
          emptyLabel="No attributed signups in the last 30 days"
          points={points.map((p) => ({
            key: p.date,
            total: p.total,
            title: `${p.date}: ${p.total} (blog ${p.blog}, social ${p.social}, page ${p.page}, other ${p.other})`,
            segments: [
              { value: p.blog, className: "bg-coral" },
              { value: p.social, className: "bg-sage" },
              { value: p.page, className: "bg-butter" },
              { value: p.other, className: "bg-ink/25" },
            ],
          }))}
          legend={[
            { label: "Blog", className: "bg-coral" },
            { label: "Social", className: "bg-sage" },
            { label: "Page", className: "bg-butter" },
            { label: "Other", className: "bg-ink/25" },
          ]}
        />
      </div>
    </div>
  );
}

export function AdminMarketing({ adminKey }: { adminKey: string }) {
  const [data, setData] = useState<MarketingOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<TabId>("blogs");
  const [blogSlug, setBlogSlug] = useState<string | null>(null);
  const [socialId, setSocialId] = useState<SocialChannelId>("instagram");
  const [linkLabel, setLinkLabel] = useState("");
  const [linkPath, setLinkPath] = useState("/");
  const [linkNote, setLinkNote] = useState("");
  const [linkBusy, setLinkBusy] = useState(false);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [openLinkId, setOpenLinkId] = useState<string | null>(null);
  const [passGate, setPassGate] = useState<
    | null
    | { kind: "create" }
    | { kind: "delete"; link: MarketingTrackedLink }
  >(null);
  const [passError, setPassError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await fetchAdminMarketing(adminKey));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [adminKey]);

  useEffect(() => {
    void load();
  }, [load]);

  const statsByKey = useMemo(() => {
    const map = new Map<string, MarketingPageRow>();
    for (const row of data?.rows ?? []) {
      map.set(`${row.kind}:${row.slug}`, row);
    }
    for (const row of data?.socials ?? []) {
      map.set(`${row.kind}:${row.slug}`, row);
    }
    return map;
  }, [data]);

  const channelLinks = useMemo(
    () => (data?.links ?? []).filter((l) => l.channel === socialId),
    [data, socialId],
  );

  const selectedSocialStats = useMemo(() => {
    return (
      statsByKey.get(`social:${socialId}`) ?? emptyRow(socialId, "social")
    );
  }, [socialId, statsByKey]);

  const socialLinks = useMemo(() => socialLinkBundle(socialId), [socialId]);

  const topSources = useMemo(
    () =>
      (data?.sources ?? []).slice(0, 12).map((s) => ({
        label: s.label,
        value: s.signups,
      })),
    [data],
  );

  async function runCreateLink(adminPass: string) {
    setLinkBusy(true);
    setPassError(null);
    setLinkError(null);
    try {
      await createAdminMarketingLink(adminKey, {
        channel: socialId,
        label: linkLabel,
        path: linkPath,
        note: linkNote || undefined,
        adminPass,
      });
      setLinkLabel("");
      setLinkNote("");
      setLinkPath("/");
      setPassGate(null);
      await load();
    } catch (e) {
      setPassError(e instanceof Error ? e.message : "Failed to create link");
    } finally {
      setLinkBusy(false);
    }
  }

  async function runDeleteLink(
    link: MarketingTrackedLink,
    adminPass: string,
  ) {
    setLinkBusy(true);
    setPassError(null);
    setLinkError(null);
    try {
      await deleteAdminMarketingLink(adminKey, link.id, adminPass);
      if (openLinkId === link.id) setOpenLinkId(null);
      setPassGate(null);
      await load();
    } catch (e) {
      setPassError(e instanceof Error ? e.message : "Failed to delete link");
    } finally {
      setLinkBusy(false);
    }
  }

  function handleCreateLink() {
    if (!linkLabel.trim()) {
      setLinkError("Label is required");
      return;
    }
    setPassError(null);
    setPassGate({ kind: "create" });
  }

  function handleDeleteLink(link: MarketingTrackedLink) {
    setPassError(null);
    setPassGate({ kind: "delete", link });
  }

  const adRows = (data?.rows ?? []).filter((row) => row.kind === "ads");
  const tabs: { id: TabId; label: string }[] = [
    { id: "blogs", label: "Blogs" },
    { id: "socials", label: "Socials" },
    { id: "ads", label: "Google Ads" },
    { id: "graphs", label: "Graphs" },
  ];

  return (
    <AdminSection
      id="marketing"
      title="Marketing · UTM + IP click tracking"
      description="Blogs, socials, Google Ads, and page CTAs. A parent who opens the ad and later signs up stays on that campaign."
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <AdminStatCard
          label="Unique views (IP)"
          value={data?.totals.uniqueViews ?? 0}
          sub={`${data?.totals.views ?? 0} total views`}
          accent="sage"
        />
        <AdminStatCard
          label="Unique clicks (IP)"
          value={data?.totals.uniqueRedirects ?? 0}
          sub={`${data?.totals.redirects ?? 0} total clicks`}
          accent="coral"
        />
        <AdminStatCard
          label="Attributed signups"
          value={data?.totals.signups ?? 0}
          sub={`${data?.totals.parentSignups ?? 0} parents · ${data?.totals.facultySignups ?? 0} tutors`}
          accent="butter"
        />
        <AdminStatCard
          label="Profiles completed"
          value={data?.totals.profilesCompleted ?? 0}
          sub={pct(
            data?.totals.profilesCompleted ?? 0,
            data?.totals.signups ?? 0,
          )}
        />
      </div>

      <div className="mt-4 flex flex-wrap gap-1 rounded-lg border border-hairline bg-white p-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cn(
              "rounded-md px-3 py-2 text-xs font-semibold transition",
              tab === t.id
                ? "bg-ink text-white"
                : "text-muted hover:bg-cream hover:text-ink",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading && !data && (
        <p className="mt-4 flex items-center gap-2 border border-hairline bg-white px-3 py-6 text-xs text-muted">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          Loading marketing stats…
        </p>
      )}

      {error && (
        <p className="mt-4 border border-hairline bg-butter/40 px-3 py-3 text-xs text-ink">
          {error} — UTM links below still work. Stats fill in once the API is
          reachable.
        </p>
      )}

      {tab === "blogs" && (
        <BlogPerfTable
          statsByKey={statsByKey}
          expandedSlug={blogSlug}
          onExpand={setBlogSlug}
        />
      )}

      {tab === "socials" && (
        <div className="mt-4 space-y-4">
          <div className="flex flex-wrap gap-2">
            {SOCIAL_CHANNELS.map((channel) => {
              const active = socialId === channel.id;
              return (
                <button
                  key={channel.id}
                  type="button"
                  onClick={() => setSocialId(channel.id)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition",
                    active
                      ? "border-ink bg-ink text-white"
                      : "border-hairline bg-white text-ink hover:bg-cream",
                  )}
                >
                  <Share2 className="h-3.5 w-3.5" />
                  {channel.label}
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-hairline bg-white p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cream">
                <Share2 className="h-5 w-5 text-ink" />
              </div>
              <div>
                <p className="text-sm font-bold text-ink">
                  {SOCIAL_CHANNELS.find((c) => c.id === socialId)?.label}
                </p>
                <p className="mt-0.5 text-[11px] text-muted">
                  {
                    SOCIAL_CHANNELS.find((c) => c.id === socialId)
                      ?.description
                  }
                </p>
              </div>
            </div>

            <BehaviorCards row={selectedSocialStats} />

            <div className="mt-4">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                Channel defaults · {socialId === "instagram" ? "Instagram" : "LinkedIn"}
              </p>
              <p className="mt-1 text-[11px] text-muted">
                Generic bio / page links. For a specific post or reel, create a
                tracked link below.
              </p>
              <div className="mt-2 grid gap-2 lg:grid-cols-2">
                <CopyField label="Home / bio link" value={socialLinks.home} />
                <CopyField label="Parents landing" value={socialLinks.parents} />
                <CopyField label="Faculty landing" value={socialLinks.faculty} />
                <CopyField label="Blog index" value={socialLinks.blog} />
                <CopyField
                  label="Parent signup"
                  value={socialLinks.parentSignup}
                />
                <CopyField
                  label="Tutor signup"
                  value={socialLinks.facultySignup}
                />
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-hairline bg-cream/50 p-4">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                Create tracked post link
              </p>
              <p className="mt-1 text-[11px] text-muted">
                One link per post / story / reel. Signups and behaviour attribute
                to that exact link.
              </p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <label className="block sm:col-span-2">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                    Post name
                  </span>
                  <input
                    value={linkLabel}
                    onChange={(e) => setLinkLabel(e.target.value)}
                    placeholder="e.g. Hiring reel Mar 12"
                    className="mt-1 h-10 w-full rounded-lg border border-hairline bg-white px-3 text-sm text-ink outline-none focus:border-ink"
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                    Lands on
                  </span>
                  <select
                    value={linkPath}
                    onChange={(e) => setLinkPath(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-hairline bg-white px-2 text-sm text-ink"
                  >
                    {LINK_PATH_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label} ({opt.value})
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                    Note (optional)
                  </span>
                  <input
                    value={linkNote}
                    onChange={(e) => setLinkNote(e.target.value)}
                    placeholder="Internal note"
                    className="mt-1 h-10 w-full rounded-lg border border-hairline bg-white px-3 text-sm text-ink outline-none focus:border-ink"
                  />
                </label>
              </div>
              {linkError && (
                <p className="mt-2 text-[11px] text-coral">{linkError}</p>
              )}
              <button
                type="button"
                disabled={linkBusy || linkLabel.trim().length < 2}
                onClick={() => void handleCreateLink()}
                className="mt-3 inline-flex h-10 items-center gap-1.5 rounded-lg bg-ink px-3 text-xs font-semibold text-white disabled:opacity-50"
              >
                {linkBusy ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Plus className="h-3.5 w-3.5" />
                )}
                Create & store link
              </button>
            </div>

            <div className="mt-4">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                Stored {socialId} links · {channelLinks.length}
              </p>
              {channelLinks.length === 0 ? (
                <p className="mt-2 text-[11px] text-muted">
                  No post links yet. Create one for each Instagram/LinkedIn post
                  you want to measure.
                </p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {channelLinks.map((link) => {
                    const open = openLinkId === link.id;
                    return (
                      <li
                        key={link.id}
                        className="rounded-lg border border-hairline bg-white"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2 px-3 py-2.5">
                          <button
                            type="button"
                            className="min-w-0 flex-1 text-left"
                            onClick={() =>
                              setOpenLinkId(open ? null : link.id)
                            }
                          >
                            <span className="block text-xs font-semibold text-ink">
                              {link.label}
                            </span>
                            <span className="mt-0.5 block text-[11px] text-muted">
                              {link.path} · {link.signups} signups ·{" "}
                              {link.profilesCompleted} profiles ·{" "}
                              {link.usersWithConnections} connected
                            </span>
                          </button>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              className="inline-flex h-8 items-center gap-1 rounded-md border border-hairline px-2 text-[11px] font-semibold text-coral hover:bg-cream"
                              onClick={async () => {
                                await navigator.clipboard.writeText(link.url);
                              }}
                            >
                              <Copy className="h-3 w-3" />
                              Copy
                            </button>
                            <button
                              type="button"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-hairline text-muted hover:text-coral"
                              onClick={() => void handleDeleteLink(link)}
                              aria-label={`Delete ${link.label}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                        {open && (
                          <div className="border-t border-hairline bg-cream/40 px-3 py-3">
                            <CopyField label="Tracked URL" value={link.url} />
                            {link.note ? (
                              <p className="mt-2 text-[11px] text-muted">
                                Note: {link.note}
                              </p>
                            ) : null}
                            <p className="mt-2 text-[10px] text-muted">
                              Campaign · {link.slug} · created{" "}
                              {formatDate(link.createdAt)}
                            </p>
                            <BehaviorCards
                              row={{
                                ...emptyRow(link.slug, "social"),
                                signups: link.signups,
                                parentSignups: link.parentSignups,
                                facultySignups: link.facultySignups,
                                profilesCompleted: link.profilesCompleted,
                                usersWithConnections: link.usersWithConnections,
                                totalConnections: link.totalConnections,
                                recentSignups: link.recentSignups,
                              }}
                            />
                            <div className="mt-3 rounded-lg border border-hairline bg-white px-3 py-2">
                              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                                Signups from this post · {link.signups}
                              </p>
                              <SignupList users={link.recentSignups} />
                            </div>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="mt-4 rounded-lg border border-hairline bg-cream/60 px-3 py-2">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                All {socialId} signups (channel + posts) ·{" "}
                {selectedSocialStats.signups}
              </p>
              <SignupList users={selectedSocialStats.recentSignups} />
            </div>
          </div>
        </div>
      )}

      {tab === "ads" && (
        <div className="mt-4 space-y-4">
          <div className="rounded-xl border border-hairline bg-white p-4">
            <p className="text-sm font-bold text-ink">Final URL for the parents campaign</p>
            <p className="mt-1 max-w-[62ch] text-[11px] leading-relaxed text-muted">
              Paste this into the ad. Google also adds a click id. Views are people who opened the page. Clicks are people who pressed Show tutors. Signups are parents who created an account afterwards.
            </p>
            <div className="mt-3">
              <CopyField
                label="Parents · India"
                value={`${SITE_URL}/parents?utm_source=google&utm_medium=cpc&utm_campaign=parents-india`}
              />
            </div>
          </div>
          {adRows.length === 0 ? (
            <p className="rounded-xl border border-hairline bg-white px-4 py-6 text-xs text-muted">
              No ad visits yet. This fills in after the page is live and someone opens the ad.
            </p>
          ) : (
            adRows.map((row) => (
              <div
                key={row.slug}
                className="rounded-xl border border-hairline bg-white p-4"
              >
                <p className="text-sm font-bold text-ink">Google Ads · {row.slug}</p>
                <BehaviorCards row={row} />
                <div className="mt-3 rounded-lg border border-hairline bg-cream/60 px-3 py-2">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                    Signups from this ad · {row.signups}
                  </p>
                  <SignupList users={row.recentSignups} />
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "graphs" && (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="lg:col-span-2">
            <SignupTrendChart points={data?.timeseries ?? []} />
          </div>

          <div className="rounded-xl border border-hairline bg-white p-4">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
              Traffic by source · signups
            </p>
            <div className="mt-3">
              <AdminBarList items={topSources} emptyLabel="No attributed signups yet" />
            </div>
          </div>

          <div className="rounded-xl border border-hairline bg-white p-4">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
              Behaviour by source
            </p>
            <ul className="mt-3 space-y-2">
              {(data?.sources ?? []).slice(0, 10).map((s) => (
                <li
                  key={s.key}
                  className="rounded-lg border border-hairline bg-cream/50 px-3 py-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-medium text-ink">
                      {s.label}
                    </span>
                    <span className="shrink-0 text-[11px] tabular-nums text-muted">
                      {s.signups} signups
                    </span>
                  </div>
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-muted">
                    <span>
                      {s.parents}P · {s.faculty}T
                    </span>
                    <span>·</span>
                    <span>{s.profilesCompleted} profiles done</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {s.withConnections} connected
                    </span>
                  </p>
                </li>
              ))}
              {(data?.sources?.length ?? 0) === 0 && (
                <p className="text-xs text-muted">No source behaviour yet</p>
              )}
            </ul>
          </div>
        </div>
      )}

      <AdminPassDialog
        open={!!passGate}
        title={
          passGate?.kind === "delete"
            ? "Delete tracked link?"
            : "Create tracked link?"
        }
        description={
          passGate?.kind === "delete"
            ? `Delete “${passGate.link.label}”. Enter ADMIN_PASS to confirm.`
            : `Create a tracked ${socialId} link. Enter ADMIN_PASS to confirm.`
        }
        confirmLabel={passGate?.kind === "delete" ? "Delete link" : "Create link"}
        busy={linkBusy}
        error={passError}
        onConfirm={(pass) => {
          if (passGate?.kind === "delete") {
            void runDeleteLink(passGate.link, pass);
          } else {
            void runCreateLink(pass);
          }
        }}
        onClose={() => {
          if (!linkBusy) {
            setPassGate(null);
            setPassError(null);
          }
        }}
      />
    </AdminSection>
  );
}
