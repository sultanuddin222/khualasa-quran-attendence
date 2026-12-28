import type { Welcome } from "@/lib/whatsapp";

export default function WhatsAppButton({ to }: { to: Welcome }) {
  return <a className="btn whatsapp" href={to.href} target="_blank" rel="noopener noreferrer">Send WhatsApp to {to.name}</a>;
}
