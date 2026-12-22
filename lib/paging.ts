import { readFilters, type Filters } from "./filters";

export const PAGE_SIZES = [20, 50, 100];
export const PAGE_SIZE_COOKIE = "pageSize";

export const validSize = (v: unknown, fallback = PAGE_SIZES[0]) => (PAGE_SIZES.includes(Number(v)) ? Number(v) : fallback);

export type UrlParams = Record<string, string | string[] | undefined>;
export type ListPlace = Filters & { size: number; page: number };

// Reads the Ahbab list's place (search, filters, page size, page) from the URL, ignoring anything invalid.
export function readList(p: UrlParams, savedSize?: number): ListPlace {
  const page = Number(p.page);
  return { ...readFilters(p), size: validSize(p.size, savedSize), page: Number.isInteger(page) && page > 0 ? page : 1 };
}

export function listQuery({ size, page, ...filters }: ListPlace) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(filters)) if (v) p.set(k, v);
  p.set("size", String(size)); // always, so a size chosen in another tab can't shift these pages
  if (page > 1) p.set("page", String(page));
  return p.toString();
}

export const listUrl = (at: ListPlace) => `/ahbab?${listQuery(at)}`;

// Page numbers to show: first, last and the ones around the current page. 0 marks a gap.
export function pageNumbers(page: number, pages: number) {
  const show = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  return show.flatMap((n, i) => (i && n - show[i - 1] > 1 ? [0, n] : [n]));
}
