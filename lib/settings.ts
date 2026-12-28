import { db, must } from "./db";

// Switches on the Settings page, shared by all admins. Each keeps its default until someone changes it.
export const SETTINGS = {
  whatsapp: { label: "WhatsApp message after registration", help: "Shows a \"Send WhatsApp\" button after someone is registered and on their edit page. Nothing is sent until you press Send in WhatsApp.", initial: true },
};
export type SettingKey = keyof typeof SETTINGS;

export const isSetting = (key: string): key is SettingKey => Object.hasOwn(SETTINGS, key);

export async function settingOn(key: SettingKey): Promise<boolean> {
  const row = await must(db().from("settings").select("value").eq("key", key).maybeSingle());
  return row ? row.value === true : SETTINGS[key].initial;
}
