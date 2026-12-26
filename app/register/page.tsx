import { requireUser } from "@/lib/auth";
import AhbabForm from "../ahbab/AhbabForm";
import { registerAhbab } from "../actions";

export const dynamic = "force-dynamic";

export default async function Register({ searchParams }: { searchParams: Promise<{ event?: string | string[] }> }) {
  await requireUser();
  const event = [(await searchParams).event].flat()[0];
  return (
    <>
      <h1>New registration</h1>
      <AhbabForm key={event} action={registerAhbab} submit="Register" another="Register and add another" within={event} />
    </>
  );
}
