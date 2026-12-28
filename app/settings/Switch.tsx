"use client";
import { useState, useTransition } from "react";
import { setSetting } from "../actions";

type Props = { name: string; label: string; help: string; on: boolean };

// One tap = one save, like the attendance list.
export default function Switch({ name, label, help, on: saved }: Props) {
  const [on, setOn] = useState(saved);
  const [note, setNote] = useState<"saved" | "failed" | null>(null);
  const [pending, start] = useTransition();

  function change() {
    const next = !on;
    setOn(next);
    setNote(null);
    start(async () => {
      const ok = await setSetting(name, next).then((r) => r.ok, () => false);
      if (!ok) setOn(!next);
      setNote(ok ? "saved" : "failed");
    });
  }

  return (
    <div className="card setting">
      <div>
        <strong id={`${name}-label`}>{label}</strong>
        <div className="muted">{help}</div>
        <div role="status">
          {note === "saved" && <span className="ok">✓ Saved. This is now {on ? "on" : "off"} for all admins.</span>}
          {note === "failed" && <span className="err">Could not save, please try again.</span>}
        </div>
      </div>
      <button type="button" role="switch" aria-checked={on} aria-labelledby={`${name}-label`} className="switch" disabled={pending} onClick={change}>{on ? "On" : "Off"}</button>
    </div>
  );
}
