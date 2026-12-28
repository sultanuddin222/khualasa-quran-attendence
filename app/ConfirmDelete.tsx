"use client";
import { useActionState, useId, useRef, useState } from "react";
import { DELETE_WORD, typedDelete } from "@/lib/confirm";

type Props = { action: (fd: FormData) => Promise<void>; id: string; title: string; message: string };

// A Delete button that only opens a box. Nothing is deleted until the word is typed there.
export default function ConfirmDelete({ action, id, title, message }: Props) {
  const box = useRef<HTMLDialogElement>(null);
  const [typed, setTyped] = useState("");
  const [, run, pending] = useActionState(async (_: null, fd: FormData) => { await action(fd); return null; }, null);
  const heading = useId();
  return (
    <>
      <button type="button" className="btn danger" onClick={() => { setTyped(""); box.current?.showModal(); }}>Delete</button>
      <dialog ref={box} className="confirm" aria-labelledby={heading}>
        <form action={run}>
          <h2 id={heading}>{title}</h2>
          <p>{message}</p>
          <input type="hidden" name="id" value={id} />
          <label className="field">
            <span>Type <b>{DELETE_WORD}</b> to confirm</span>
            <input name="confirm" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" autoCapitalize="characters" autoCorrect="off" spellCheck={false} />
          </label>
          <div className="actions">
            <button className="btn danger" disabled={!typedDelete(typed) || pending}>{pending ? "Deleting…" : "Delete"}</button>
            <button type="button" className="btn second" onClick={() => box.current?.close()}>Cancel</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
