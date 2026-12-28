"use client";
import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import type { AhbabFormResult } from "../actions";
import WhatsAppButton from "./WhatsAppButton";

// The next person usually comes to the same event on the same day, so these stay filled in.
const KEEP = ["events", "registered_on"];

// Submits without resetting the form, so nothing typed is lost when a number is refused.
// `another` adds a second button that saves and leaves the form open for the next person.
export default function AhbabFormShell({ action, submit, another, children }: {
  action: (fd: FormData) => Promise<AhbabFormResult | void>;
  submit: string;
  another?: string;
  children: React.ReactNode;
}) {
  const [result, setResult] = useState<AhbabFormResult | null>(null);
  const [pending, start] = useTransition();
  const form = useRef<HTMLFormElement>(null);

  function clearForNext() {
    for (const el of Array.from(form.current?.elements || [])) {
      if (!(el instanceof HTMLInputElement || el instanceof HTMLSelectElement || el instanceof HTMLTextAreaElement)) continue;
      if (el.type === "hidden" || KEEP.includes(el.name)) continue;
      if (!(el instanceof HTMLInputElement && el.type === "checkbox")) el.value = "";
      else if (el.checked) el.click(); // a click, so the form reacts to it as well
    }
    window.scrollTo(0, 0);
    form.current?.querySelector<HTMLInputElement>("[name=name]")?.focus({ preventScroll: true });
  }

  return (
    <form ref={form} className="card" style={{ display: "grid", gap: ".8rem" }} onSubmit={(e) => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      const pressed = (e.nativeEvent as SubmitEvent).submitter;
      if (pressed?.getAttribute("name") === "another") fd.set("another", "1");
      setResult(null);
      start(async () => {
        const r = await action(fd);
        if (!r) return;
        setResult(r);
        if ("registered" in r) clearForNext();
      });
    }}>
      {result && "registered" in result && (
        <div className="ok" role="status">
          ✓ {result.registered} is registered{result.present && ` and marked Present in ${result.present}`}. You can enter the next person.
          {result.whatsapp && <div className="actions"><WhatsAppButton to={result.whatsapp} /></div>}
        </div>
      )}
      {children}
      {result && "message" in result && (
        <div className="err" role="alert">
          {result.message} Nothing was saved.{" "}
          {result.existing && <Link href={`/ahbab/${result.existing.id}`}>Open {result.existing.name}</Link>}
        </div>
      )}
      <div style={{ display: "flex", gap: ".6rem", flexWrap: "wrap" }}>
        <button className="btn" disabled={pending}>{pending ? "Saving…" : submit}</button>
        {another && <button className="btn second" name="another" disabled={pending}>{another}</button>}
      </div>
    </form>
  );
}
