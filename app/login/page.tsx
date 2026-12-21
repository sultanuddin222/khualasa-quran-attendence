"use client";
import { useActionState } from "react";
import { login } from "../actions";

export default function Login() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="card" style={{ maxWidth: 380, margin: "2rem auto", display: "grid", gap: ".7rem" }}>
      <h1>Login / لاگ ان</h1>
      <input name="username" placeholder="Username / صارف نام" autoComplete="username" required />
      <input name="password" type="password" placeholder="Password / پاس ورڈ" autoComplete="current-password" required />
      {state?.error && <p className="err">Invalid username or password. / غلط صارف نام یا پاس ورڈ</p>}
      <button className="btn" disabled={pending}>Log in</button>
    </form>
  );
}
