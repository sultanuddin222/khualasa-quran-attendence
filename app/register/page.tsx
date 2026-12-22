import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { FIELDS } from "@/lib/fields";
import { today } from "@/lib/util";
import { registerAhbab } from "../actions";

export default async function Register() {
  await requireUser();
  const { data: events } = await db().from("events").select("id,name,date,end_date").order("date", { ascending: false });
  return (
    <>
      <h1>New registration</h1>
      <form action={registerAhbab} className="card" style={{ display: "grid", gap: ".8rem" }}>
        {FIELDS.map((f) => (
          <label key={f.key} style={{ display: "grid", gap: ".2rem" }}>
            <span>{f.label}{f.required && " *"}</span>
            {f.type === "textarea" ? <textarea name={f.key} rows={3} required={f.required} />
              : f.type === "select" ? (
                <select name={f.key} required={f.required}><option value="">—</option>
                  {f.options?.map((o) => <option key={o}>{o}</option>)}</select>
              ) : <input name={f.key} type={f.type || "text"} required={f.required} defaultValue={f.defaultToday ? today() : undefined} />}
          </label>
        ))}
        {!!events?.length && (
          <fieldset style={{ border: "1px solid var(--line)", borderRadius: 8 }}>
            <legend>Assign to event(s)</legend>
            {events.map((e) => (
              <label key={e.id} style={{ display: "flex", gap: ".5rem", padding: ".3rem 0" }}>
                <input type="checkbox" name="events" value={e.id} /> {e.name} <span className="muted">{e.date} – {e.end_date}</span>
              </label>
            ))}
          </fieldset>
        )}
        <div><button className="btn">Register</button></div>
      </form>
    </>
  );
}
