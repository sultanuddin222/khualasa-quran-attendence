"use client";
import Link from "next/link";
import { useState, useSyncExternalStore, useTransition } from "react";
import { deleteAhbab, matchingAhbab } from "../actions";

export type Row = { id: string; name: string; phone: string; age: string; address: string };

const NAMES_SHOWN = 10;
const never = () => () => {};

type Props = {
  rows: Row[]; // the page on screen
  found: number; // how many match the search and filters, on all pages
  range: string; // which of them are on screen
  query: string; // the search and filters, for the export and for checking everyone
  back: string; // where Edit returns to
};

export default function AhbabTable({ rows, found, range, query, back }: Props) {
  const [checked, setChecked] = useState<Map<string, string>>(() => new Map()); // id to name
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  // A check made before the page is interactive would be lost, so wait until it is.
  const ready = useSyncExternalStore(never, () => true, () => false);
  const n = checked.size;
  const onPage = rows.filter((r) => checked.has(r.id)).length;
  const wholePage = rows.length > 0 && onPage === rows.length;
  const elsewhere = n - onPage;

  function change(next: Map<string, string>) {
    setNote(null);
    setChecked(next);
  }
  function toggle(r: Row) {
    const next = new Map(checked);
    if (!next.delete(r.id)) next.set(r.id, r.name);
    change(next);
  }
  const checkPage = () => change(new Map(wholePage ? [] : rows.map((r) => [r.id, r.name])));
  const checkEveryone = () => start(async () => change(new Map((await matchingAhbab(query)).map((a) => [a.id, a.name]))));

  function sure() {
    const names = [...checked.values()];
    const list = names.slice(0, NAMES_SHOWN).join("\n") + (n > NAMES_SHOWN ? `\n…and ${n - NAMES_SHOWN} more` : "");
    const text = `Delete ${n} Ahbab and all their attendance? This cannot be undone.`;
    // People who can't be seen are included, so a quick OK is not enough.
    if (elsewhere) return prompt(`${text}\n\n${elsewhere} of them are on other pages. To delete all ${n}, type ${n} here:`)?.trim() === String(n);
    return confirm(`${text}\n\n${list}`);
  }
  function remove() {
    if (!sure()) return;
    start(async () => {
      const { ok } = await deleteAhbab([...checked.keys()]);
      setChecked(new Map());
      setNote(ok ? { ok, text: `✓ Deleted ${n}` } : { ok, text: "Could not delete everyone. Please check the list and try again." });
    });
  }

  return (
    <>
      <div className="sticky">
        <form className="pager" method="post" action={`/ahbab/export?${query}`}>
          <label className="pick all">
            <input type="checkbox" checked={wholePage} disabled={!ready || pending || !rows.length} onChange={checkPage}
              ref={(el) => { if (el) el.indeterminate = n > 0 && !wholePage; }} />
            Check all
          </label>
          <input type="hidden" name="ids" value={[...checked.keys()].join(",")} />
          <button name="format" value="xlsx" disabled={!found || pending}>Excel</button>
          <button name="format" value="csv" disabled={!found || pending}>CSV</button>
          <button type="button" className="btn danger" disabled={!n || pending} onClick={remove}>Delete{n > 0 && ` (${n})`}</button>
        </form>
        <div className="muted">
          {n ? <><b>{n} checked.</b> Excel, CSV and Delete are for {n === 1 ? "this person" : `these ${n}`} only.</>
            : found ? `${range}. Excel and CSV will have ${found > rows.length ? `all ${found}, from every page` : found === 1 ? "this person" : `all ${found}`}.` : range}
          {wholePage && n < found && <> <button type="button" className="link" disabled={pending} onClick={checkEveryone}>Check all {found}, on every page</button></>}
        </div>
        {note && <div className={note.ok ? "ok" : "err"} role="status">{note.text}</div>}
      </div>
      <div className="card table-wrap"><table className="ahbab">
        <thead><tr><th /><th>Name</th><th>Mobile Number</th><th>Age</th><th>Address</th><th /></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td><label className="pick"><input type="checkbox" checked={checked.has(r.id)} disabled={!ready || pending} onChange={() => toggle(r)} aria-label={`Check ${r.name}`} /></label></td>
              <td className="nm">{r.name}</td>
              <td className="num">{r.phone || "—"}</td>
              <td data-label="Age ">{r.age || "—"}</td>
              <td>{r.address || "—"}</td>
              <td><Link className="btn-link" href={`/ahbab/${r.id}${back && `?${back}`}`} aria-label={`Edit ${r.name}`}>Edit</Link></td>
            </tr>
          ))}
          {!rows.length && <tr className="empty"><td colSpan={6}>No ahbab found.</td></tr>}
        </tbody>
      </table></div>
    </>
  );
}
