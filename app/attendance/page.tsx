import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { cleanQ } from "@/lib/util";
import { saveAttendance } from "../actions";

export const dynamic = "force-dynamic";

export default async function Attendance({ searchParams }: { searchParams: Promise<{ event?: string; q?: string; saved?: string }> }) {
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
  const q = cleanQ(sp.q);
  let query = db().from("ahbab").select("id,name,phone").order("name");
  if (q) query = query.or(`name.ilike.%${q}%,phone.ilike.%${q}%`);
  const [{ data: list }, { data: att }] = await Promise.all([
    query,
    db().from("attendance").select("ahbab_id,status").eq("event_id", ev.id),
  ]);
  const existing = new Map((att || []).map((a) => [a.ahbab_id, a.status]));
  const presentCount = (att || []).filter((a) => a.status === "present").length;
  return (
    <>
      <h1>{ev.name} <span className="muted">{ev.date}</span></h1>
      <p className="muted">{presentCount} present so far</p>
      <form className="card row" method="get">
        <input type="hidden" name="event" value={ev.id} />
        <label>Search by name or WhatsApp number<input name="q" defaultValue={q} placeholder="e.g. Ali or 0300…" /></label>
        <button className="btn">Search</button>
        {q && <Link href={`/attendance?event=${ev.id}`}>Clear</Link>}
      </form>
      {sp.saved && <p className="ok">✓ Saved</p>}
      {!list?.length ? <p>No ahbab found.</p> : (
        <form action={saveAttendance} className="card">
          <input type="hidden" name="event" value={ev.id} />
          <input type="hidden" name="q" value={q} />
          {list.map((a) => (
            <div key={a.id} style={{ padding: ".6rem 0", borderBottom: "1px solid var(--line)", display: "flex", justifyContent: "space-between", alignItems: "center", gap: ".5rem", flexWrap: "wrap" }}>
              <span>{a.name} <span className="muted">{a.phone}</span></span>
              <div className="seg">
                {(["present", "absent"] as const).map((st) => (
                  <label key={st}><input type="radio" name={`st_${a.id}`} value={st} defaultChecked={existing.get(a.id) === st} />{st === "present" ? "Present" : "Absent"}</label>
                ))}
              </div>
            </div>
          ))}
          <p><button className="btn">Save</button></p>
        </form>
      )}
    </>
  );
}
