import { requireUser } from "@/lib/auth";
import AhbabForm from "../ahbab/AhbabForm";
import { registerAhbab } from "../actions";

export const dynamic = "force-dynamic";

export default async function Register() {
  await requireUser();
  return (
    <>
      <h1>New registration</h1>
      <AhbabForm action={registerAhbab} submit="Register" another="Register and add another" />
    </>
  );
}
