export const today = () => new Date().toISOString().slice(0, 10);
export const STATUSES = ["present", "absent", "late", "leave"] as const;
export type Status = (typeof STATUSES)[number];
