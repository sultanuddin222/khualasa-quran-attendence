import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { clampDay } from "@/lib/util";
import AttendanceList from "./AttendanceList";

export const dynamic = "force-dynamic";

export default async function Attendance({ searchParams }: { searchParams: Promise<{ event?: string; day?: string }> }) {
  await requireUser();
  const sp = await searchParams;
  const { data: events } = await db().from("events").select("id,name,date,end_date").order("date", { ascending: false });
  const ev = (events || []).find((e) => e.id === sp.event);
  if (!ev) {
    return (
      <>
        <h1>Attendance</h1>
        <p>Pick an event, or <Link href="/events">create one</Link>.</p>
        <div className="card">
          {(events || []).map((e) => <p key={e.id}><Link href={`/attendance?event=${e.id}`}>{e.name}</Link> <span className="muted">{e.date} → {e.end_date}</span></p>)}
          {!events?.length && <p>No events yet.</p>}
        </div>
      </>
    );
  }
  const day = clampDay(sp.day, ev.date, ev.end_date);
  const { data: assigned } = await db().from("event_ahbab").select("ahbab_id").eq("event_id", ev.id);
  const ids = (assigned || []).map((a) => a.ahbab_id);
  const [{ data: list }, { data: att }] = await Promise.all([
    ids.length ? db().from("ahbab").select("id,name,phone").in("id", ids).order("name") : Promise.resolve({ data: [] as any[] }),
    db().from("attendance").select("ahbab_id").eq("event_id", ev.id).eq("date", day).eq("status", "present"),
  ]);
  return (
    <>
      <h1>{ev.name}</h1>
      <form method="get" className="row" style={{ display: "flex", gap: ".5rem", alignItems: "center", marginBottom: ".5rem" }}>
        <input type="hidden" name="event" value={ev.id} />
        <input type="date" name="day" defaultValue={day} min={ev.date} max={ev.end_date} />
        <button className="btn sm">Go</button>
        <Link href={`/events/${ev.id}`}>Manage Ahbab</Link>
      </form>
      {!ids.length ? <p>No Ahbab assigned to this event yet. <Link href={`/events/${ev.id}`}>Add some</Link>.</p> : (
        <AttendanceList key={day} eventId={ev.id} day={day} ahbab={list || []} presentIds={(att || []).map((a) => a.ahbab_id)} />
      )}
    </>
  );
}
