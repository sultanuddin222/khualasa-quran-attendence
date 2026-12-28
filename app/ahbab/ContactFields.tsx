"use client";
import { useState, useSyncExternalStore } from "react";
import { FIELDS } from "@/lib/fields";

const label = (key: string) => FIELDS.find((f) => f.key === key)?.label;
const never = () => () => {};

type Props = { name?: string; phone?: string; address?: string; noPhone: boolean };

// The answers that matter most, on top in a highlighted box. Someone without a phone
// can be registered too, but then the address is needed to reach them.
export default function ContactFields({ name, phone, address, noPhone: start }: Props) {
  const [noPhone, setNoPhone] = useState(start);
  // A tick made before the page is interactive would be lost, so wait until it is.
  const ready = useSyncExternalStore(never, () => true, () => false);
  return (
    <>
      <div className="important">
        <strong>Important details</strong>
        <label className="field">
          <span>{label("name")} *</span>
          <input name="name" required defaultValue={name} />
        </label>
        <div className="field">
          <label htmlFor="phone">{label("phone")}{!noPhone && " *"}</label>
          <div className="phone-row">
            {/* Disabled, not cleared: a number typed earlier is back when the box is unticked. */}
            <input id="phone" name="phone" type="tel" required disabled={noPhone} defaultValue={phone} />
            <label className="no-phone">
              <input type="checkbox" name="no_phone" value="1" checked={noPhone} disabled={!ready} autoComplete="off" onChange={(e) => setNoPhone(e.target.checked)} />
              Don&apos;t have a phone
            </label>
          </div>
        </div>
      </div>
      <label className={noPhone ? "field important" : "field"}>
        <span>{noPhone ? <strong>Add complete address *</strong> : label("address")}</span>
        <textarea name="address" rows={3} required={noPhone} defaultValue={address} placeholder={noPhone ? "House or flat number, street, block, area, city" : undefined} />
      </label>
    </>
  );
}
