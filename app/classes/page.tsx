import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { getT } from "@/lib/i18n";
import { addClass, deleteClass } from "../actions";

export const dynamic = "force-dynamic";

export default async function Classes() {
  const u = await requireUser();
  const { t } = await getT();
  const [{ data: classes }, { data: teachers }] = await Promise.all([
    db().from("classes").select("id,name,teacher:app_users(name)").order("name"),
    db().from("app_users").select("id,name").order("name"),
  ]);
  const admin = u.role === "admin";
  return (
    <>
      <h1>{t("classes")}</h1>
      {admin && (
        <form action={addClass} className="card row">
          <label>{t("name")}<input name="name" required /></label>
          <label>{t("teacher")}
            <select name="teacher_id"><option value="">{t("none")}</option>
              {(teachers || []).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </select>
          </label>
          <button className="btn">{t("add")}</button>
        </form>
      )}
      <div className="card table-wrap"><table>
        <thead><tr><th>{t("name")}</th><th>{t("teacher")}</th>{admin && <th />}</tr></thead>
        <tbody>
          {(classes || []).map((c: any) => (
            <tr key={c.id}><td>{c.name}</td><td>{c.teacher?.name || "—"}</td>
              {admin && <td><form action={deleteClass}><input type="hidden" name="id" value={c.id} /><button className="btn danger sm">{t("delete")}</button></form></td>}
            </tr>
          ))}
        </tbody>
      </table></div>
    </>
  );
}
