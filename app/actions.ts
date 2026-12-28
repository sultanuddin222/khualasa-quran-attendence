"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { timingSafeEqual } from "crypto";
import { findAhbab } from "@/lib/ahbab";
import { all, db, must } from "@/lib/db";
import { clearSession, requireUser, setSession } from "@/lib/auth";
import { typedDelete } from "@/lib/confirm";
import { FORM_FIELDS } from "@/lib/fields";
import { readFilters } from "@/lib/filters";
import { mobileKey } from "@/lib/mobile";
import { listQuery, readList } from "@/lib/paging";
import { isSetting } from "@/lib/settings";
import { today } from "@/lib/util";
import { welcomeLink, type Welcome } from "@/lib/whatsapp";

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
  for (const f of FORM_FIELDS) details[f.key] = String(fd.get(f.key) || "").trim();
  if (fd.get("no_phone")) details.phone = "";
  return { name: details.name, phone: details.phone, details, registered_on: details.registered_on };
}

function missing(f: ReturnType<typeof ahbabFields>, noPhone: boolean): AhbabFormError | undefined {
  if (!f.name) return { message: "Please enter a name." };
  if (noPhone && !f.details.address) return { message: "Please add the complete address, because there is no phone." };
  if (!noPhone && !f.phone) return { message: "Please enter a mobile number, or tick \"Don't have a phone\"." };
}

export type AhbabFormError = { message: string; existing?: { id: string; name: string } };
export type AhbabFormResult = AhbabFormError | { registered: string; present?: string; whatsapp?: Welcome };

const UNIQUE_VIOLATION = "23505";

function numberTaken(owner?: { id: string; name: string }): AhbabFormError {
  return owner
    ? { message: `This mobile number is already registered to ${owner.name}.`, existing: { id: owner.id, name: owner.name } }
    : { message: "This mobile number is already registered." };
}

const allNumbers = () => all((f, t) => db().from("ahbab").select("id,name,phone").order("id").range(f, t));

export async function registerAhbab(fd: FormData): Promise<AhbabFormResult | void> {
  const u = await requireUser();
  const f = ahbabFields(fd);
  const gap = missing(f, Boolean(fd.get("no_phone")));
  if (gap) return gap;
  const key = mobileKey(f.phone);
  const owner = async () => (key ? (await allNumbers()).find((a) => mobileKey(a.phone) === key) : undefined);
  const taken = await owner();
  if (taken) return numberTaken(taken);
  const events = fd.getAll("events").map(String);
  const registered_on = f.registered_on || today();
  // Registering inside an event: the date is one of its days, and they are marked Present for it, even if it is still to come.
  const within = events.find((e) => e === fd.get("within"));
  const event = within ? await must(db().from("events").select("id,name,date,end_date").eq("id", within).maybeSingle()) : null;
  if (within && !event) return { message: "This event was deleted by another admin." };
  if (event && (registered_on < event.date || registered_on > event.end_date)) {
    return { message: `The registration date has to be within ${event.name}: ${event.date} to ${event.end_date}.` };
  }
  const { data, error } = await db().from("ahbab").insert({ ...f, registered_on, registered_by: u.name }).select("id").single();
  // Two admins can save the same number at the same moment; the database lets only one through.
  if (error?.code === UNIQUE_VIOLATION) return numberTaken(await owner());
  if (error) throw new Error(`Database error: ${error.message}`);
  try {
    if (events.length) await must(db().from("event_ahbab").insert(events.map((event_id) => ({ event_id, ahbab_id: data.id }))));
    if (event) await must(db().from("attendance").insert({ ahbab_id: data.id, event_id: event.id, date: registered_on, status: "present", marked_by: u.name }));
  } catch (e) {
    await db().from("ahbab").delete().eq("id", data.id); // all or nothing, so trying again isn't refused as a taken number
    throw e;
  }
  revalidatePath("/", "layout");
  if (fd.get("another")) { // stay on the form for the next person
    const whatsapp = await welcomeLink(data.id).catch(() => undefined); // they are saved already, so this must not look like a failure
    return { registered: f.name, present: event ? `${event.name} on ${registered_on}` : undefined, whatsapp };
  }
  redirect(`/ahbab?saved=1&new=${data.id}`);
}

export async function updateAhbab(fd: FormData): Promise<AhbabFormError | void> {
  await requireUser();
  const id = String(fd.get("id"));
  const f = ahbabFields(fd);
  const gap = missing(f, Boolean(fd.get("no_phone")));
  if (gap) return gap;
  const key = mobileKey(f.phone);
  const people = key ? await allNumbers() : [];
  const other = () => people.find((a) => a.id !== id && mobileKey(a.phone) === key);
  // An unchanged number never blocks editing the other details.
  const changed = mobileKey(people.find((a) => a.id === id)?.phone) !== key;
  if (changed && other()) return numberTaken(other());
  const saved = await must(db().from("ahbab").select("registered_on,details").eq("id", id).maybeSingle());
  if (!saved) return { message: "This person was deleted by another admin." };
  // Answers that are no longer on the form are kept, and a cleared date keeps the old one.
  const registered_on = f.registered_on || saved.registered_on;
  const { error } = await db().from("ahbab").update({ ...f, registered_on, details: { ...saved.details, ...f.details, registered_on } }).eq("id", id);
  if (error?.code === UNIQUE_VIOLATION) return numberTaken((await allNumbers()).find((a) => a.id !== id && mobileKey(a.phone) === key));
  if (error) throw new Error(`Database error: ${error.message}`);
  // Apply only what this admin changed, so another admin's assignment made meanwhile is kept.
  const now = fd.getAll("events").map(String), was = fd.getAll("was").map(String);
  const added = now.filter((e) => !was.includes(e)), removed = was.filter((e) => !now.includes(e));
  if (added.length) await must(db().from("event_ahbab").upsert(added.map((event_id) => ({ event_id, ahbab_id: id })), { onConflict: "event_id,ahbab_id" }));
  if (removed.length) await must(db().from("event_ahbab").delete().eq("ahbab_id", id).in("event_id", removed));
  revalidatePath("/", "layout");
  // Back to the same search and page. Only known values are read, so this can't lead elsewhere.
  const back = listQuery(readList(Object.fromEntries(new URLSearchParams(String(fd.get("back") || "")))));
  redirect(`/ahbab?${back && `${back}&`}saved=1`);
}

// Everyone matching the search and filters, on every page of the list.
export async function matchingAhbab(query: string) {
  await requireUser();
  const { found } = await findAhbab(readFilters(Object.fromEntries(new URLSearchParams(query))));
  return found.map(({ id, name }) => ({ id, name }));
}

export async function deleteAhbab(ids: string[]) {
  await requireUser();
  let ok = true;
  // In batches, because the ids travel in the request URL.
  for (let i = 0; ok && i < ids.length; i += 100) {
    const { error } = await db().from("ahbab").delete().in("id", ids.slice(i, i + 100));
    ok = !error;
  }
  revalidatePath("/", "layout");
  return { ok };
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
  if (!typedDelete(fd.get("confirm"))) return;
  await must(db().from("events").delete().eq("id", String(fd.get("id"))));
  revalidatePath("/", "layout");
  redirect("/events?deleted=1");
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

export async function setSetting(key: string, on: boolean) {
  const u = await requireUser();
  if (!isSetting(key) || typeof on !== "boolean") return { ok: false };
  const { error } = await db().from("settings").upsert({ key, value: on, updated_by: u.name, updated_at: new Date().toISOString() }, { onConflict: "key" });
  revalidatePath("/", "layout");
  return { ok: !error };
}
