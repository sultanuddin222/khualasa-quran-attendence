"use client";
import { useEffect, useRef, useState } from "react";

type Props = { name: string; value: string; today: string; event: { id: string; name: string; date: string; end_date: string } };

// Registration date when registering inside an event: only the event's own days can be picked,
// and the line below says whether the person will be marked Present.
export default function EventDate({ name, value, today, event }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [day, setDay] = useState(value);
  const [inEvent, setInEvent] = useState(true); // the event can be unticked further down the form

  useEffect(() => {
    const form = input.current!.form!;
    const read = () => {
      setDay(input.current!.value);
      setInEvent(new FormData(form).getAll("events").includes(event.id));
    };
    read();
    form.addEventListener("change", read);
    return () => form.removeEventListener("change", read);
  }, [event.id]);

  const note = !day ? (today > event.end_date ? `${event.name} ended on ${event.end_date}. Pick the day they came.` : "Pick one of the event's days.")
    : day > today ? `${day} has not come yet, so they will be added to ${event.name} but not marked Present.`
    : `They will be marked Present in ${event.name} on ${day}.`;
  return (
    <>
      <input ref={input} name={name} type="date" defaultValue={value} required={inEvent}
        min={inEvent ? event.date : undefined} max={inEvent ? event.end_date : undefined} />
      {inEvent && <span className="muted">{note}</span>}
    </>
  );
}
