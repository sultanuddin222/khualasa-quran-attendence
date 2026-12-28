import { findAhbab } from "@/lib/ahbab";
import { requireUser } from "@/lib/auth";
import { readFilters } from "@/lib/filters";
import { listQuery, listUrl, PAGE_SIZES, readList, type UrlParams } from "@/lib/paging";
import { savedSize } from "@/lib/savedSize";
import { welcomeLink } from "@/lib/whatsapp";
import AhbabTable from "./AhbabTable";
import Filters from "./Filters";
import Pager from "../Pager";
import ScrollTop from "./ScrollTop";
import SizePicker from "../SizePicker";
import WhatsAppButton from "./WhatsAppButton";

export const dynamic = "force-dynamic";

export default async function AhbabList({ searchParams }: { searchParams: Promise<UrlParams> }) {
  await requireUser();
  const sp = await searchParams;
  const asked = readList(sp, await savedSize());
  const { size } = asked;
  const added = [sp.new].flat()[0]; // the person who was just registered
  const whatsapp = added && /^[0-9a-f-]{36}$/.test(added) ? await welcomeLink(added) : undefined;
  // Search and filters run over everyone; only the page being viewed is sent to the browser.
  const { found, events } = await findAhbab(asked);
  const pages = Math.max(1, Math.ceil(found.length / size));
  const place = { ...asked, page: Math.min(asked.page, pages) };
  const first = (place.page - 1) * size;
  const rows = found.slice(first, first + size).map((a) => ({
    id: a.id, name: a.name, phone: a.phone || "", age: a.details?.age || "", address: a.details?.address || "",
  }));
  const range = found.length > rows.length ? `${first + 1}–${first + rows.length} of ${found.length}` : `${found.length} shown`;
  return (
    <>
      <h1>Ahbab</h1>
      {sp.saved && <p className="ok">✓ Saved</p>}
      {added && <ScrollTop key={added} />}
      {whatsapp && <p><WhatsAppButton to={whatsapp} /></p>}
      <Filters filters={readFilters(sp)} size={size} events={events.map(({ id, name }) => ({ id, name }))} clearHref={listUrl({ ...readFilters({}), size, page: 1 })} />
      <SizePicker size={size} hrefs={Object.fromEntries(PAGE_SIZES.map((n) => [n, listUrl({ ...place, size: n, page: 1 })]))} />
      {/* The key clears the checks when the search or page changes, so none are left on people who are out of sight. */}
      <AhbabTable key={listQuery(asked)} rows={rows} found={found.length} range={range} query={listQuery({ ...place, page: 1 })} back={listQuery(place)} />
      <Pager page={place.page} pages={pages} href={(n) => listUrl({ ...place, page: n })} />
    </>
  );
}
