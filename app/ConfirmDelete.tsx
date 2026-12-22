"use client";

export default function ConfirmDelete({ action, id, message }: { action: (fd: FormData) => Promise<void>; id: string; message: string }) {
  return (
    <form action={action} onSubmit={(e) => { if (!confirm(message)) e.preventDefault(); }}>
      <input type="hidden" name="id" value={id} />
      <button className="btn danger sm">Delete</button>
    </form>
  );
}
