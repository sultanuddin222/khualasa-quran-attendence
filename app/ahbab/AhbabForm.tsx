import { db, must } from "@/lib/db";
import { OTHER_FIELDS } from "@/lib/fields";
import { clampDay, today } from "@/lib/util";
import type { AhbabFormResult } from "../actions";
import AhbabFormShell from "./AhbabFormShell";
import ContactFields from "./ContactFields";
import EventDate from "./EventDate";

type Props = {
  action: (fd: FormData) => Promise<AhbabFormResult | void>;
  submit: string;
  another?: string; // label of a second button that saves and keeps the form open
  id?: string;
  back?: string; // the list page to return to after saving
  values?: Record<string, string>;
  assigned?: string[]; // events the person is already in
  within?: string; // the event this registration was opened from: ticked, sets the dates, and marks Present
};

export default async function AhbabForm({ action, submit, another, id, back, values = {}, assigned = [], within }: Props) {
  const events = await must(db().from("events").select("id,name,date,end_date").order("date", { ascending: false }));
  const event = events.find((e) => e.id === within);
  const now = today();
  return (
    <AhbabFormShell action={action} submit={submit} another={another}>
      {id && <input type="hidden" name="id" value={id} />}
      {back && <input type="hidden" name="back" value={back} />}
      {event && <input type="hidden" name="within" value={event.id} />}
      {/* Someone saved without a number has no phone, so editing them opens with the box ticked. */}
      <ContactFields name={values.name} phone={values.phone} address={values.address} noPhone={Boolean(id) && !values.phone} />
      {OTHER_FIELDS.map((f) => {
        const value = values[f.key] || (f.defaultToday ? now : "");
        return (
          <label key={f.key} className="field">
            <span>{f.label}{f.required && " *"}</span>
            {event && f.key === "registered_on" ? (
              // After the event there is no obvious day, so none is filled in.
              <EventDate name={f.key} event={event} today={now} value={now > event.end_date ? "" : clampDay(now, event.date, event.end_date)} />
            ) : f.type === "textarea" ? <textarea name={f.key} rows={3} required={f.required} defaultValue={value} />
              : f.type === "select" ? (
                <select name={f.key} required={f.required} defaultValue={value}><option value="">—</option>
                  {f.options?.map((o) => <option key={o}>{o}</option>)}</select>
              ) : <input name={f.key} type={f.type || "text"} required={f.required} defaultValue={value} />}
          </label>
        );
      })}
      <fieldset style={{ border: "1px solid var(--line)", borderRadius: 8 }}>
        <legend>Assigned events</legend>
        {events.map((e) => (
          <label key={e.id} style={{ display: "flex", gap: ".5rem", padding: ".4rem 0", alignItems: "center" }}>
            {/* autoComplete off: a browser reload must not bring back old ticks */}
            <input type="checkbox" name="events" value={e.id} defaultChecked={e === event || assigned.includes(e.id)} autoComplete="off" />
            <span>{e.name} <span className="muted">{e.date} → {e.end_date}</span></span>
          </label>
        ))}
        {assigned.map((e) => <input key={e} type="hidden" name="was" value={e} />)}
        {!events.length && <span className="muted">No events yet. You can assign events later.</span>}
      </fieldset>
    </AhbabFormShell>
  );
}
