"use client";
import Link from "next/link";
import { PAGE_SIZE_COOKIE, PAGE_SIZES } from "@/lib/paging";

// Give `hrefs` when the page size lives in the URL, or `onPick` when it lives in the page.
export default function SizePicker({ size, hrefs, onPick }: { size: number; hrefs?: Record<number, string>; onPick?: (n: number) => void }) {
  function pick(n: number) {
    document.cookie = `${PAGE_SIZE_COOKIE}=${n}; path=/; max-age=31536000; samesite=lax`;
    onPick?.(n);
  }
  return (
    <nav className="pager" aria-label="Ahbab per page">
      <span className="muted">Per page</span>
      {PAGE_SIZES.map((n) => n === size
        ? <span key={n} className="here" aria-current="true">{n}</span>
        : hrefs
          ? <Link key={n} href={hrefs[n]} onClick={() => pick(n)} aria-label={`Show ${n} per page`}>{n}</Link>
          : <button key={n} type="button" onClick={() => pick(n)} aria-label={`Show ${n} per page`}>{n}</button>)}
    </nav>
  );
}
