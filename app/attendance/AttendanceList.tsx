"use client";
import TapList, { type Person } from "../TapList";
import { setPresent } from "../actions";

type Props = { eventId: string; day: string; ahbab: Person[]; presentIds: string[]; savedSize: number };

export default function AttendanceList({ eventId, day, ahbab, presentIds, savedSize }: Props) {
  return (
    <TapList people={ahbab} onIds={presentIds} savedSize={savedSize}
      save={(id, on) => setPresent(eventId, id, day, on)}
      labels={{ on: "✓ Present", off: "Present" }}
      summary={(n) => <><b>{n}</b> present · {ahbab.length} total</>} />
  );
}
