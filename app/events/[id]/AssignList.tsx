"use client";
import { useMemo, useState } from "react";
import { setAssigned } from "../../actions";

type A = { id: string; name: string; phone: string | null };

export default function AssignList({ eventId, ahbab, assignedIds }: { eventId: string; ahbab: A[]; assignedIds: string[] }) {
  const [on, setOn] = useState(() => new Set(assignedIds));
  const [q, setQ] = useState("");
  const [failed, setFailed] = useState(false);
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase(), digits = s.replace(/\D/g, "");
    if (!s) return ahbab;
    return ahbab.filter((a) => a.name.toLowerCase().includes(s) || (digits && (a.phone || "").replace(/\D/g, "").includes(digits)));
  }, [q, ahbab]);

  function toggle(id: string) {
    const next = !on.has(id);
    setFailed(false);
    setOn((p) => { const n = new Set(p); next ? n.add(id) : n.delete(id); return n; });
    setAssigned(eventId, id, next).then((r) => { if (!r.ok) throw 0; }).catch(() => {
      setFailed(true);
      setOn((p) => { const n = new Set(p); next ? n.delete(id) : n.add(id); return n; });
    });
  }
  return (
    <>
      <div className="sticky">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or WhatsApp number" style={{ width: "100%" }} autoComplete="off" />
        <div className="muted" style={{ marginTop: ".3rem" }}><b>{on.size}</b> in this event · {ahbab.length} Ahbab total</div>
        {failed && <div className="err">Could not save, please try again.</div>}
      </div>
      <div className="card" style={{ padding: 0 }}>
        {shown.map((a) => (
          <button key={a.id} onClick={() => toggle(a.id)} className={"arow" + (on.has(a.id) ? " on" : "")} aria-pressed={on.has(a.id)}>
            <span><span className="nm">{a.name}</span>{a.phone && <span className="muted"> {a.phone}</span>}</span>
            <span className="tick">{on.has(a.id) ? "✓ In event" : "Add"}</span>
          </button>
        ))}
        {!shown.length && <p style={{ padding: "1rem" }}>No ahbab found.</p>}
      </div>
    </>
  );
}
