"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

// Opened while looking at an event (its page or its attendance), registration starts with that event ticked.
export default function RegisterLink() {
  const path = usePathname(), params = useSearchParams();
  const event = path.match(/^\/events\/([0-9a-f-]{36})/)?.[1] || (path === "/attendance" ? params.get("event") : null);
  return <Link href={event ? `/register?event=${encodeURIComponent(event)}` : "/register"}>+ New registration</Link>;
}
