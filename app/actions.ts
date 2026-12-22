"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { timingSafeEqual } from "crypto";
import { db } from "@/lib/db";
import { clearSession, requireUser, setSession } from "@/lib/auth";
import { FIELDS } from "@/lib/fields";
import { STATUSES, today } from "@/lib/util";

export async function logout() {
  await clearSession();
  redirect("/login");
}

const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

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

export async function registerAhbab(fd: FormData) {
  const u = await requireUser();
  const details: Record<string, string> = {};
  for (const f of FIELDS) details[f.key] = String(fd.get(f.key) || "").trim();
  if (!details.name) return;
  await db().from("ahbab").insert({ name: details.name, phone: details.phone || null, details, registered_on: details.registered_on || today(), registered_by: u.name });
  revalidatePath("/", "layout");
  redirect("/ahbab?added=1");
}

export async function deleteAhbab(fd: FormData) {
  await requireUser();
  await db().from("ahbab").delete().eq("id", String(fd.get("id")));
  revalidatePath("/ahbab");
}

export async function createEvent(fd: FormData) {
  await requireUser();
  const name = String(fd.get("name") || "").trim();
  const date = String(fd.get("date") || "") || today();
  if (!name) return;
  const { data } = await db().from("events").insert({ name, date }).select("id").single();
  revalidatePath("/events");
  redirect(data ? `/attendance?event=${data.id}` : "/events");
}

export async function deleteEvent(fd: FormData) {
  await requireUser();
  await db().from("events").delete().eq("id", String(fd.get("id")));
  revalidatePath("/", "layout");
}

export async function saveAttendance(fd: FormData) {
  const u = await requireUser();
  const event = String(fd.get("event"));
  const rows = [...fd.entries()]
    .filter(([k, v]) => k.startsWith("st_") && (STATUSES as readonly string[]).includes(String(v)))
    .map(([k, v]) => ({ ahbab_id: k.slice(3), event_id: event, status: String(v), marked_by: u.name }));
  if (rows.length) await db().from("attendance").upsert(rows, { onConflict: "event_id,ahbab_id" });
  revalidatePath("/", "layout");
  redirect(`/attendance?event=${event}&q=${encodeURIComponent(String(fd.get("q") || ""))}&saved=1`);
}
