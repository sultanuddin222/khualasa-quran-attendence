"use client";
import { useActionState } from "react";
import { login } from "../actions";

export default function Login() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="card" style={{ maxWidth: 380, margin: "2rem auto", display: "grid", gap: ".7rem" }}>
      <h1>Login</h1>
      <input name="username" placeholder="Username" autoComplete="username" required />
      <input name="password" type="password" placeholder="Password" autoComplete="current-password" required />
      {state?.error && <p className="err">Invalid username or password.</p>}
      <button className="btn" disabled={pending}>Log in</button>
    </form>
  );
}
