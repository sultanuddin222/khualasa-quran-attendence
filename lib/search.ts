import { mobileKey } from "./mobile";

// Match an Ahbab by name, or by mobile number however it is written.
export function matches(a: { name: string; phone: string | null }, q: string) {
  const s = q.trim().toLowerCase();
  if (!s) return true;
  if (a.name.toLowerCase().includes(s)) return true;
  const digits = s.replace(/\D/g, "");
  if (!digits || !a.phone) return false;
  return a.phone.replace(/\D/g, "").includes(digits) || mobileKey(a.phone) === mobileKey(s);
}
