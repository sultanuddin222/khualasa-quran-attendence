import { requireUser } from "@/lib/auth";
import { FIELDS } from "@/lib/fields";
import { today } from "@/lib/util";
import { registerAhbab } from "../actions";

export default async function Register() {
  await requireUser();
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
        <div><button className="btn">Register</button></div>
      </form>
    </>
  );
}
