import { cookies } from "next/headers";

export type Lang = "en" | "ur";

const dict = {
  en: {
    appName: "Khulasa Quran Attendance", dashboard: "Dashboard", classes: "Classes", students: "Students",
    attendance: "Attendance", reports: "Reports", teachers: "Teachers", logout: "Log out", login: "Log in",
    username: "Username", password: "Password", name: "Name", fatherName: "Father's name", phone: "Phone",
    class: "Class", teacher: "Teacher", add: "Add", delete: "Delete", save: "Save", date: "Date", load: "Load",
    present: "Present", absent: "Absent", late: "Late", leave: "Leave", all: "All", none: "None",
    role: "Role", admin: "Admin", from: "From", to: "To", total: "Total", percent: "Attendance %",
    downloadCsv: "Download CSV", markAllPresent: "Mark all present", saved: "Saved", noStudents: "No students yet.",
    invalid: "Invalid username or password.", todayPresent: "Present today", todayAbsent: "Absent today",
    unmarked: "Not marked", language: "اردو", newPassword: "Password", pickClass: "Select a class",
  },
  ur: {
    appName: "خلاصہ قرآن حاضری", dashboard: "ڈیش بورڈ", classes: "کلاسیں", students: "طلبہ",
    attendance: "حاضری", reports: "رپورٹس", teachers: "اساتذہ", logout: "لاگ آؤٹ", login: "لاگ ان",
    username: "صارف نام", password: "پاس ورڈ", name: "نام", fatherName: "والد کا نام", phone: "فون",
    class: "کلاس", teacher: "استاد", add: "شامل کریں", delete: "حذف", save: "محفوظ کریں", date: "تاریخ", load: "کھولیں",
    present: "حاضر", absent: "غیر حاضر", late: "تاخیر", leave: "رخصت", all: "سب", none: "کوئی نہیں",
    role: "کردار", admin: "منتظم", from: "از", to: "تا", total: "کل", percent: "حاضری فیصد",
    downloadCsv: "CSV ڈاؤن لوڈ", markAllPresent: "سب حاضر", saved: "محفوظ ہو گیا", noStudents: "ابھی کوئی طالب علم نہیں۔",
    invalid: "غلط صارف نام یا پاس ورڈ۔", todayPresent: "آج حاضر", todayAbsent: "آج غیر حاضر",
    unmarked: "نشان زد نہیں", language: "English", newPassword: "پاس ورڈ", pickClass: "کلاس منتخب کریں",
  },
};
export type Key = keyof typeof dict.en;

// Urdu is switched off for now. Set to true to bring back Urdu and the header toggle.
export const URDU_ENABLED = false;

export async function getLang(): Promise<Lang> {
  if (!URDU_ENABLED) return "en";
  return (await cookies()).get("lang")?.value === "ur" ? "ur" : "en";
}

export async function getT() {
  const lang = await getLang();
  return { lang, t: (k: Key) => dict[lang][k] };
}
