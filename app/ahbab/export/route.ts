import { findAhbab } from "@/lib/ahbab";
import { requireUser } from "@/lib/auth";
import { toCsv, toXlsx } from "@/lib/exportAhbab";
import { readFilters } from "@/lib/filters";
import { today } from "@/lib/util";

export const dynamic = "force-dynamic";

// Downloads everyone matching the filters in the URL, whichever page of the list is open.
export async function GET(req: Request) {
  await requireUser();
  const params = Object.fromEntries(new URL(req.url).searchParams);
  const { found, events, eventIds } = await findAhbab(readFilters(params));
  const eventName = new Map(events.map((e) => [e.id, e.name]));
  const people = found.map((a) => ({ ...a, events: (eventIds.get(a.id) || []).map((id) => eventName.get(id) || "").filter(Boolean) }));
  const csv = params.format === "csv";
  const body = csv ? toCsv(people) : new Uint8Array(await toXlsx(people));
  return new Response(body, {
    headers: {
      "Content-Type": csv ? "text/csv; charset=utf-8" : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="ahbab-${today()}.${csv ? "csv" : "xlsx"}"`,
      "Cache-Control": "no-store",
    },
  });
}
