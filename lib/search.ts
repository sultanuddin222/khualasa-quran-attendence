// Match an Ahbab by name, or by WhatsApp number ignoring spaces and dashes.
export function matches(a: { name: string; phone: string | null }, q: string) {
  const s = q.trim().toLowerCase();
  if (!s) return true;
  const digits = s.replace(/\D/g, "");
  return a.name.toLowerCase().includes(s) || (!!digits && (a.phone || "").replace(/\D/g, "").includes(digits));
}
