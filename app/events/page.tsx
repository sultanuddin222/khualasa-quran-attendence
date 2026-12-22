import Link from "next/link";
import { all, db, must } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { createEvent, deleteEvent } from "../actions";
import EventForm from "./EventForm";
import ConfirmDelete from "../ConfirmDelete";

export const dynamic = "force-dynamic";

export default async function Events({ searchParams }: { searchParams: Promise<{ new?: string }> }) {
  await requireUser();
  const sp = await searchParams;
  const [data, links] = await Promise.all([
    must(db().from("events").select("id,name,date,end_date,location").order("date", { ascending: false })),
    all((f, t) => db().from("event_ahbab").select("event_id").order("event_id").order("ahbab_id").range(f, t)),
  ]);
  const counts = new Map<string, number>();
  (links || []).forEach((l) => counts.set(l.event_id, (counts.get(l.event_id) || 0) + 1));
  return (
    <>
      <h1>Events</h1>
      {sp.new ? <><h2>Create Event</h2><EventForm action={createEvent} submit="Create event" /></> : <p><Link className="btn" style={{ textDecoration: "none", display: "inline-block" }} href="/events?new=1">+ Create Event</Link></p>}
      <div className="card table-wrap"><table>
        <thead><tr><th>Event</th><th>Dates</th><th>Location</th><th>Ahbab</th><th /><th /></tr></thead>
        <tbody>
          {(data || []).map((e) => (
            <tr key={e.id}><td><Link href={`/events/${e.id}`}>{e.name}</Link></td>
              <td>{e.date}{e.end_date !== e.date && ` → ${e.end_date}`}</td><td>{e.location || "—"}</td><td>{counts.get(e.id) || 0}</td>
              <td><Link href={`/attendance?event=${e.id}`}>Attendance</Link></td>
              <td><ConfirmDelete action={deleteEvent} id={e.id} message={`Delete ${e.name} and all its attendance?`} /></td></tr>
          ))}
          {!data?.length && <tr><td colSpan={6}>No events yet.</td></tr>}
        </tbody>
      </table></div>
    </>
  );
}
