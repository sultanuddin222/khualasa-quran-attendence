import { FIELDS } from "./fields";
import type { FilterRow } from "./filters";
import type { Column } from "./sheet";

type Person = FilterRow & { events: string[] };

const WIDTHS: Record<string, number> = { name: 28, phone: 20, address: 40, heard_from: 28 };

// Every registration question, in the order of lib/fields.ts, then the events.
export const AHBAB_COLUMNS: Column<Person>[] = [
  ...FIELDS.filter((f) => f.key !== "registered_on").map((f): Column<Person> => ({
    header: f.label,
    width: WIDTHS[f.key] || 10,
    type: f.type === "number" ? "number" : f.key === "phone" ? "phone" : undefined,
    value: (a) => (f.key === "name" ? a.name : f.key === "phone" ? a.phone || "" : a.details?.[f.key] || ""),
  })),
  { header: "Registration date", width: 18, type: "date", value: (a) => a.registered_on },
  { header: "Events", width: 40, value: (a) => a.events.join(", ") },
];
