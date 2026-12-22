export const today = () => new Date().toISOString().slice(0, 10);
export const STATUSES = ["present", "absent"] as const;
export type Status = (typeof STATUSES)[number];
// Window used by the dashboard's "coming regularly" count.
export const TRACK_FROM = "2026-12-28";
export const TRACK_TO = "2027-01-03";
// Make a search term safe for use inside a PostgREST .or() filter.
export const cleanQ = (q?: string) => (q || "").replace(/[^\p{L}\p{N}\s+]/gu, "").trim();
