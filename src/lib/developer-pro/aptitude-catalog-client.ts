/** Browser fetches for the aptitude desk — never imports the question bank. */

import type {
  AptitudeListItem,
  AptitudeMeta,
  AptitudeQuestion,
} from "@/lib/developer-pro/aptitude";

export const APTITUDE_LIST_PAGE = 40;

async function aptitudeFetch<T>(path: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(path, { signal, cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Aptitude request failed (${res.status})`);
  }
  return (await res.json()) as T;
}

export function fetchAptitudeMeta(
  params: { folder?: string; company?: string; q?: string } = {},
  signal?: AbortSignal,
) {
  const sp = new URLSearchParams();
  if (params.folder) sp.set("folder", params.folder);
  if (params.company) sp.set("company", params.company);
  if (params.q) sp.set("q", params.q);
  const qs = sp.toString();
  return aptitudeFetch<AptitudeMeta>(`/api/loop/aptitude/meta${qs ? `?${qs}` : ""}`, signal);
}

export function fetchAptitudeList(
  params: {
    folder?: string;
    company?: string;
    q?: string;
    difficulty?: string;
    tag?: string;
    sort?: string;
    offset?: number;
    limit?: number;
  },
  signal?: AbortSignal,
) {
  const sp = new URLSearchParams();
  if (params.folder) sp.set("folder", params.folder);
  if (params.company) sp.set("company", params.company);
  if (params.q) sp.set("q", params.q);
  if (params.difficulty) sp.set("difficulty", params.difficulty);
  if (params.tag) sp.set("tag", params.tag);
  if (params.sort) sp.set("sort", params.sort);
  sp.set("offset", String(params.offset ?? 0));
  sp.set("limit", String(params.limit ?? APTITUDE_LIST_PAGE));
  return aptitudeFetch<{
    items: AptitudeListItem[];
    total: number;
    offset: number;
    limit: number;
  }>(`/api/loop/aptitude?${sp.toString()}`, signal);
}

export function fetchAptitudeItem(slug: string, signal?: AbortSignal) {
  return aptitudeFetch<AptitudeQuestion>(
    `/api/loop/aptitude/item/${encodeURIComponent(slug)}`,
    signal,
  );
}

export function fetchAptitudeSample(signal?: AbortSignal) {
  return aptitudeFetch<AptitudeQuestion>("/api/loop/aptitude/sample", signal);
}
