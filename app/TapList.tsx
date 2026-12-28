"use client";
import { useMemo, useRef, useState } from "react";
import { matches } from "@/lib/search";
import Pager from "./Pager";
import SizePicker from "./SizePicker";

export type Person = { id: string; name: string; phone: string | null };

type Props = {
  people: Person[];
  onIds: string[]; // who is ticked to begin with
  savedSize: number;
  save: (id: string, on: boolean) => Promise<{ ok: boolean }>;
  labels: { on: string; off: string };
  summary: (ticked: number) => React.ReactNode;
  beside?: (person: Person) => React.ReactNode; // shown next to people who are ticked
};

// A searchable list of Ahbab where one tap ticks a person and saves at once.
// Search and the summary always cover everyone, whichever page is open.
export default function TapList({ people, onIds, savedSize, save, labels, summary, beside }: Props) {
  const [on, setOn] = useState(() => new Set(onIds));
  const [q, setQ] = useState("");
  const [size, setSize] = useState(savedSize);
  const [asked, setAsked] = useState(1);
  const [failed, setFailed] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  const found = useMemo(() => people.filter((a) => matches(a, q)), [q, people]);
  const pages = Math.max(1, Math.ceil(found.length / size));
  const page = Math.min(asked, pages);
  const first = (page - 1) * size;
  const rows = found.slice(first, first + size);

  const mark = (id: string, ticked: boolean) =>
    setOn((p) => { const n = new Set(p); if (ticked) n.add(id); else n.delete(id); return n; });

  function toggle(id: string) {
    const next = !on.has(id);
    setFailed(false);
    mark(id, next); // show it at once, undo it if the save fails
    save(id, next).then((r) => { if (!r.ok) throw 0; }).catch(() => { setFailed(true); mark(id, !next); });
  }

  return (
    <div ref={top}>
      <div className="sticky">
        <input type="search" value={q} onChange={(e) => { setQ(e.target.value); setAsked(1); }} placeholder="Search name or mobile number" style={{ width: "100%" }} autoComplete="off" />
        <div className="muted" style={{ marginTop: ".3rem" }}>
          {summary(on.size)}
          {rows.length < found.length ? ` · showing ${first + 1}–${first + rows.length} of ${found.length}` : q && ` · ${found.length} shown`}
        </div>
        {failed && <div className="err">Could not save, please try again.</div>}
      </div>
      <SizePicker size={size} onPick={(n) => { setSize(n); setAsked(1); }} />
      <div className="card" style={{ padding: 0 }}>
        {rows.map((a) => (
          <div key={a.id} className={"aline" + (on.has(a.id) ? " on" : "")}>
            <button onClick={() => toggle(a.id)} className={"arow" + (on.has(a.id) ? " on" : "")} aria-pressed={on.has(a.id)}>
              <span><span className="nm">{a.name}</span>{a.phone && <span className="muted"> {a.phone}</span>}</span>
              <span className="tick">{on.has(a.id) ? labels.on : labels.off}</span>
            </button>
            {on.has(a.id) && beside?.(a)}
          </div>
        ))}
        {!rows.length && <p style={{ padding: "1rem" }}>No ahbab found.</p>}
      </div>
      <Pager page={page} pages={pages} onPage={(n) => { setAsked(n); top.current?.scrollIntoView(); }} />
    </div>
  );
}
