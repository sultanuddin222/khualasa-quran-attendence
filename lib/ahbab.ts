import { all, db, must } from "./db";
import { passes, type FilterRow, type Filters } from "./filters";

// The Ahbab matching the filters, by name. The list and the export both use this, so they always agree.
export async function findAhbab(filters: Filters) {
  const [everyone, events, links] = await Promise.all([
    all<FilterRow>((f, t) => db().from("ahbab").select("id,name,phone,registered_on,details").order("name").order("id").range(f, t)),
    must(db().from("events").select("id,name,date").order("date", { ascending: false })),
    all((f, t) => db().from("event_ahbab").select("event_id,ahbab_id").order("event_id").order("ahbab_id").range(f, t)),
  ]);
  const eventIds = new Map<string, string[]>();
  links.forEach((l) => { const mine = eventIds.get(l.ahbab_id); if (mine) mine.push(l.event_id); else eventIds.set(l.ahbab_id, [l.event_id]); });
  return { found: everyone.filter((a) => passes(a, filters, eventIds)), total: everyone.length, events, eventIds };
}
