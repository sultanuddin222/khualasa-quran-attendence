import { all, db } from "./db";
import { daysBetween, today } from "./util";

// Regular = present on at least half of the event's days so far (min 1 day).
export async function eventStats(ev: { id: string; date: string; end_date: string }) {
  const [links, rows] = await Promise.all([
    all((f, to) => db().from("event_ahbab").select("ahbab_id").eq("event_id", ev.id).order("ahbab_id").range(f, to)),
    all((f, to) => db().from("attendance").select("ahbab_id,date").eq("event_id", ev.id).eq("status", "present").order("id").range(f, to)),
  ]);
  const assigned = new Set(links.map((l) => l.ahbab_id));
  const att = rows.filter((a) => assigned.has(a.ahbab_id));
  const t = today();
  const upTo = t > ev.end_date ? ev.end_date : t < ev.date ? ev.date : t;
  const elapsed = daysBetween(ev.date, upTo).length;
  const need = Math.max(1, Math.ceil(elapsed / 2));
  const days = new Map<string, number>();
  att.forEach((a) => days.set(a.ahbab_id, (days.get(a.ahbab_id) || 0) + 1));
  return {
    assigned: assigned.size, elapsed, need,
    regular: [...days.values()].filter((n) => n >= need).length,
    presentToday: att.filter((a) => a.date === t).length,
  };
}
