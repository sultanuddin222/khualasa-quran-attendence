import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { getT } from "@/lib/i18n";
import { today } from "@/lib/util";

export const dynamic = "force-dynamic";

export default async function Reports({ searchParams }: { searchParams: Promise<{ class?: string; from?: string; to?: string }> }) {
  await requireUser();
  const { t } = await getT();
  const sp = await searchParams;
  const to = sp.to || today();
  const from = sp.from || to.slice(0, 8) + "01";
  const classId = sp.class || "";
  const { data: classes } = await db().from("classes").select("id,name").order("name");
  let sq = db().from("students").select("id,name").eq("active", true).order("name");
  if (classId) sq = sq.eq("class_id", classId);
  const { data: students } = await sq;
  const ids = (students || []).map((s) => s.id);
  const { data: att } = ids.length
    ? await db().from("attendance").select("student_id,status").gte("date", from).lte("date", to).in("student_id", ids)
    : { data: [] as { student_id: string; status: string }[] };
  const rows = (students || []).map((s) => {
    const a = (att || []).filter((x) => x.student_id === s.id);
    const n = (st: string) => a.filter((x) => x.status === st).length;
    const total = a.length;
    const pct = total ? Math.round(((n("present") + n("late")) / total) * 100) : 0;
    return { name: s.name, present: n("present"), absent: n("absent"), late: n("late"), leave: n("leave"), total, pct };
  });
  const csv = "data:text/csv;charset=utf-8," + encodeURIComponent(
    ["Name,Present,Absent,Late,Leave,Total,Percent", ...rows.map((r) => `"${r.name.replace(/"/g, '""')}",${r.present},${r.absent},${r.late},${r.leave},${r.total},${r.pct}`)].join("\n"));
  return (
    <>
      <h1>{t("reports")}</h1>
      <form className="card row" method="get">
        <label>{t("class")}
          <select name="class" defaultValue={classId}><option value="">{t("all")}</option>
            {(classes || []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <label>{t("from")}<input type="date" name="from" defaultValue={from} /></label>
        <label>{t("to")}<input type="date" name="to" defaultValue={to} /></label>
        <button className="btn">{t("load")}</button>
        <a href={csv} download={`attendance_${from}_${to}.csv`}>{t("downloadCsv")}</a>
      </form>
      <div className="card table-wrap"><table>
        <thead><tr><th>{t("name")}</th><th>{t("present")}</th><th>{t("absent")}</th><th>{t("late")}</th><th>{t("leave")}</th><th>{t("total")}</th><th>{t("percent")}</th></tr></thead>
        <tbody>
          {rows.map((r) => <tr key={r.name + r.total + r.pct}><td>{r.name}</td><td>{r.present}</td><td>{r.absent}</td><td>{r.late}</td><td>{r.leave}</td><td>{r.total}</td><td>{r.pct}%</td></tr>)}
        </tbody>
      </table></div>
    </>
  );
}
