import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { getT } from "@/lib/i18n";
import { today } from "@/lib/util";

export const dynamic = "force-dynamic";

export default async function Home() {
  const u = await requireUser();
  const { t } = await getT();
  const d = today();
  const [{ count: total }, { data: att }] = await Promise.all([
    db().from("students").select("*", { count: "exact", head: true }).eq("active", true),
    db().from("attendance").select("status").eq("date", d),
  ]);
  const c = (s: string) => (att || []).filter((a) => a.status === s).length;
  return (
    <>
      <h1>{t("dashboard")} — {u.name}</h1>
      <div className="stats">
        <div className="card stat"><b>{total ?? 0}</b>{t("students")}</div>
        <div className="card stat"><b>{c("present")}</b>{t("todayPresent")}</div>
        <div className="card stat"><b>{c("absent")}</b>{t("todayAbsent")}</div>
        <div className="card stat"><b>{c("late") + c("leave")}</b>{t("late")} / {t("leave")}</div>
      </div>
    </>
  );
}
