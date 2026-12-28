import { db, must } from "./db";
import { mobileKey } from "./mobile";
import { settingOn } from "./settings";

// The number as WhatsApp wants it: country code first, digits only. Numbers without a country
// code are taken as Pakistani. Empty when it can't be a WhatsApp number.
export function whatsappNumber(phone: string | null | undefined) {
  const key = mobileKey(phone); // no leading zeros, and no 92
  if (/^3\d{9}$/.test(key)) return `92${key}`;
  const abroad = /^\s*(\+|00)/.test(phone || "");
  return abroad && /^\d{8,15}$/.test(key) ? key : "";
}

type Event = { name: string; date: string; start_time: string | null; end_time: string | null; location: string | null };

const clock = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")}${h < 12 ? "am" : "pm"}`;
};

// The message sent to someone who was just registered. Change the wording here.
export function welcomeText(name: string, events: Event[]) {
  const lines = [`Assalam o Alaikum ${name}, you are registered${events.length ? ` for ${events.map((e) => e.name).join(" and ")}` : ""}.`];
  if (events.length === 1) {
    const { start_time, end_time, location } = events[0];
    const time = start_time && end_time ? `${clock(start_time)} to ${clock(end_time)}` : start_time ? `from ${clock(start_time)}` : "";
    if (time) lines.push(`Timings: ${time}${location ? ` at ${location}` : ""}.`);
    else if (location) lines.push(`Location: ${location}.`);
  }
  return [...lines, "JazakAllah khair."].join(" ");
}

export type Welcome = { name: string; href: string };

// A link that opens WhatsApp on this device with the message written; the admin presses Send.
// Nothing for someone without a WhatsApp number, or when it is turned off in Settings.
export async function welcomeLink(ahbabId: string): Promise<Welcome | undefined> {
  if (!(await settingOn("whatsapp"))) return;
  const a = await must(db().from("ahbab").select("name,phone").eq("id", ahbabId).maybeSingle());
  const to = whatsappNumber(a?.phone);
  if (!a || !to) return;
  const links = await must(db().from("event_ahbab").select("event:events(name,date,start_time,end_time,location)").eq("ahbab_id", ahbabId));
  const events = links.map((l) => l.event as unknown as Event).sort((x, y) => x.date.localeCompare(y.date));
  return { name: a.name, href: `https://wa.me/${to}?text=${encodeURIComponent(welcomeText(a.name, events))}` };
}
