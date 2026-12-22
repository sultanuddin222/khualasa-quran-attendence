"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import type { AhbabFormError } from "../actions";

// Submits without resetting the form, so nothing typed is lost when a number is refused.
export default function AhbabFormShell({ action, submit, children }: {
  action: (fd: FormData) => Promise<AhbabFormError | void>;
  submit: string;
  children: React.ReactNode;
}) {
  const [error, setError] = useState<AhbabFormError | null>(null);
  const [pending, start] = useTransition();
  return (
    <form className="card" style={{ display: "grid", gap: ".8rem" }} onSubmit={(e) => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      setError(null);
      start(async () => {
        const result = await action(fd);
        if (result) setError(result);
      });
    }}>
      {children}
      {error && (
        <div className="err" role="alert">
          {error.message} Nothing was saved.{" "}
          {error.existing && <Link href={`/ahbab/${error.existing.id}`}>Open {error.existing.name}</Link>}
        </div>
      )}
      <div><button className="btn" disabled={pending}>{pending ? "Saving…" : submit}</button></div>
    </form>
  );
}
