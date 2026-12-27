"use client";

import {
  AdminSection,
  AdminStatCard,
  AdminTrendChart,
} from "@/components/admin/admin-ui";
import {
  fetchAdminLoop,
  fetchAdminLoopDetail,
  type AdminLoopDetail,
  type AdminLoopResponse,
} from "@/lib/admin-api";
import { Eye, Loader2, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

function formatDate(iso?: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDay(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}

export function AdminLoop({ adminKey }: { adminKey: string }) {
  const [data, setData] = useState<AdminLoopResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [fromLoopOnly, setFromLoopOnly] = useState(false);
  const [detail, setDetail] = useState<AdminLoopDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await fetchAdminLoop(adminKey));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [adminKey]);

  useEffect(() => {
    void load();
  }, [load]);

  const rows = useMemo(() => {
    if (!data) return [];
    const needle = query.trim().toLowerCase();
    return data.rows.filter((r) => {
      if (fromLoopOnly && !r.joinedFromLoop) return false;
      if (!needle) return true;
      return `${r.name} ${r.email} ${r.city} ${r.phone}`.toLowerCase().includes(needle);
    });
  }, [data, query, fromLoopOnly]);

  async function openDetail(userId: string) {
    setDetailLoading(true);
    setDetailError(null);
    setDetail(null);
    try {
      setDetail(await fetchAdminLoopDetail(adminKey, userId));
    } catch (e) {
      setDetailError(e instanceof Error ? e.message : "Failed to load detail");
    } finally {
      setDetailLoading(false);
    }
  }

  function closeDetail() {
    setDetail(null);
    setDetailError(null);
  }

  if (loading && !data) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading Loop…
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-hairline bg-butter/50 px-4 py-3 text-sm text-ink">{error}</div>
    );
  }

  if (!data) return null;

  return (
    <AdminSection
      id="loop"
      title="Loop"
      description="Users who opened Loop solve / aptitude or signed up via the Loop auth sheet. Tracks visits, DSA submits, and aptitude answers."
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <AdminStatCard
          label="Loop users"
          value={data.totals.users}
          sub={`${data.totals.joinedFromLoop} joined from Loop`}
          accent="coral"
        />
        <AdminStatCard label="Active (7d)" value={data.totals.activeLast7Days} accent="sage" />
        <AdminStatCard
          label="DSA solves"
          value={data.totals.dsaSolves}
          sub={`${data.totals.aptitudeSolves} aptitude`}
        />
        <AdminStatCard label="Attempts" value={data.totals.totalAttempts} accent="butter" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-hairline bg-white p-4">
          <p className="text-xs font-bold text-ink">Joins from Loop (30d)</p>
          <div className="mt-4">
            <AdminTrendChart
              height={120}
              emptyLabel="No joins yet"
              points={data.trends.joins.map((p) => ({
                key: p.date,
                total: p.count,
                title: `${formatDay(p.date)}: ${p.count}`,
              }))}
            />
          </div>
        </div>
        <div className="rounded-xl border border-hairline bg-white p-4">
          <p className="text-xs font-bold text-ink">Active users (30d)</p>
          <div className="mt-4">
            <AdminTrendChart
              height={120}
              emptyLabel="No activity yet"
              points={data.trends.activity.map((p) => ({
                key: p.date,
                total: p.count,
                title: `${formatDay(p.date)}: ${p.count}`,
              }))}
            />
          </div>
        </div>
        <div className="rounded-xl border border-hairline bg-white p-4">
          <p className="text-xs font-bold text-ink">Solves (30d)</p>
          <div className="mt-4">
            <AdminTrendChart
              height={120}
              emptyLabel="No solves yet"
              points={data.trends.solves.map((p) => ({
                key: p.date,
                total: p.count,
                title: `${formatDay(p.date)}: ${p.count}`,
              }))}
            />
          </div>
        </div>
      </div>

      {data.topProblems.length > 0 && (
        <div className="mt-4 rounded-xl border border-hairline bg-white p-4">
          <p className="text-xs font-bold text-ink">Top problems</p>
          <ul className="mt-3 divide-y divide-hairline">
            {data.topProblems.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 py-2 text-xs">
                <span className="min-w-0 truncate font-medium text-ink">
                  <span className="text-muted">{p.kind} · </span>
                  {p.title}
                </span>
                <span className="shrink-0 tabular-nums text-muted">
                  {p.solves} solved · {p.attempts} tries
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-4 overflow-hidden rounded-xl border border-hairline bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline px-4 py-3">
          <div>
            <p className="text-xs font-bold text-ink">Users</p>
            <p className="text-[11px] text-muted">
              {rows.length} of {data.rows.length} · most recent Loop visit first
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted">
              <input
                type="checkbox"
                checked={fromLoopOnly}
                onChange={(e) => setFromLoopOnly(e.target.checked)}
                className="rounded border-hairline"
              />
              Joined from Loop
            </label>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, email, city"
              className="h-9 w-full max-w-[240px] rounded-lg border border-hairline px-3 text-xs outline-none focus:border-ink"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left text-xs">
            <thead className="bg-cream/80 text-[10px] uppercase tracking-wider text-muted">
              <tr>
                <th className="px-3 py-2 font-semibold">Name</th>
                <th className="px-3 py-2 font-semibold">Email</th>
                <th className="px-3 py-2 font-semibold">Source</th>
                <th className="px-3 py-2 font-semibold">First</th>
                <th className="px-3 py-2 font-semibold">Last</th>
                <th className="px-3 py-2 font-semibold">DSA</th>
                <th className="px-3 py-2 font-semibold">Aptitude</th>
                <th className="px-3 py-2 font-semibold">Visits</th>
                <th className="px-3 py-2 font-semibold" />
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-3 py-8 text-center text-muted">
                    No Loop users yet
                  </td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.userId} className="border-t border-hairline hover:bg-cream/40">
                    <td className="px-3 py-2.5 font-medium text-ink">{r.name}</td>
                    <td className="px-3 py-2.5 text-muted">{r.email}</td>
                    <td className="px-3 py-2.5 text-muted">
                      {r.joinedFromLoop ? "Loop sheet" : r.acquisitionSlug || "—"}
                    </td>
                    <td className="px-3 py-2.5 text-muted">{formatDate(r.firstVisitAt)}</td>
                    <td className="px-3 py-2.5 text-muted">{formatDate(r.lastVisitAt)}</td>
                    <td className="px-3 py-2.5 tabular-nums text-muted">
                      {r.dsaSolved} / {r.dsaAttempts}
                    </td>
                    <td className="px-3 py-2.5 tabular-nums text-muted">
                      {r.aptitudeSolved} / {r.aptitudeAttempts}
                    </td>
                    <td className="px-3 py-2.5 tabular-nums text-muted">{r.visits}</td>
                    <td className="px-3 py-2.5">
                      <button
                        type="button"
                        onClick={() => void openDetail(r.userId)}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-bold text-ink hover:bg-cream"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {(detail || detailLoading || detailError) && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center"
          role="presentation"
          onClick={closeDetail}
        >
          <div
            role="dialog"
            aria-modal
            className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-hairline bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-ink">Loop activity</p>
                <p className="text-[11px] text-muted">Solves, attempts, and visit days</p>
              </div>
              <button
                type="button"
                onClick={closeDetail}
                className="rounded-lg p-1.5 text-muted hover:bg-cream"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {detailLoading ? (
              <div className="flex items-center gap-2 py-10 text-sm text-muted">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading…
              </div>
            ) : detailError ? (
              <p className="py-6 text-sm text-ink">{detailError}</p>
            ) : detail ? (
              <div className="mt-4 space-y-4">
                <div>
                  <p className="text-sm font-bold text-ink">{detail.name}</p>
                  <p className="text-xs text-muted">
                    {detail.email} · {detail.role === "faculty" ? "Tutor" : "Parent"}
                    {detail.joinedFromLoop ? " · joined from Loop" : ""}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <div className="rounded-lg border border-hairline p-2">
                    <p className="text-[10px] uppercase text-muted">Visits</p>
                    <p className="text-sm font-bold">{detail.counts.visits}</p>
                  </div>
                  <div className="rounded-lg border border-hairline p-2">
                    <p className="text-[10px] uppercase text-muted">DSA solved</p>
                    <p className="text-sm font-bold">{detail.counts.dsaSolved}</p>
                  </div>
                  <div className="rounded-lg border border-hairline p-2">
                    <p className="text-[10px] uppercase text-muted">Aptitude</p>
                    <p className="text-sm font-bold">{detail.counts.aptitudeSolved}</p>
                  </div>
                  <div className="rounded-lg border border-hairline p-2">
                    <p className="text-[10px] uppercase text-muted">Days</p>
                    <p className="text-sm font-bold">{detail.days.length}</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs font-bold text-ink">Recent attempts</p>
                  <ul className="mt-2 max-h-64 space-y-1.5 overflow-y-auto">
                    {detail.attempts.length === 0 ? (
                      <li className="text-xs text-muted">No attempts yet</li>
                    ) : (
                      detail.attempts.map((a, i) => (
                        <li
                          key={`${a.slug}-${a.at}-${i}`}
                          className="rounded-lg border border-hairline px-3 py-2 text-xs"
                        >
                          <span className="font-medium text-ink">
                            [{a.kind}] {a.title}
                          </span>
                          <span className="text-muted">
                            {" "}
                            · {a.solved ? "solved" : "attempted"}
                            {a.lang ? ` · ${a.lang}` : ""}
                            {a.passed != null && a.total != null ? ` · ${a.passed}/${a.total}` : ""}
                            {" · "}
                            {formatDate(a.at)}
                          </span>
                        </li>
                      ))
                    )}
                  </ul>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </AdminSection>
  );
}
