import { getSession } from "@/lib/auth";
import { all, db, must } from "@/lib/db";
import type { FilterRow } from "@/lib/filters";
import { download, type Column } from "@/lib/sheet";
import { eventAttendance } from "@/lib/stats";
import { dayLabel, daysBetween, today } from "@/lib/util";

export const dynamic = "force-dynamic";

type Row = Pick<FilterRow, "id" | "name" | "phone" | "details"> & { days: Set<string> };

// The event's attendance sheet: one row per Ahbab in the event, one column per day.
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getSession())) return new Response(null, { status: 303, headers: { Location: "/login" } });
  const { id } = await params;
  const ev = /^[0-9a-f-]{36}$/.test(id) ? await must(db().from("events").select("id,name,date,end_date").eq("id", id).maybeSingle()) : null;
  if (!ev) return new Response("This event was not found.", { status: 404 });
  const [everyone, present] = await Promise.all([
    all<Omit<Row, "days">>((f, t) => db().from("ahbab").select("id,name,phone,details").order("name").order("id").range(f, t)),
    eventAttendance(ev),
  ]);
  const rows: Row[] = everyone.flatMap((a) => { const days = present.get(a.id); return days ? [{ ...a, days }] : []; });
  const columns: Column<Row>[] = [
    { header: "Name", width: 28, value: (a) => a.name },
    { header: "Mobile Number", width: 20, type: "phone", value: (a) => a.phone || "" },
    ...daysBetween(ev.date, ev.end_date).map((d): Column<Row> => ({ header: dayLabel(d), width: 13, value: (a) => (a.days.has(d) ? "Present" : "") })),
    { header: "Days present", width: 13, type: "number", value: (a) => String(a.days.size) },
    { header: "Age", width: 10, type: "number", value: (a) => a.details?.age || "" },
    { header: "Address", width: 40, value: (a) => a.details?.address || "" },
  ];
  const name = ev.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "event";
  return download(`attendance-${name}-${today()}`, new URL(req.url).searchParams.get("format") === "csv", "Attendance", columns, rows);
}
