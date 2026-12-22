import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { TRACK_FROM, TRACK_TO } from "@/lib/util";

export const dynamic = "force-dynamic";

export default async function Home() {
  await requireUser();
  const [{ count: total }, { data: evs }] = await Promise.all([
    db().from("ahbab").select("*", { count: "exact", head: true }),
    db().from("events").select("id").gte("date", TRACK_FROM).lte("date", TRACK_TO),
  ]);
  const evIds = (evs || []).map((e) => e.id);
  const { data: att } = evIds.length
    ? await db().from("attendance").select("ahbab_id").eq("status", "present").in("event_id", evIds)
    : { data: [] as { ahbab_id: string }[] };
  const regular = new Set((att || []).map((a) => a.ahbab_id)).size;
  return (
    <>
      <h1>Dashboard</h1>
      <div className="stats">
        <div className="card stat"><b>{total ?? 0}</b>Total number of Ahbab</div>
        <div className="card stat"><b>{regular}</b>Ahbab coming regularly
          <div className="muted">Present at an event between Dec 28, 2026 and Jan 3, 2027</div></div>
      </div>
    </>
  );
}
