import Link from "next/link";
import { describe, GENDERS, NO_EVENT, type Filters as F } from "@/lib/filters";

type Props = { filters: F; size: number; events: { id: string; name: string }[]; clearHref: string };

export default function Filters({ filters: f, size, events, clearHref }: Props) {
  const known = !f.event || f.event === NO_EVENT || events.some((e) => e.id === f.event);
  const active = describe(f, (id) => events.find((e) => e.id === id)?.name || "Deleted event");
  return (
    <form className="card" method="get" key={JSON.stringify(f)}>
      <input type="hidden" name="size" value={size} />
      <div className="row filters">
        <label className="wide">Search by name or mobile number<input name="q" defaultValue={f.q} /></label>
        <button className="btn">Search</button>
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
          <button className="btn">Apply filters</button>
        </div>
      </details>
      {(active.length > 0 || f.q) && <p style={{ margin: ".6rem 0 0" }}><Link href={clearHref}>Clear search and filters</Link></p>}
    </form>
  );
}
