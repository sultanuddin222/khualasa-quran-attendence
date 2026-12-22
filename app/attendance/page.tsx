import Link from "next/link";
import { all, db, must } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { savedSize } from "@/lib/savedSize";
import { clampDay } from "@/lib/util";
import AttendanceList from "./AttendanceList";

export const dynamic = "force-dynamic";

export default async function Attendance({ searchParams }: { searchParams: Promise<{ event?: string; day?: string }> }) {
  await requireUser();
  const sp = await searchParams;
  const events = await must(db().from("events").select("id,name,date,end_date").order("date", { ascending: false }));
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
  const [links, att] = await Promise.all([
    all((f, t) => db().from("event_ahbab").select("ahbab:ahbab(id,name,phone)").eq("event_id", ev.id).order("ahbab_id").range(f, t)),
    all((f, t) => db().from("attendance").select("ahbab_id").eq("event_id", ev.id).eq("date", day).eq("status", "present").order("ahbab_id").range(f, t)),
  ]);
  const list = links.map((l) => l.ahbab as unknown as { id: string; name: string; phone: string | null }).sort((a, b) => a.name.localeCompare(b.name));
  const assignedIds = new Set(list.map((a) => a.id));
  return (
    <>
      <h1>{ev.name}</h1>
      <form method="get" className="row" style={{ display: "flex", gap: ".5rem", alignItems: "center", marginBottom: ".5rem" }}>
        <input type="hidden" name="event" value={ev.id} />
        <input type="date" name="day" defaultValue={day} min={ev.date} max={ev.end_date} />
        <button className="btn sm">Go</button>
        <Link href={`/events/${ev.id}`}>Manage Ahbab</Link>
      </form>
      {!list.length ? <p>No Ahbab assigned to this event yet. <Link href={`/events/${ev.id}`}>Add some</Link>.</p> : (
        <AttendanceList key={day} eventId={ev.id} day={day} ahbab={list} savedSize={await savedSize()} presentIds={att.map((a) => a.ahbab_id).filter((x) => assignedIds.has(x))} />
      )}
    </>
  );
}
