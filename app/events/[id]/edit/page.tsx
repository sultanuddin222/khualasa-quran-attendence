import { notFound } from "next/navigation";
import { db, must } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { updateEvent } from "../../../actions";
import EventForm from "../../EventForm";

export const dynamic = "force-dynamic";

export default async function EditEvent({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  const ev = await must(db().from("events").select("*").eq("id", id).maybeSingle());
  if (!ev) notFound();
  return (<><h1>Edit event</h1><EventForm action={updateEvent} ev={ev} submit="Save changes" /></>);
}
