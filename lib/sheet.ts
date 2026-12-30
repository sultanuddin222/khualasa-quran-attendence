import writeExcelFile from "write-excel-file/node";
import { mobileKey } from "./mobile";

export type Column<T> = { header: string; width: number; value: (row: T) => string; type?: "number" | "date" | "phone" };

export async function toXlsx<T>(sheet: string, columns: Column<T>[], people: T[]): Promise<Buffer> {
  const cell = (c: Column<T>, v: string) => {
    if (!v) return null;
    if (c.type === "number" && Number.isFinite(Number(v))) return { type: Number, value: Number(v) };
    if (c.type === "date") return { type: Date, value: new Date(`${v}T00:00:00Z`), format: "yyyy-mm-dd" };
    return { type: String, value: v }; // a text cell, so 0300… keeps its 0 and nothing runs as a formula
  };
  const rows = [
    columns.map((c) => ({ type: String, value: c.header, fontWeight: "bold" as const })),
    ...people.map((a) => columns.map((c) => cell(c, c.value(a)))),
  ];
  return writeExcelFile(rows, { sheet, columns: columns.map((c) => ({ width: c.width })), stickyRowsCount: 1 }).toBuffer();
}

// A CSV has no text cells, so Excel would turn 03001234567 into 3001234567. Written as
// 0300-1234567 it is left alone. A value Excel could run as a formula, or another number it
// would shorten, gets a leading apostrophe.
function csvPhone(phone: string) {
  const key = mobileKey(phone);
  return /^3\d{9}$/.test(key) ? `0${key.slice(0, 3)}-${key.slice(3)}` : phone;
}
const safe = (v: string) => (/^[=+\-@\t\r]./s.test(v) || /^0\d+$/.test(v) ? `'${v}` : v);

export function toCsv<T>(columns: Column<T>[], people: T[]): string {
  const line = (cells: string[]) => cells.map((v) => (/[",\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)).join(",");
  return "\ufeff" + [ // the mark tells Excel this is UTF-8, so Urdu names stay readable
    line(columns.map((c) => c.header)),
    ...people.map((a) => line(columns.map((c) => safe(c.type === "phone" ? csvPhone(c.value(a)) : c.value(a))))),
  ].join("\r\n") + "\r\n";
}

// The file as a download. `name` is without the extension, in plain letters.
export async function download<T>(name: string, csv: boolean, sheet: string, columns: Column<T>[], people: T[]) {
  const body = csv ? toCsv(columns, people) : new Uint8Array(await toXlsx(sheet, columns, people));
  return new Response(body, {
    headers: {
      "Content-Type": csv ? "text/csv; charset=utf-8" : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${name}.${csv ? "csv" : "xlsx"}"`,
      "Cache-Control": "no-store",
    },
  });
}
