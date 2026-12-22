import Link from "next/link";
import { all, db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { listQuery, listUrl, PAGE_SIZES, readList, type ListParams } from "@/lib/paging";
import { savedSize } from "@/lib/savedSize";
import { matches } from "@/lib/search";
import AhbabTable from "./AhbabTable";
import Pager from "../Pager";
import SizePicker from "../SizePicker";

export const dynamic = "force-dynamic";

export default async function AhbabList({ searchParams }: { searchParams: Promise<ListParams & { saved?: string }> }) {
  await requireUser();
  const sp = await searchParams;
  const { q, size, page: asked } = readList(sp, await savedSize());
  // Search runs over everyone; only the page being viewed is sent to the browser.
  const everyone = await all((f, t) => db().from("ahbab").select("id,name,phone,details").order("name").order("id").range(f, t));
  const found = everyone.filter((a) => matches(a, q));
  const pages = Math.max(1, Math.ceil(found.length / size));
  const page = Math.min(asked, pages);
  const first = (page - 1) * size;
  const rows = found.slice(first, first + size).map((a) => ({
    id: a.id, name: a.name, phone: a.phone || "", age: a.details?.age || "", address: a.details?.address || "",
  }));
  const range = found.length > rows.length ? `${first + 1}–${first + rows.length} of ${found.length}` : `${found.length} shown`;
  return (
    <>
      <h1>Ahbab</h1>
      {sp.saved && <p className="ok">✓ Saved</p>}
      <form className="card row" method="get">
        <label>Search by name or mobile number<input name="q" defaultValue={q} /></label>
        <input type="hidden" name="size" value={size} />
        <button className="btn">Search</button>
        {q && <Link href={listUrl({ q: "", size, page: 1 })}>Clear</Link>}
      </form>
      <SizePicker size={size} hrefs={Object.fromEntries(PAGE_SIZES.map((n) => [n, listUrl({ q, size: n, page: 1 })]))} />
      {/* The key clears the ticks on another page, so Delete only ever removes Ahbab that are on screen. */}
      <AhbabTable key={`${q}|${size}|${asked}`} rows={rows} range={range} back={listQuery({ q, size, page })} />
      <Pager page={page} pages={pages} href={(n) => listUrl({ q, size, page: n })} />
    </>
  );
}
