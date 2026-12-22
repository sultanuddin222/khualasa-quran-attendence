"use client";
import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { deleteAhbab } from "../actions";

export type Row = { id: string; name: string; phone: string; age: string; address: string };

const NAMES_SHOWN = 10;

// `range` says which Ahbab are on screen; `back` is where Edit returns to.
export default function AhbabTable({ rows, range, back }: { rows: Row[]; range: string; back: string }) {
  const [ticked, setTicked] = useState<Set<string>>(() => new Set());
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  // A tick made before the page is interactive would be lost, so wait until it is.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const selected = rows.filter((r) => ticked.has(r.id));

  function toggle(id: string) {
    setNote(null);
    setTicked((p) => { const n = new Set(p); if (!n.delete(id)) n.add(id); return n; });
  }

  function remove() {
    const names = selected.slice(0, NAMES_SHOWN).map((r) => r.name).join("\n");
    const more = selected.length > NAMES_SHOWN ? `\n…and ${selected.length - NAMES_SHOWN} more` : "";
    if (!confirm(`Delete ${selected.length} Ahbab and all their attendance? This cannot be undone.\n\n${names}${more}`)) return;
    const ids = selected.map((r) => r.id);
    start(async () => {
      const { ok } = await deleteAhbab(ids);
      if (ok) setTicked(new Set());
      setNote(ok ? { ok, text: `✓ Deleted ${ids.length}` } : { ok, text: "Could not delete, please try again." });
    });
  }

  return (
    <>
      <div className="sticky" style={{ display: "flex", gap: ".8rem", alignItems: "center", flexWrap: "wrap" }}>
        <button type="button" className="btn danger" disabled={!selected.length || pending} onClick={remove}>
          {pending ? "Deleting…" : selected.length ? `Delete (${selected.length})` : "Delete"}
        </button>
        <span className="muted">{range}{selected.length ? ` · ${selected.length} ticked` : ". Tick Ahbab to delete them."}</span>
        {note && <span className={note.ok ? "ok" : "err"} role="status">{note.text}</span>}
      </div>
      <div className="card table-wrap"><table className="ahbab">
        <thead><tr><th /><th>Name</th><th>Mobile Number</th><th>Age</th><th>Address</th><th /></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td><label className="pick"><input type="checkbox" checked={ticked.has(r.id)} disabled={!ready || pending} onChange={() => toggle(r.id)} aria-label={`Tick ${r.name}`} /></label></td>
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
