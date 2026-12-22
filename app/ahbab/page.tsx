import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { FIELDS } from "@/lib/fields";
import { cleanQ } from "@/lib/util";
import { deleteAhbab } from "../actions";

export const dynamic = "force-dynamic";

export default async function AhbabList({ searchParams }: { searchParams: Promise<{ added?: string; q?: string }> }) {
  await requireUser();
  const sp = await searchParams;
  const q = cleanQ(sp.q);
  let query = db().from("ahbab").select("id,name,details").order("name");
  if (q) query = query.or(`name.ilike.%${q}%,phone.ilike.%${q}%`);
  const { data } = await query;
  const cols = FIELDS.filter((f) => f.key !== "name");
  return (
    <>
      <h1>Ahbab</h1>
      {sp.added && <p className="ok">✓ Registered</p>}
      <form className="card row" method="get">
        <label>Search by name or WhatsApp number<input name="q" defaultValue={q} /></label>
        <button className="btn">Search</button>
        {q && <Link href="/ahbab">Clear</Link>}
      </form>
      <p className="muted">{data?.length ?? 0} shown</p>
      <div className="card table-wrap"><table>
        <thead><tr><th>Name</th>{cols.map((c) => <th key={c.key}>{c.label}</th>)}<th /></tr></thead>
        <tbody>
          {(data || []).map((a: any) => (
            <tr key={a.id}><td>{a.name}</td>{cols.map((c) => <td key={c.key}>{a.details?.[c.key] || "—"}</td>)}
              <td><form action={deleteAhbab}><input type="hidden" name="id" value={a.id} /><button className="btn danger sm">Delete</button></form></td></tr>
          ))}
        </tbody>
      </table></div>
    </>
  );
}
