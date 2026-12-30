import { findAhbab } from "@/lib/ahbab";
import { getSession } from "@/lib/auth";
import { AHBAB_COLUMNS } from "@/lib/exportAhbab";
import { readFilters } from "@/lib/filters";
import { download } from "@/lib/sheet";
import { today } from "@/lib/util";

export const dynamic = "force-dynamic";

// Downloads the checked Ahbab, or with none checked everyone matching the search and filters
// in the URL, from every page of the list.
export async function POST(req: Request) {
  if (!(await getSession())) return new Response(null, { status: 303, headers: { Location: "/login" } });
  const form = await req.formData();
  const ids = new Set(String(form.get("ids") || "").split(",").filter(Boolean));
  const inUrl = readFilters(Object.fromEntries(new URL(req.url).searchParams));
  const { found, events, eventIds } = await findAhbab(ids.size ? readFilters({}) : inUrl);
  const eventName = new Map(events.map((e) => [e.id, e.name]));
  const people = found.filter((a) => !ids.size || ids.has(a.id))
    .map((a) => ({ ...a, events: (eventIds.get(a.id) || []).map((id) => eventName.get(id) || "").filter(Boolean) }));
  return download(`ahbab-${today()}`, form.get("format") === "csv", "Ahbab", AHBAB_COLUMNS, people);
}
