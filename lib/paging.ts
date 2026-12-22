export const PAGE_SIZES = [20, 50, 100];

export type ListParams = { q?: string; size?: string; page?: string };

// Reads the Ahbab list's place (search, page size, page) from the URL, ignoring anything invalid.
export function readList(p: ListParams) {
  const size = Number(p.size), page = Number(p.page);
  return {
    q: (p.q || "").trim(),
    size: PAGE_SIZES.includes(size) ? size : PAGE_SIZES[0],
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

export function listQuery({ q, size, page }: { q: string; size: number; page: number }) {
  const p = new URLSearchParams();
  if (q) p.set("q", q);
  if (size !== PAGE_SIZES[0]) p.set("size", String(size));
  if (page > 1) p.set("page", String(page));
  return p.toString();
}

export const listUrl = (at: { q: string; size: number; page: number }) => {
  const s = listQuery(at);
  return s ? `/ahbab?${s}` : "/ahbab";
};

// Page numbers to show: first, last and the ones around the current page. 0 marks a gap.
export function pageNumbers(page: number, pages: number) {
  const show = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  return show.flatMap((n, i) => (i && n - show[i - 1] > 1 ? [0, n] : [n]));
}
