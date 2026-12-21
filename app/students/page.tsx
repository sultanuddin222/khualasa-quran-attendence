import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { getT } from "@/lib/i18n";
import { addStudent, deleteStudent } from "../actions";

export const dynamic = "force-dynamic";

export default async function Students() {
  const u = await requireUser();
  const { t } = await getT();
  const [{ data: students }, { data: classes }] = await Promise.all([
    db().from("students").select("id,name,father_name,phone,class:classes(name)").order("name"),
    db().from("classes").select("id,name").order("name"),
  ]);
  const admin = u.role === "admin";
  return (
    <>
      <h1>{t("students")}</h1>
      <form action={addStudent} className="card row">
        <label>{t("name")}<input name="name" required /></label>
        <label>{t("fatherName")}<input name="father_name" /></label>
        <label>{t("phone")}<input name="phone" type="tel" /></label>
        <label>{t("class")}
          <select name="class_id"><option value="">{t("none")}</option>
            {(classes || []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <button className="btn">{t("add")}</button>
      </form>
      <div className="card table-wrap"><table>
        <thead><tr><th>{t("name")}</th><th>{t("fatherName")}</th><th>{t("phone")}</th><th>{t("class")}</th>{admin && <th />}</tr></thead>
        <tbody>
          {(students || []).map((s: any) => (
            <tr key={s.id}><td>{s.name}</td><td>{s.father_name || "—"}</td><td>{s.phone || "—"}</td><td>{s.class?.name || "—"}</td>
              {admin && <td><form action={deleteStudent}><input type="hidden" name="id" value={s.id} /><button className="btn danger sm">{t("delete")}</button></form></td>}
            </tr>
          ))}
        </tbody>
      </table></div>
    </>
  );
}
