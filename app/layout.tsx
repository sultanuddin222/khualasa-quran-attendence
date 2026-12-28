import "./globals.css";
import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { logout } from "./actions";
import RegisterLink from "./RegisterLink";

export const metadata: Metadata = { title: "Khulasa Quran Attendance" };
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const s = await getSession();
  return (
    <html lang="en">
      <body>
        <header>
          <Link href="/" className="brand">Khulasa Quran Attendance</Link>
          {s && (
            <>
              <RegisterLink />
              <Link href="/">Dashboard</Link>
              <Link href="/events">Events</Link>
              <Link href="/attendance">Attendance</Link>
              <Link href="/ahbab">Ahbab</Link>
              <Link href="/settings">Settings</Link>
              <form action={logout}><button>Log out</button></form>
            </>
          )}
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
