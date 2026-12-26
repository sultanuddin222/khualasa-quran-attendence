import { findAhbab } from "@/lib/ahbab";
import { getSession } from "@/lib/auth";
import { toCsv, toXlsx } from "@/lib/exportAhbab";
import { readFilters } from "@/lib/filters";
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
  const csv = form.get("format") === "csv";
  const body = csv ? toCsv(people) : new Uint8Array(await toXlsx(people));
  return new Response(body, {
    headers: {
      "Content-Type": csv ? "text/csv; charset=utf-8" : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="ahbab-${today()}.${csv ? "csv" : "xlsx"}"`,
      "Cache-Control": "no-store",
    },
  });
}
