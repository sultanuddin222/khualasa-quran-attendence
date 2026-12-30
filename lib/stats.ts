import { all, db } from "./db";
import { daysBetween, today } from "./util";

type Event = { id: string; date: string; end_date: string };

// The days each Ahbab of the event was present, by Ahbab id. Only the event's own days and its own Ahbab.
export async function eventAttendance(ev: Event) {
  const [links, rows] = await Promise.all([
    all((f, to) => db().from("event_ahbab").select("ahbab_id").eq("event_id", ev.id).order("ahbab_id").range(f, to)),
    all((f, to) => db().from("attendance").select("ahbab_id,date").eq("event_id", ev.id).eq("status", "present").order("id").range(f, to)),
  ]);
  const present = new Map<string, Set<string>>(links.map((l) => [l.ahbab_id, new Set<string>()]));
  for (const a of rows) if (a.date >= ev.date && a.date <= ev.end_date) present.get(a.ahbab_id)?.add(a.date);
  return present;
}

// Regular = present on every day the event was held so far. A day counts as held once someone
// is marked present on it, so today doesn't count against anyone before attendance starts.
export async function eventStats(ev: Event) {
  const present = [...(await eventAttendance(ev)).values()];
  const t = today();
  const held = daysBetween(ev.date, ev.end_date).filter((d) => d <= t && present.some((p) => p.has(d)));
  return {
    assigned: present.length, held,
    regular: held.length ? present.filter((p) => held.every((d) => p.has(d))).length : 0,
    presentToday: present.filter((p) => p.has(t)).length,
  };
}
