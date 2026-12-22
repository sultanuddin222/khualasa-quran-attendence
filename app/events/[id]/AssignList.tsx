"use client";
import { useState } from "react";
import TapList, { type Person } from "../../TapList";
import { setAssigned } from "../../actions";

type Props = { eventId: string; ahbab: Person[]; assignedIds: string[]; savedSize: number };

export default function AssignList({ eventId, ahbab, assignedIds, savedSize }: Props) {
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
      summary={(n) => <><b>{n}</b> in this event · {ahbab.length} Ahbab total</>} />
  );
}
