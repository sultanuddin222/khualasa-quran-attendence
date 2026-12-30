// Today's date (YYYY-MM-DD) where the classes are held, not the server's UTC date.
export const today = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: process.env.APP_TIMEZONE || "Asia/Karachi", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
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
// 2026-12-28 as "Mon 28 Dec".
export const dayLabel = (day: string) => {
  const part = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...o }).format(new Date(day + "T00:00:00Z"));
  return `${part({ weekday: "short" })} ${part({ day: "numeric" })} ${part({ month: "short" })}`;
};
