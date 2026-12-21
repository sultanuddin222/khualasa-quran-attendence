import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { getT } from "@/lib/i18n";
import { STATUSES, today } from "@/lib/util";
import { saveAttendance } from "../actions";

export const dynamic = "force-dynamic";

export default async function Attendance({ searchParams }: { searchParams: Promise<{ class?: string; date?: string; saved?: string }> }) {
  await requireUser();
  const { t } = await getT();
  const sp = await searchParams;
  const date = sp.date || today();
  const classId = sp.class || "";
  const { data: classes } = await db().from("classes").select("id,name").order("name");
  let students: { id: string; name: string }[] = [];
  const existing = new Map<string, string>();
  if (classId) {
    const { data } = await db().from("students").select("id,name").eq("class_id", classId).eq("active", true).order("name");
    students = data || [];
    if (students.length) {
      const { data: att } = await db().from("attendance").select("student_id,status").eq("date", date).in("student_id", students.map((s) => s.id));
      (att || []).forEach((a) => existing.set(a.student_id, a.status));
    }
  }
  return (
    <>
      <h1>{t("attendance")}</h1>
      <form className="card row" method="get">
        <label>{t("class")}
          <select name="class" defaultValue={classId} required><option value="">{t("pickClass")}</option>
            {(classes || []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <label>{t("date")}<input type="date" name="date" defaultValue={date} /></label>
        <button className="btn">{t("load")}</button>
      </form>
      {sp.saved && <p className="ok">✓ {t("saved")}</p>}
      {classId && (students.length === 0 ? <p>{t("noStudents")}</p> : (
        <form action={saveAttendance} className="card">
          <input type="hidden" name="date" value={date} />
          <input type="hidden" name="class" value={classId} />
          {students.map((s) => (
            <div key={s.id} style={{ padding: ".6rem 0", borderBottom: "1px solid var(--line)" }}>
              <div style={{ marginBottom: ".3rem" }}>{s.name}</div>
              <div className="seg">
                {STATUSES.map((st) => (
                  <label key={st}><input type="radio" name={`st_${s.id}`} value={st} defaultChecked={(existing.get(s.id) || "present") === st} />{t(st)}</label>
                ))}
              </div>
            </div>
          ))}
          <p><button className="btn">{t("save")}</button></p>
        </form>
      ))}
    </>
  );
}
