import { FIELDS } from "./fields";
import { matches } from "./search";

// Everything the Ahbab list can be narrowed by. Kept as text, exactly as in the URL; "" means not set.
export type Filters = { q: string; event: string; gender: string; ageMin: string; ageMax: string; from: string; to: string; address: string };

export const NO_EVENT = "none"; // the "Not in any event" choice
export const GENDERS = FIELDS.find((f) => f.key === "gender")?.options || [];

export function readFilters(p: Record<string, string | string[] | undefined>): Filters {
  const text = (k: string) => String((Array.isArray(p[k]) ? p[k][0] : p[k]) ?? "").trim();
  const only = (k: string, ok: RegExp) => (ok.test(text(k)) ? text(k) : "");
  return {
    q: text("q"),
    event: only("event", /^(none|[0-9a-f-]{36})$/),
    gender: GENDERS.includes(text("gender")) ? text("gender") : "",
    ageMin: only("ageMin", /^\d{1,3}$/),
    ageMax: only("ageMax", /^\d{1,3}$/),
    from: only("from", /^\d{4}-\d{2}-\d{2}$/),
    to: only("to", /^\d{4}-\d{2}-\d{2}$/),
    address: text("address"),
  };
}

export type FilterRow = { id: string; name: string; phone: string | null; registered_on: string; details: Record<string, string> | null };

// `eventIds` holds the events of each Ahbab, by Ahbab id.
export function passes(a: FilterRow, f: Filters, eventIds: Map<string, string[]>) {
  const d = a.details || {};
  if (!matches(a, f.q)) return false;
  if (f.event) {
    const mine = eventIds.get(a.id) || [];
    if (f.event === NO_EVENT ? mine.length : !mine.includes(f.event)) return false;
  }
  if (f.gender && d.gender !== f.gender) return false;
  if (f.ageMin || f.ageMax) {
    const age = d.age ? Number(d.age) : NaN;
    if (!(age >= Number(f.ageMin || 0) && age <= Number(f.ageMax || Infinity))) return false;
  }
  if (f.from && a.registered_on < f.from) return false;
  if (f.to && a.registered_on > f.to) return false;
  // Every word has to appear, in any order: "karachi gulzar" finds "Gulzar e Hijri, Karachi".
  const address = (d.address || "").toLowerCase();
  return f.address.toLowerCase().split(/\s+/).every((w) => address.includes(w));
}

// Short descriptions of the filters in use (the search box is not one of them).
export function describe(f: Filters, eventName: (id: string) => string) {
  const range = (a: string, b: string) => (a && b ? `${a} to ${b}` : a ? `from ${a}` : `up to ${b}`);
  return [
    f.event && (f.event === NO_EVENT ? "Not in any event" : `Event: ${eventName(f.event)}`),
    f.gender,
    (f.ageMin || f.ageMax) && `Age ${range(f.ageMin, f.ageMax)}`,
    (f.from || f.to) && `Registered ${range(f.from, f.to)}`,
    f.address && `Address: ${f.address}`,
  ].filter(Boolean) as string[];
}
