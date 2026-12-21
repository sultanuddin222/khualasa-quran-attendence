"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { clearSession, requireUser, setSession } from "@/lib/auth";
import { STATUSES } from "@/lib/util";

export async function toggleLang() {
  const c = await cookies();
  c.set("lang", c.get("lang")?.value === "ur" ? "en" : "ur", { path: "/", maxAge: 31536000 });
  revalidatePath("/", "layout");
}

export async function logout() {
  await clearSession();
  redirect("/login");
}

export async function login(_: unknown, fd: FormData) {
  const username = String(fd.get("username") || "").trim();
  const password = String(fd.get("password") || "");
  const au = process.env.ADMIN_USERNAME, ap = process.env.ADMIN_PASSWORD;
  if (au && ap && username === au && password === ap) {
    await setSession({ id: "env-admin", name: "Admin", role: "admin" });
    redirect("/");
  }
  const { data } = await db().from("app_users").select("*").eq("username", username).maybeSingle();
  if (!data || !(await bcrypt.compare(password, data.password_hash))) return { error: true };
  await setSession({ id: data.id, name: data.name, role: data.role });
  redirect("/");
}

const s = (fd: FormData, k: string) => String(fd.get(k) || "").trim() || null;

export async function addClass(fd: FormData) {
  await requireUser(true);
  const name = s(fd, "name");
  if (!name) return;
  await db().from("classes").insert({ name, teacher_id: s(fd, "teacher_id") });
  revalidatePath("/classes");
}
export async function deleteClass(fd: FormData) {
  await requireUser(true);
  await db().from("classes").delete().eq("id", String(fd.get("id")));
  revalidatePath("/classes");
}

export async function addStudent(fd: FormData) {
  await requireUser();
  const name = s(fd, "name");
  if (!name) return;
  await db().from("students").insert({ name, father_name: s(fd, "father_name"), phone: s(fd, "phone"), class_id: s(fd, "class_id") });
  revalidatePath("/students");
}
export async function deleteStudent(fd: FormData) {
  await requireUser(true);
  await db().from("students").delete().eq("id", String(fd.get("id")));
  revalidatePath("/students");
}

export async function addTeacher(fd: FormData) {
  await requireUser(true);
  const name = s(fd, "name"), username = s(fd, "username"), password = String(fd.get("password") || "");
  if (!name || !username || password.length < 6) return;
  const role = fd.get("role") === "admin" ? "admin" : "teacher";
  await db().from("app_users").insert({ name, username, role, password_hash: await bcrypt.hash(password, 10) });
  revalidatePath("/teachers");
}
export async function deleteTeacher(fd: FormData) {
  await requireUser(true);
  await db().from("app_users").delete().eq("id", String(fd.get("id")));
  revalidatePath("/teachers");
}

export async function saveAttendance(fd: FormData) {
  const u = await requireUser();
  const date = String(fd.get("date"));
  const rows = [...fd.entries()]
    .filter(([k, v]) => k.startsWith("st_") && (STATUSES as readonly string[]).includes(String(v)))
    .map(([k, v]) => ({ student_id: k.slice(3), date, status: String(v), marked_by: u.name }));
  if (rows.length) await db().from("attendance").upsert(rows, { onConflict: "student_id,date" });
  revalidatePath("/attendance");
  redirect(`/attendance?class=${fd.get("class")}&date=${date}&saved=1`);
}
