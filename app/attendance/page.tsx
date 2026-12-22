import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { today } from "@/lib/util";
import { saveAttendance } from "../actions";

export const dynamic = "force-dynamic";

export default async function Attendance({ searchParams }: { searchParams: Promise<{ date?: string; saved?: string }> }) {
  await requireUser();
  const sp = await searchParams;
  const date = sp.date || today();
  const [{ data: list }, { data: att }] = await Promise.all([
    db().from("ahbab").select("id,name").order("name"),
    db().from("attendance").select("ahbab_id,status").eq("date", date),
  ]);
  const existing = new Map((att || []).map((a) => [a.ahbab_id, a.status]));
  return (
    <>
      <h1>Attendance</h1>
      <form className="card row" method="get">
        <label>Date<input type="date" name="date" defaultValue={date} /></label>
        <button className="btn">Load</button>
      </form>
      {sp.saved && <p className="ok">✓ Saved</p>}
      {!list?.length ? <p>No ahbab registered yet.</p> : (
        <form action={saveAttendance} className="card">
          <input type="hidden" name="date" value={date} />
          {list.map((a) => (
            <div key={a.id} style={{ padding: ".6rem 0", borderBottom: "1px solid var(--line)", display: "flex", justifyContent: "space-between", alignItems: "center", gap: ".5rem", flexWrap: "wrap" }}>
              <span>{a.name}</span>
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
