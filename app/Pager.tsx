import Link from "next/link";
import { pageNumbers } from "@/lib/paging";

// Give `href` when the page number lives in the URL, or `onPage` when it lives in the page.
type Props = { page: number; pages: number; href?: (n: number) => string; onPage?: (n: number) => void };

export default function Pager({ page, pages, href, onPage }: Props) {
  if (pages < 2) return null;
  const go = (n: number, text: string, label?: string) => href
    ? <Link key={text} href={href(n)} aria-label={label}>{text}</Link>
    : <button key={text} type="button" onClick={() => onPage?.(n)} aria-label={label}>{text}</button>;
  return (
    <nav className="pager" aria-label="Pages">
      {page > 1 ? go(page - 1, "Previous") : <span className="off">Previous</span>}
      {pageNumbers(page, pages).map((n, i) =>
        n === 0 ? <span key={`gap${i}`} className="gap">…</span>
          : n === page ? <span key={n} className="here" aria-current="page">{n}</span>
          : go(n, String(n), `Page ${n}`))}
      {page < pages ? go(page + 1, "Next") : <span className="off">Next</span>}
    </nav>
  );
}
