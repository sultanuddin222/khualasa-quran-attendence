import Link from "next/link";
import { notFound } from "next/navigation";
import { all, db, must } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { savedSize } from "@/lib/savedSize";
import { settingOn } from "@/lib/settings";
import { eventStats } from "@/lib/stats";
import { dayLabel } from "@/lib/util";
import DeleteEvent from "../DeleteEvent";
import AssignList from "./AssignList";

export const dynamic = "force-dynamic";

export default async function EventPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  const ev = await must(db().from("events").select("*").eq("id", id).maybeSingle());
  if (!ev) notFound();
  const st = await eventStats(ev);
  const [first, last] = [st.held[0], st.held[st.held.length - 1]];
  const regularNote = !first ? "No attendance taken yet" : first === last ? `Present on ${dayLabel(first)}, the only day so far`
    : `Present on ${st.held.length === 2 ? "both" : `all ${st.held.length}`} days so far, ${dayLabel(first)} to ${dayLabel(last)}`;
  const [list, assigned, whatsapp] = await Promise.all([
    all((f, t) => db().from("ahbab").select("id,name,phone").order("name").order("id").range(f, t)),
    all((f, t) => db().from("event_ahbab").select("ahbab_id").eq("event_id", id).order("ahbab_id").range(f, t)),
    settingOn("whatsapp"),
  ]);
  return (
    <>
      <h1>{ev.name} <span className="muted">{ev.date} → {ev.end_date}</span></h1>
      <div className="card">
        <div className="stats" style={{ marginBottom: ".8rem" }}>
          <div className="stat"><b>{st.assigned}</b>Ahbab assigned</div>
          <div className="stat"><b>{st.regular}</b>Coming regularly<div className="muted">{regularNote}</div></div>
          <div className="stat"><b>{st.presentToday}</b>Present today</div>
        </div>
        {(ev.start_time || ev.end_time) && <p>Timings: {ev.start_time?.slice(0, 5) || "—"} to {ev.end_time?.slice(0, 5) || "—"}</p>}
        {ev.location && <p>Location: {ev.location}</p>}
        {ev.speaker && <p>Mudaris: {ev.speaker}</p>}
        {ev.description && <p>{ev.description}</p>}
        {ev.notes && <p className="muted" style={{ whiteSpace: "pre-wrap" }}>Notes: {ev.notes}</p>}
        <div className="actions">
          <Link className="btn" href={`/attendance?event=${id}`}>Take attendance</Link>
          <Link className="btn second" href={`/register?event=${id}`}>Register a new Ahbab</Link>
          <Link className="btn second" href={`/events/${id}/edit`}>Edit event</Link>
          <DeleteEvent id={id} name={ev.name} />
        </div>
        <div className="actions">
          <span>Export attendance:</span>
          {/* Plain links, because these are downloads and not pages. */}
          <a className="btn second" href={`/events/${id}/export?format=xlsx`}>Excel</a>
          <a className="btn second" href={`/events/${id}/export?format=csv`}>CSV</a>
        </div>
      </div>
      <AssignList eventId={id} ahbab={list} assignedIds={assigned.map((a) => a.ahbab_id)} savedSize={await savedSize()}
        whatsapp={whatsapp ? { name: ev.name, start_time: ev.start_time, end_time: ev.end_time, location: ev.location } : undefined} />
    </>
  );
}
