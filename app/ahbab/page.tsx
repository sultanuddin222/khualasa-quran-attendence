import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { FIELDS } from "@/lib/fields";
import { deleteAhbab } from "../actions";

export const dynamic = "force-dynamic";

export default async function AhbabList({ searchParams }: { searchParams: Promise<{ added?: string }> }) {
  await requireUser();
  const sp = await searchParams;
  const { data } = await db().from("ahbab").select("id,name,details").order("name");
  const cols = FIELDS.filter((f) => f.key !== "name");
  return (
    <>
      <h1>Ahbab</h1>
      {sp.added && <p className="ok">✓ Registered</p>}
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
