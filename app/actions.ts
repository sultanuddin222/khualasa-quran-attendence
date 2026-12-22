"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { timingSafeEqual } from "crypto";
import { db, must } from "@/lib/db";
import { clearSession, requireUser, setSession } from "@/lib/auth";
import { FIELDS } from "@/lib/fields";
import { today } from "@/lib/util";

export async function logout() {
  await clearSession();
  redirect("/login");
}

const same = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

// Admins come from env: ADMINS="user1:pass1,user2:pass2" (or the single ADMIN_USERNAME/ADMIN_PASSWORD pair).
function admins(): [string, string][] {
  const list = (process.env.ADMINS || "").split(",").map((x) => x.trim()).filter(Boolean)
    .map((x) => { const i = x.indexOf(":"); return [x.slice(0, i), x.slice(i + 1)] as [string, string]; });
  if (process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD) list.push([process.env.ADMIN_USERNAME, process.env.ADMIN_PASSWORD]);
  return list.filter(([u, p]) => u && p);
}

export async function login(_: unknown, fd: FormData) {
  const username = String(fd.get("username") || "").trim();
  const password = String(fd.get("password") || "");
  const ok = admins().some(([u, p]) => same(u, username) && same(p, password));
  if (!ok) return { error: true };
  await setSession({ id: username, name: username, role: "admin" });
  redirect("/");
}

function ahbabFields(fd: FormData) {
  const details: Record<string, string> = {};
  for (const f of FIELDS) details[f.key] = String(fd.get(f.key) || "").trim();
  return { name: details.name, phone: details.phone || null, details, registered_on: details.registered_on || today() };
}

export async function registerAhbab(fd: FormData) {
  const u = await requireUser();
  const f = ahbabFields(fd);
  if (!f.name) return;
  const data = await must(db().from("ahbab").insert({ ...f, registered_by: u.name }).select("id").single());
  const events = fd.getAll("events").map(String);
  if (events.length) await must(db().from("event_ahbab").insert(events.map((event_id) => ({ event_id, ahbab_id: data.id }))));
  revalidatePath("/", "layout");
  redirect("/ahbab?saved=1");
}

export async function updateAhbab(fd: FormData) {
  await requireUser();
  const id = String(fd.get("id"));
  const f = ahbabFields(fd);
  if (!f.name) return;
  await must(db().from("ahbab").update(f).eq("id", id));
  // Apply only what this admin changed, so another admin's assignment made meanwhile is kept.
  const now = fd.getAll("events").map(String), was = fd.getAll("was").map(String);
  const added = now.filter((e) => !was.includes(e)), removed = was.filter((e) => !now.includes(e));
  if (added.length) await must(db().from("event_ahbab").upsert(added.map((event_id) => ({ event_id, ahbab_id: id })), { onConflict: "event_id,ahbab_id" }));
  if (removed.length) await must(db().from("event_ahbab").delete().eq("ahbab_id", id).in("event_id", removed));
  revalidatePath("/", "layout");
  redirect("/ahbab?saved=1");
}

export async function deleteAhbab(fd: FormData) {
  await requireUser();
  await must(db().from("ahbab").delete().eq("id", String(fd.get("id"))));
  revalidatePath("/ahbab");
}

function eventFields(fd: FormData) {
  const t = (k: string) => String(fd.get(k) || "").trim() || null;
  const start = String(fd.get("start_date") || "") || today();
  let end = String(fd.get("end_date") || "") || start;
  if (end < start) end = start;
  return {
    name: String(fd.get("name") || "").trim(), date: start, end_date: end,
    location: t("location"), speaker: t("speaker"), start_time: t("start_time"), end_time: t("end_time"), description: t("description"), notes: t("notes"),
  };
}

export async function createEvent(fd: FormData) {
  await requireUser();
  const f = eventFields(fd);
  if (!f.name) return;
  const data = await must(db().from("events").insert(f).select("id").single());
  revalidatePath("/events");
  redirect(`/events/${data.id}`);
}

export async function updateEvent(fd: FormData) {
  await requireUser();
  const id = String(fd.get("id"));
  const f = eventFields(fd);
  if (!f.name) return;
  await must(db().from("events").update(f).eq("id", id));
  revalidatePath("/", "layout");
  redirect(`/events/${id}`);
}

export async function setAssigned(eventId: string, ahbabId: string, assigned: boolean) {
  await requireUser();
  const q = db().from("event_ahbab");
  const { error } = assigned
    ? await q.upsert({ event_id: eventId, ahbab_id: ahbabId }, { onConflict: "event_id,ahbab_id" })
    : await q.delete().eq("event_id", eventId).eq("ahbab_id", ahbabId);
  return { ok: !error };
}

export async function deleteEvent(fd: FormData) {
  await requireUser();
  await must(db().from("events").delete().eq("id", String(fd.get("id"))));
  revalidatePath("/", "layout");
}

// One tap = one save. Present adds a row, un-ticking removes it.
export async function setPresent(eventId: string, ahbabId: string, date: string, present: boolean) {
  const u = await requireUser();
  const q = db().from("attendance");
  const { error } = present
    ? await q.upsert({ ahbab_id: ahbabId, event_id: eventId, date, status: "present", marked_by: u.name }, { onConflict: "event_id,ahbab_id,date" })
    : await q.delete().eq("event_id", eventId).eq("ahbab_id", ahbabId).eq("date", date);
  return { ok: !error };
}
