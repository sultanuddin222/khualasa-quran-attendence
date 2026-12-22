import { findAhbab } from "@/lib/ahbab";
import { requireUser } from "@/lib/auth";
import { readFilters } from "@/lib/filters";
import { listQuery, listUrl, PAGE_SIZES, readList, type UrlParams } from "@/lib/paging";
import { savedSize } from "@/lib/savedSize";
import AhbabTable from "./AhbabTable";
import Filters from "./Filters";
import Pager from "../Pager";
import SizePicker from "../SizePicker";

export const dynamic = "force-dynamic";

export default async function AhbabList({ searchParams }: { searchParams: Promise<UrlParams> }) {
  await requireUser();
  const sp = await searchParams;
  const asked = readList(sp, await savedSize());
  const { size } = asked;
  // Search and filters run over everyone; only the page being viewed is sent to the browser.
  const { found, total, events } = await findAhbab(asked);
  const pages = Math.max(1, Math.ceil(found.length / size));
  const place = { ...asked, page: Math.min(asked.page, pages) };
  const first = (place.page - 1) * size;
  const rows = found.slice(first, first + size).map((a) => ({
    id: a.id, name: a.name, phone: a.phone || "", age: a.details?.age || "", address: a.details?.address || "",
  }));
  const range = found.length > rows.length ? `${first + 1}–${first + rows.length} of ${found.length}` : `${found.length} shown`;
  const exportUrl = (format: string) => `/ahbab/export?format=${format}&${listQuery({ ...place, page: 1 })}`;
  return (
    <>
      <h1>Ahbab</h1>
      {sp.saved && <p className="ok">✓ Saved</p>}
      <Filters filters={readFilters(sp)} size={size} events={events} clearHref={listUrl({ ...readFilters({}), size, page: 1 })} />
      {found.length > 0 && (
        <nav className="pager" aria-label="Export">
          <span className="muted">{found.length === total ? `Export all ${total}` : `Export these ${found.length} of ${total}`}</span>
          <a href={exportUrl("xlsx")}>Excel</a>
          <a href={exportUrl("csv")}>CSV</a>
        </nav>
      )}
      <SizePicker size={size} hrefs={Object.fromEntries(PAGE_SIZES.map((n) => [n, listUrl({ ...place, size: n, page: 1 })]))} />
      {/* The key clears the ticks on another page, so Delete only ever removes Ahbab that are on screen. */}
      <AhbabTable key={listQuery(asked)} rows={rows} range={range} back={listQuery(place)} />
      <Pager page={place.page} pages={pages} href={(n) => listUrl({ ...place, page: n })} />
    </>
  );
}
