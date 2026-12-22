import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import AttendanceList from "./AttendanceList";

export const dynamic = "force-dynamic";

export default async function Attendance({ searchParams }: { searchParams: Promise<{ event?: string }> }) {
  await requireUser();
  const sp = await searchParams;
  const { data: events } = await db().from("events").select("id,name,date").order("date", { ascending: false });
  const ev = (events || []).find((e) => e.id === sp.event);
  if (!ev) {
    return (
      <>
        <h1>Attendance</h1>
        <p>Pick an event to take attendance, or <Link href="/events">create one</Link>.</p>
        <div className="card">
          {(events || []).map((e) => <p key={e.id}><Link href={`/attendance?event=${e.id}`}>{e.name}</Link> <span className="muted">{e.date}</span></p>)}
          {!events?.length && <p>No events yet.</p>}
        </div>
      </>
    );
  }
  const [{ data: list }, { data: att }] = await Promise.all([
    db().from("ahbab").select("id,name,phone").order("name"),
    db().from("attendance").select("ahbab_id").eq("event_id", ev.id).eq("status", "present"),
  ]);
  return (
    <>
      <h1>{ev.name} <span className="muted">{ev.date}</span></h1>
      <AttendanceList eventId={ev.id} ahbab={list || []} presentIds={(att || []).map((a) => a.ahbab_id)} />
    </>
  );
}
