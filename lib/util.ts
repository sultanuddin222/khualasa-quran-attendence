export const today = () => new Date().toISOString().slice(0, 10);
export const STATUSES = ["present", "absent"] as const;
export type Status = (typeof STATUSES)[number];
// Days (YYYY-MM-DD) between start and end, inclusive.
export function daysBetween(start: string, end: string): string[] {
  const out: string[] = [];
  const d = new Date(start + "T00:00:00Z"), e = new Date(end + "T00:00:00Z");
  while (d <= e && out.length < 366) { out.push(d.toISOString().slice(0, 10)); d.setUTCDate(d.getUTCDate() + 1); }
  return out;
}
export const clampDay = (day: string | undefined, start: string, end: string) => {
  const d = day || today();
  return d < start ? start : d > end ? end : d;
};
// Make a search term safe for use inside a PostgREST .or() filter.
export const cleanQ = (q?: string) => (q || "").replace(/[^\p{L}\p{N}\s+]/gu, "").trim();
