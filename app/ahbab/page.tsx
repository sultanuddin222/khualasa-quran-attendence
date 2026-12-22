import Link from "next/link";
import { all, db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { matches } from "@/lib/search";
import AhbabTable from "./AhbabTable";

export const dynamic = "force-dynamic";

export default async function AhbabList({ searchParams }: { searchParams: Promise<{ saved?: string; q?: string }> }) {
  await requireUser();
  const sp = await searchParams;
  const q = (sp.q || "").trim();
  const everyone = await all((f, t) => db().from("ahbab").select("id,name,phone,details").order("name").order("id").range(f, t));
  const rows = everyone.filter((a) => matches(a, q)).map((a) => ({
    id: a.id, name: a.name, phone: a.phone || "", age: a.details?.age || "", address: a.details?.address || "",
  }));
  return (
    <>
      <h1>Ahbab</h1>
      {sp.saved && <p className="ok">✓ Saved</p>}
      <form className="card row" method="get">
        <label>Search by name or mobile number<input name="q" defaultValue={q} /></label>
        <button className="btn">Search</button>
        {q && <Link href="/ahbab">Clear</Link>}
      </form>
      <AhbabTable rows={rows} />
    </>
  );
}
