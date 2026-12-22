export const today = () => new Date().toISOString().slice(0, 10);
export const STATUSES = ["present", "absent"] as const;
export type Status = (typeof STATUSES)[number];
// Window used by the dashboard's "coming regularly" count.
export const TRACK_FROM = "2026-12-28";
export const TRACK_TO = "2027-01-03";
