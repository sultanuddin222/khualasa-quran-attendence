import Link from "next/link";
import { all, db, must } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { today } from "@/lib/util";

export const dynamic = "force-dynamic";

export default async function Home() {
  await requireUser();
  const [{ count: total, error }, events, links] = await Promise.all([
    db().from("ahbab").select("*", { count: "exact", head: true }),
    must(db().from("events").select("id,name,date,end_date,location").order("date", { ascending: false })),
    all((f, t) => db().from("event_ahbab").select("event_id").order("event_id").order("ahbab_id").range(f, t)),
  ]);
  if (error) throw new Error(`Database error: ${error.message}`);
  const counts = new Map<string, number>();
  (links || []).forEach((l) => counts.set(l.event_id, (counts.get(l.event_id) || 0) + 1));
  const t = today();
  const status = (e: { date: string; end_date: string }) => (t < e.date ? "Upcoming" : t > e.end_date ? "Finished" : "Running now");
  return (
    <>
      <h1>Dashboard</h1>
      <div className="cards">
        <Link href="/ahbab" className="card ev"><b>{total ?? 0}</b>All Ahbab<div className="muted">View full list →</div></Link>
        <Link href="/events?new=1" className="card ev add"><b>+</b>Create Event</Link>
      </div>
      <h2>Events</h2>
      {!events?.length && <p>No events yet.</p>}
      <div className="cards">
        {(events || []).map((e) => (
          <Link key={e.id} href={`/events/${e.id}`} className="card ev">
            <span className="muted">{status(e)}</span>
            <strong>{e.name}</strong>
            <span className="muted">{e.date}{e.end_date !== e.date && ` → ${e.end_date}`}{e.location && ` · ${e.location}`}</span>
            <span><b style={{ fontSize: "1.4rem" }}>{counts.get(e.id) || 0}</b> Ahbab</span>
          </Link>
        ))}
      </div>
    </>
  );
}
