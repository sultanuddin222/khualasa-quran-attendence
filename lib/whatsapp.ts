import { mobileKey } from "./mobile";

// The number as WhatsApp wants it: country code first, digits only. Numbers without a country
// code are taken as Pakistani. Empty when it can't be a WhatsApp number.
export function whatsappNumber(phone: string | null | undefined) {
  const key = mobileKey(phone); // no leading zeros, and no 92
  if (/^3\d{9}$/.test(key)) return `92${key}`;
  const abroad = /^\s*(\+|00)/.test(phone || "");
  return abroad && /^\d{8,15}$/.test(key) ? key : "";
}

export type EventInfo = { name: string; start_time: string | null; end_time: string | null; location: string | null };

const clock = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")}${h < 12 ? "am" : "pm"}`;
};

// The message for someone registered in an event. Change the wording here.
export function welcomeText(name: string, { name: event, start_time, end_time, location }: EventInfo) {
  const time = start_time && end_time ? `${clock(start_time)} to ${clock(end_time)}` : start_time ? `from ${clock(start_time)}` : "";
  const details = [time && `Timings: ${time}`, location && `Location: ${location}`].filter(Boolean).join("\n");
  // A blank line between the parts, and WhatsApp shows *this* in bold.
  return [`Assalam o Alaikum ${name},`, `You are registered for:\n*${event}*`, details, "JazakAllah khair."].filter(Boolean).join("\n\n");
}

// Opens WhatsApp on this device with the message written; the admin presses Send there.
// Empty for someone without a WhatsApp number.
export function welcomeHref(person: { name: string; phone: string | null }, event: EventInfo) {
  const to = whatsappNumber(person.phone);
  return to && `https://wa.me/${to}?text=${encodeURIComponent(welcomeText(person.name, event))}`;
}
