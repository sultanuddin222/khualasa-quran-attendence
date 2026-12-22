import Link from "next/link";
import { listUrl, pageNumbers } from "@/lib/paging";

export default function Pager({ q, size, page, pages }: { q: string; size: number; page: number; pages: number }) {
  if (pages < 2) return null;
  const to = (n: number) => listUrl({ q, size, page: n });
  return (
    <nav className="pager" aria-label="Pages">
      {page > 1 ? <Link href={to(page - 1)}>Previous</Link> : <span className="off">Previous</span>}
      {pageNumbers(page, pages).map((n, i) =>
        n === 0 ? <span key={`gap${i}`} className="gap">…</span>
          : n === page ? <span key={n} className="here" aria-current="page">{n}</span>
          : <Link key={n} href={to(n)} aria-label={`Page ${n}`}>{n}</Link>)}
      {page < pages ? <Link href={to(page + 1)}>Next</Link> : <span className="off">Next</span>}
    </nav>
  );
}
