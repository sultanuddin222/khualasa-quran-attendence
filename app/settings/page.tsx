import { requireUser } from "@/lib/auth";
import { SETTINGS, settingOn, type SettingKey } from "@/lib/settings";
import Switch from "./Switch";

export const dynamic = "force-dynamic";

export default async function Settings() {
  await requireUser();
  const list = await Promise.all((Object.keys(SETTINGS) as SettingKey[]).map(async (key) => ({ key, on: await settingOn(key) })));
  return (
    <>
      <h1>Settings</h1>
      {list.map(({ key, on }) => <Switch key={key} name={key} label={SETTINGS[key].label} help={SETTINGS[key].help} on={on} />)}
    </>
  );
}
