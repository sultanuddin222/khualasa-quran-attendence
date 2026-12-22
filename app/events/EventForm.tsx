import { today } from "@/lib/util";

type Ev = { id?: string; name?: string; date?: string; end_date?: string; location?: string | null; speaker?: string | null; start_time?: string | null; end_time?: string | null; description?: string | null; notes?: string | null };

export default function EventForm({ action, ev, submit }: { action: (fd: FormData) => Promise<void>; ev?: Ev; submit: string }) {
  return (
    <form action={action} className="card" style={{ display: "grid", gap: ".8rem" }}>
      {ev?.id && <input type="hidden" name="id" value={ev.id} />}
      <label style={{ display: "grid", gap: ".2rem" }}>Event name *<input name="name" defaultValue={ev?.name} required /></label>
      <div className="row" style={{ display: "flex", gap: ".8rem", flexWrap: "wrap" }}>
        <label style={{ display: "grid", gap: ".2rem" }}>Start date *<input type="date" name="start_date" defaultValue={ev?.date || today()} required /></label>
        <label style={{ display: "grid", gap: ".2rem" }}>End date *<input type="date" name="end_date" defaultValue={ev?.end_date || ev?.date || today()} required /></label>
        <label style={{ display: "grid", gap: ".2rem" }}>Start time (optional)<input type="time" name="start_time" defaultValue={ev?.start_time?.slice(0, 5) || ""} /></label>
        <label style={{ display: "grid", gap: ".2rem" }}>End time (optional)<input type="time" name="end_time" defaultValue={ev?.end_time?.slice(0, 5) || ""} /></label>
      </div>
      <label style={{ display: "grid", gap: ".2rem" }}>Location<input name="location" defaultValue={ev?.location || ""} /></label>
      <label style={{ display: "grid", gap: ".2rem" }}>Mudaris (optional)<input name="speaker" defaultValue={ev?.speaker || ""} /></label>
      <label style={{ display: "grid", gap: ".2rem" }}>Description<textarea name="description" rows={2} defaultValue={ev?.description || ""} /></label>
      <label style={{ display: "grid", gap: ".2rem" }}>Notes<textarea name="notes" rows={3} defaultValue={ev?.notes || ""} /></label>
      <div><button className="btn">{submit}</button></div>
    </form>
  );
}
