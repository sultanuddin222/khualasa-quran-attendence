import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { today } from "@/lib/util";
import { createEvent, deleteEvent } from "../actions";

export const dynamic = "force-dynamic";

export default async function Events() {
  await requireUser();
  const { data } = await db().from("events").select("id,name,date").order("date", { ascending: false });
  return (
    <>
      <h1>Create Event</h1>
      <form action={createEvent} className="card row">
        <label>Event name<input name="name" required /></label>
        <label>Date<input type="date" name="date" defaultValue={today()} required /></label>
        <button className="btn">Create &amp; take attendance</button>
      </form>
      <div className="card table-wrap"><table>
        <thead><tr><th>Event</th><th>Date</th><th /><th /></tr></thead>
        <tbody>
          {(data || []).map((e) => (
            <tr key={e.id}><td>{e.name}</td><td>{e.date}</td>
              <td><Link href={`/attendance?event=${e.id}`}>Take attendance</Link></td>
              <td><form action={deleteEvent}><input type="hidden" name="id" value={e.id} /><button className="btn danger sm">Delete</button></form></td></tr>
          ))}
        </tbody>
      </table></div>
    </>
  );
}
