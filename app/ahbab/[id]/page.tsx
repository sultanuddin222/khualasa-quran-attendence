import { notFound } from "next/navigation";
import { db, must } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { listQuery, readList, type UrlParams } from "@/lib/paging";
import { savedSize } from "@/lib/savedSize";
import { welcomeLink } from "@/lib/whatsapp";
import AhbabForm from "../AhbabForm";
import WhatsAppButton from "../WhatsAppButton";
import { updateAhbab } from "../../actions";

export const dynamic = "force-dynamic";

export default async function EditAhbab({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<UrlParams> }) {
  await requireUser();
  const { id } = await params;
  const back = listQuery(readList(await searchParams, await savedSize()));
  const [a, links, whatsapp] = await Promise.all([
    must(db().from("ahbab").select("id,name,phone,registered_on,details").eq("id", id).maybeSingle()),
    must(db().from("event_ahbab").select("event_id").eq("ahbab_id", id)),
    welcomeLink(id),
  ]);
  if (!a) notFound();
  const values = { ...a.details, name: a.name, phone: a.phone || "", registered_on: a.registered_on };
  return (
    <>
      <h1>Edit Ahbab</h1>
      {whatsapp && <p><WhatsAppButton to={whatsapp} /></p>}
      <AhbabForm action={updateAhbab} submit="Save changes" id={id} back={back} values={values} assigned={links.map((l) => l.event_id)} />
    </>
  );
}
