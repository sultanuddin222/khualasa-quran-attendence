"use client";
import { useState } from "react";
import TapList, { type Person } from "../../TapList";
import { setAssigned } from "../../actions";
import { welcomeHref, type EventInfo } from "@/lib/whatsapp";

type Props = { eventId: string; ahbab: Person[]; assignedIds: string[]; savedSize: number; whatsapp?: EventInfo }; // whatsapp: what the message says; left out when it is off

export default function AssignList({ eventId, ahbab, assignedIds, savedSize, whatsapp }: Props) {
  // People already in the event come first, so they aren't spread over many pages.
  // Ordered once when the page opens, so nobody jumps while being added or removed.
  const [people] = useState(() => {
    const assigned = new Set(assignedIds);
    return [...ahbab.filter((a) => assigned.has(a.id)), ...ahbab.filter((a) => !assigned.has(a.id))];
  });
  return (
    <TapList people={people} onIds={assignedIds} savedSize={savedSize}
      save={(id, on) => setAssigned(eventId, id, on)}
      labels={{ on: "✓ In event", off: "Add" }}
      summary={(n) => <><b>{n}</b> in this event · {ahbab.length} Ahbab total</>}
      beside={whatsapp && ((a) => {
        const href = welcomeHref(a, whatsapp);
        return href && <a className="btn whatsapp" href={href} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${a.name}`}>WhatsApp</a>;
      })} />
  );
}
