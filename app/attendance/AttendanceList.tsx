"use client";
import { useMemo, useState } from "react";
import { setPresent } from "../actions";

type A = { id: string; name: string; phone: string | null };

export default function AttendanceList({ eventId, day, ahbab, presentIds }: { eventId: string; day: string; ahbab: A[]; presentIds: string[] }) {
  const [present, setPresentSet] = useState(() => new Set(presentIds));
  const [q, setQ] = useState("");
  const [failed, setFailed] = useState(false);

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return ahbab;
    const digits = s.replace(/\D/g, "");
    return ahbab.filter((a) => a.name.toLowerCase().includes(s) || (digits && (a.phone || "").replace(/\D/g, "").includes(digits)));
  }, [q, ahbab]);

  function toggle(id: string) {
    const next = !present.has(id);
    setFailed(false);
    setPresentSet((p) => { const n = new Set(p); next ? n.add(id) : n.delete(id); return n; }); // optimistic
    setPresent(eventId, id, day, next).then((r) => { if (!r.ok) throw 0; }).catch(() => {
      setFailed(true);
      setPresentSet((p) => { const n = new Set(p); next ? n.delete(id) : n.add(id); return n; }); // roll back
    });
  }

  return (
    <>
      <div className="sticky">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or WhatsApp number" style={{ width: "100%" }} autoComplete="off" />
        <div className="muted" style={{ marginTop: ".3rem" }}><b>{present.size}</b> present · {ahbab.length} total{q && ` · ${shown.length} shown`}</div>
        {failed && <div className="err">Could not save, please try again.</div>}
      </div>
      <div className="card" style={{ padding: 0 }}>
        {shown.map((a) => {
          const on = present.has(a.id);
          return (
            <button key={a.id} onClick={() => toggle(a.id)} className={"arow" + (on ? " on" : "")} aria-pressed={on}>
              <span><span className="nm">{a.name}</span>{a.phone && <span className="muted"> {a.phone}</span>}</span>
              <span className="tick">{on ? "✓ Present" : "Present"}</span>
            </button>
          );
        })}
        {!shown.length && <p style={{ padding: "1rem" }}>No ahbab found.</p>}
      </div>
    </>
  );
}
