import { requireUser } from "@/lib/auth";
import AhbabForm from "../ahbab/AhbabForm";
import { registerAhbab } from "../actions";

export const dynamic = "force-dynamic";

export default async function Register({ searchParams }: { searchParams: Promise<{ event?: string | string[] }> }) {
  await requireUser();
  // Coming from an event, that event is ticked. Otherwise none is.
  const events = [(await searchParams).event || []].flat();
  return (
    <>
      <h1>New registration</h1>
      <AhbabForm key={events.join()} action={registerAhbab} submit="Register" another="Register and add another" assigned={events} />
    </>
  );
}
