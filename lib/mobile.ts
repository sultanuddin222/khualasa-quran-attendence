// The same number written differently (0300-1234567, +92 300 1234567, 00923001234567)
// gives the same key. Keep in step with the unique index in supabase/migration_unique_mobile.sql.
export function mobileKey(phone: string | null | undefined) {
  return (phone || "")
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[^0-9]/g, "")
    .replace(/^0*92([0-9]{10,})$/, "$1")
    .replace(/^0+/, "");
}
