import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { getT } from "@/lib/i18n";
import { addTeacher, deleteTeacher } from "../actions";

export const dynamic = "force-dynamic";

export default async function Teachers() {
  await requireUser(true);
  const { t } = await getT();
  const { data } = await db().from("app_users").select("id,name,username,role").order("name");
  return (
    <>
      <h1>{t("teachers")}</h1>
      <form action={addTeacher} className="card row">
        <label>{t("name")}<input name="name" required /></label>
        <label>{t("username")}<input name="username" required autoCapitalize="none" /></label>
        <label>{t("newPassword")}<input name="password" type="password" minLength={6} required /></label>
        <label>{t("role")}
          <select name="role"><option value="teacher">{t("teacher")}</option><option value="admin">{t("admin")}</option></select>
        </label>
        <button className="btn">{t("add")}</button>
      </form>
      <div className="card table-wrap"><table>
        <thead><tr><th>{t("name")}</th><th>{t("username")}</th><th>{t("role")}</th><th /></tr></thead>
        <tbody>
          {(data || []).map((x) => (
            <tr key={x.id}><td>{x.name}</td><td>{x.username}</td><td>{x.role}</td>
              <td><form action={deleteTeacher}><input type="hidden" name="id" value={x.id} /><button className="btn danger sm">{t("delete")}</button></form></td>
            </tr>
          ))}
        </tbody>
      </table></div>
    </>
  );
}
