import { deleteEvent } from "../actions";
import ConfirmDelete from "../ConfirmDelete";

export default function DeleteEvent({ id, name }: { id: string; name: string }) {
  return <ConfirmDelete action={deleteEvent} id={id} title={`Delete "${name}"?`}
    message="All its attendance is deleted too and cannot be brought back. The Ahbab stay registered." />;
}
