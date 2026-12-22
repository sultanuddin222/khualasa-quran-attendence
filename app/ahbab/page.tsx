import Link from "next/link";
import { all, db, must } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { FIELDS } from "@/lib/fields";
import { matches } from "@/lib/search";
import { deleteAhbab } from "../actions";
import ConfirmDelete from "../ConfirmDelete";

export const dynamic = "force-dynamic";

export default async function AhbabList({ searchParams }: { searchParams: Promise<{ saved?: string; q?: string }> }) {
  await requireUser();
  const sp = await searchParams;
  const q = (sp.q || "").trim();
  const [everyone, events, links] = await Promise.all([
    all((f, t) => db().from("ahbab").select("id,name,phone,registered_on,details").order("name").order("id").range(f, t)),
    must(db().from("events").select("id,name")),
    all((f, t) => db().from("event_ahbab").select("event_id,ahbab_id").order("event_id").order("ahbab_id").range(f, t)),
  ]);
  const eventName = new Map(events.map((e) => [e.id, e.name]));
  const assigned = new Map<string, string[]>();
  links.forEach((l) => assigned.set(l.ahbab_id, [...(assigned.get(l.ahbab_id) || []), eventName.get(l.event_id) || ""]));
  const shown = everyone.filter((a) => matches(a, q));
  const cols = FIELDS.filter((f) => !["name", "registered_on"].includes(f.key));
  return (
    <>
      <h1>Ahbab</h1>
      {sp.saved && <p className="ok">✓ Saved</p>}
      <form className="card row" method="get">
        <label>Search by name or WhatsApp number<input name="q" defaultValue={q} /></label>
        <button className="btn">Search</button>
        {q && <Link href="/ahbab">Clear</Link>}
      </form>
      <p className="muted">{shown.length} shown</p>
      <div className="card table-wrap"><table>
        <thead><tr><th>Name</th><th>Assigned events</th>{cols.map((c) => <th key={c.key}>{c.label}</th>)}<th>Registration date</th><th /></tr></thead>
        <tbody>
          {shown.map((a) => (
            <tr key={a.id}>
              <td><Link href={`/ahbab/${a.id}`}>{a.name}</Link></td>
              <td>{assigned.get(a.id)?.join(", ") || "None"} <Link href={`/ahbab/${a.id}`}>Edit</Link></td>
              {cols.map((c) => <td key={c.key}>{a.details?.[c.key] || "—"}</td>)}
              <td>{a.registered_on}</td>
              <td><ConfirmDelete action={deleteAhbab} id={a.id} message={`Delete ${a.name} and all their attendance?`} /></td>
            </tr>
          ))}
        </tbody>
      </table></div>
    </>
  );
}
