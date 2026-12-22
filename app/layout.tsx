import "./globals.css";
import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { getT, URDU_ENABLED } from "@/lib/i18n";
import { logout, toggleLang } from "./actions";

export const metadata: Metadata = { title: "Khulasa Quran Attendance" };
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { lang, t } = await getT();
  const s = await getSession();
  return (
    <html lang={lang} dir={lang === "ur" ? "rtl" : "ltr"}>
      <body>
        <header>
          <span className="brand">{t("appName")}</span>
          {s && (
            <>
              <Link href="/">{t("dashboard")}</Link>
              <Link href="/attendance">{t("attendance")}</Link>
              <Link href="/students">{t("students")}</Link>
              <Link href="/classes">{t("classes")}</Link>
              <Link href="/reports">{t("reports")}</Link>
              {s.role === "admin" && <Link href="/teachers">{t("teachers")}</Link>}
            </>
          )}
          {URDU_ENABLED && <form action={toggleLang}><button>{t("language")}</button></form>}
          {s && <form action={logout}><button>{t("logout")}</button></form>}
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
