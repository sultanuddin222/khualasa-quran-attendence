"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { describe, GENDERS, NO_EVENT, readFilters, type Filters as F } from "@/lib/filters";
import { listUrl } from "@/lib/paging";

const TYPING_PAUSE = 250; // ms without a key press before searching

type Props = { filters: F; size: number; events: { id: string; name: string }[]; clearHref: string };

// The list below updates by itself as the search box or a filter changes, without a page reload.
export default function Filters({ filters: f, size, events, clearHref }: Props) {
  const router = useRouter();
  const [searching, start] = useTransition();
  const [version, setVersion] = useState(0);
  const form = useRef<HTMLFormElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const current = JSON.stringify(f);
  const sent = useRef(current); // the filters this form last asked for

  function search(next: F) {
    clearTimeout(timer.current);
    if (JSON.stringify(next) === sent.current) return;
    sent.current = JSON.stringify(next);
    start(() => router.replace(listUrl({ ...next, size, page: 1 }), { scroll: false }));
  }
  const typed = () => readFilters(Object.fromEntries(new FormData(form.current!)) as Record<string, string>);

  function changed(e: React.FormEvent) {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => search(typed()), e.target instanceof HTMLSelectElement ? 0 : TYPING_PAUSE);
  }

  // The list was changed another way, such as by the menu or Clear: refill the form to match it.
  // Not while a search is on its way, because the form is then ahead of the list.
  useEffect(() => {
    if (searching || current === sent.current) return;
    clearTimeout(timer.current);
    sent.current = current;
    setVersion((v) => v + 1);
  }, [current, searching]);

  // Pick up anything typed before the page became interactive.
  useEffect(() => {
    search(typed());
    return () => clearTimeout(timer.current);
  }, []);

  const known = !f.event || f.event === NO_EVENT || events.some((e) => e.id === f.event);
  const active = describe(f, (id) => events.find((e) => e.id === id)?.name || "Deleted event");
  return (
    <form ref={form} key={version} className="card" method="get" onInput={changed} onSubmit={(e) => { e.preventDefault(); search(typed()); }}>
      <div className="row filters">
        <label className="wide">
          <span>Search by name or mobile number <span className="muted" role="status">{searching && "Searching…"}</span></span>
          <input type="search" name="q" defaultValue={f.q} autoComplete="off" />
        </label>
      </div>
      <details>
        <summary>Filters{active.length > 0 && <>: <b>{active.join(" · ")}</b></>}</summary>
        <div className="row filters">
          <label>Event
            <select name="event" defaultValue={f.event}>
              <option value="">Any event</option>
              {events.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
              <option value={NO_EVENT}>Not in any event</option>
              {!known && <option value={f.event}>Deleted event</option>}
            </select>
          </label>
          <label>Gender
            <select name="gender" defaultValue={f.gender}>
              <option value="">Any gender</option>
              {GENDERS.map((g) => <option key={g}>{g}</option>)}
            </select>
          </label>
          <label>Age from<input name="ageMin" type="number" min={0} max={150} inputMode="numeric" defaultValue={f.ageMin} /></label>
          <label>Age to<input name="ageMax" type="number" min={0} max={150} inputMode="numeric" defaultValue={f.ageMax} /></label>
          <label>Registered from<input name="from" type="date" defaultValue={f.from} /></label>
          <label>Registered to<input name="to" type="date" defaultValue={f.to} /></label>
          <label className="wide">Address contains<input name="address" defaultValue={f.address} placeholder="e.g. Gulzar" /></label>
        </div>
      </details>
      {(active.length > 0 || f.q) && (
        <p style={{ margin: ".6rem 0 0" }}><Link href={clearHref} replace scroll={false} onClick={() => clearTimeout(timer.current)}>Clear search and filters</Link></p>
      )}
    </form>
  );
}
