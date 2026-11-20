import { segmentFromNumber } from "@/lib/config";
import type { SubmissionFilters } from "@/lib/db/submissions";

export const PAGE_SIZE = 20;

type Param = string | string[] | undefined;

const first = (value: Param) => (Array.isArray(value) ? value[0] : value);

export function parseFilters(params: {
  segment?: Param;
  q?: Param;
}): SubmissionFilters {
  const rawQuery = first(params.q)?.trim().slice(0, 100);
  return {
    segment: segmentFromNumber(first(params.segment))?.id ?? null,
    query: rawQuery ? rawQuery : null,
  };
}

export function parsePage(value: Param) {
  const page = Number.parseInt(first(value) ?? "1", 10);
  return Number.isFinite(page) && page > 0 ? Math.min(page, 10_000) : 1;
}

/** Build an /admin URL, dropping empty/default values. */
export function adminHref(
  filters: SubmissionFilters,
  page = 1,
  path = "/admin",
) {
  const search = new URLSearchParams();
  if (filters.segment) search.set("segment", String(filters.segment));
  if (filters.query) search.set("q", filters.query);
  if (page > 1) search.set("page", String(page));
  const qs = search.toString();
  return qs ? `${path}?${qs}` : path;
}
