import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { daysBetween, today } from "@/lib/util";

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: { searchParams: Promise<{ event?: string }> }) {
  await requireUser();
  const sp = await searchParams;
  const [{ count: total }, { data: events }] = await Promise.all([
    db().from("ahbab").select("*", { count: "exact", head: true }),
    db().from("events").select("id,name,date,end_date").order("date", { ascending: false }),
  ]);
  const ev = (events || []).find((e) => e.id === sp.event) || (events || []).find((e) => e.date <= today() && today() <= e.end_date) || events?.[0];
  let inEvent = 0, regular = 0, elapsed = 0, need = 0;
  if (ev) {
    const [{ count }, { data: att }] = await Promise.all([
      db().from("event_ahbab").select("*", { count: "exact", head: true }).eq("event_id", ev.id),
      db().from("attendance").select("ahbab_id,date").eq("event_id", ev.id).eq("status", "present"),
    ]);
    inEvent = count ?? 0;
    // Regular = present on at least half of the event's days so far (min 1).
    const upTo = today() < ev.end_date ? (today() < ev.date ? ev.date : today()) : ev.end_date;
    elapsed = daysBetween(ev.date, upTo).length;
    need = Math.max(1, Math.ceil(elapsed / 2));
    const days = new Map<string, number>();
    (att || []).forEach((a) => days.set(a.ahbab_id, (days.get(a.ahbab_id) || 0) + 1));
    regular = [...days.values()].filter((n) => n >= need).length;
  }
  return (
    <>
      <h1>Dashboard</h1>
      {events?.length ? (
        <form method="get" className="card row">
          <label>Event
            <select name="event" defaultValue={ev?.id}>
              {events.map((e) => <option key={e.id} value={e.id}>{e.name} ({e.date} → {e.end_date})</option>)}
            </select>
          </label>
          <button className="btn">Show</button>
        </form>
      ) : <p>No events yet. <Link href="/events">Create one</Link>.</p>}
      <div className="stats">
        <div className="card stat"><b>{total ?? 0}</b>Total number of Ahbab</div>
        {ev && <div className="card stat"><b>{inEvent}</b>Ahbab in this event</div>}
        {ev && <div className="card stat"><b>{regular}</b>Ahbab coming regularly
          <div className="muted">Present on at least {need} of {elapsed} day{elapsed === 1 ? "" : "s"} so far</div></div>}
      </div>
    </>
  );
}
