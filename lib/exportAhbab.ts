import writeExcelFile from "write-excel-file/node";
import { FIELDS } from "./fields";
import type { FilterRow } from "./filters";
import { mobileKey } from "./mobile";

type Person = FilterRow & { events: string[] };
type Column = { header: string; width: number; value: (a: Person) => string; type?: "number" | "date" };

const WIDTHS: Record<string, number> = { name: 28, phone: 20, address: 40, heard_from: 28 };

// Every registration question, in the form's order, then the events.
const COLUMNS: Column[] = [
  ...FIELDS.filter((f) => f.key !== "registered_on").map((f): Column => ({
    header: f.label,
    width: WIDTHS[f.key] || 10,
    type: f.type === "number" ? "number" : undefined,
    value: (a) => (f.key === "name" ? a.name : f.key === "phone" ? a.phone || "" : a.details?.[f.key] || ""),
  })),
  { header: "Registration date", width: 18, type: "date", value: (a) => a.registered_on },
  { header: "Events", width: 40, value: (a) => a.events.join(", ") },
];

export async function toXlsx(people: Person[]): Promise<Buffer> {
  const cell = (c: Column, v: string) => {
    if (!v) return null;
    if (c.type === "number" && Number.isFinite(Number(v))) return { type: Number, value: Number(v) };
    if (c.type === "date") return { type: Date, value: new Date(`${v}T00:00:00Z`), format: "yyyy-mm-dd" };
    return { type: String, value: v }; // a text cell, so 0300… keeps its 0 and nothing runs as a formula
  };
  const rows = [
    COLUMNS.map((c) => ({ type: String, value: c.header, fontWeight: "bold" as const })),
    ...people.map((a) => COLUMNS.map((c) => cell(c, c.value(a)))),
  ];
  return writeExcelFile(rows, { sheet: "Ahbab", columns: COLUMNS.map((c) => ({ width: c.width })), stickyRowsCount: 1 }).toBuffer();
}

// A CSV has no text cells, so Excel would turn 03001234567 into 3001234567. Written as
// 0300-1234567 it is left alone. A value Excel could run as a formula, or another number it
// would shorten, gets a leading apostrophe.
function csvPhone(phone: string) {
  const key = mobileKey(phone);
  return /^3\d{9}$/.test(key) ? `0${key.slice(0, 3)}-${key.slice(3)}` : phone;
}
const safe = (v: string) => (/^[=+\-@\t\r]./s.test(v) || /^0\d+$/.test(v) ? `'${v}` : v);

export function toCsv(people: Person[]): string {
  const line = (cells: string[]) => cells.map((v) => (/[",\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)).join(",");
  const phone = COLUMNS.findIndex((c) => c.header === FIELDS.find((f) => f.key === "phone")?.label);
  return "\ufeff" + [ // the mark tells Excel this is UTF-8, so Urdu names stay readable
    line(COLUMNS.map((c) => c.header)),
    ...people.map((a) => line(COLUMNS.map((c, i) => safe(i === phone ? csvPhone(c.value(a)) : c.value(a))))),
  ].join("\r\n") + "\r\n";
}
