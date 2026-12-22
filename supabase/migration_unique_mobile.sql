-- Run once in Supabase -> SQL Editor, after migration_event_dates.sql. Safe to run again.
-- One Ahbab per mobile number. 0300-1234567, +92 300 1234567 and 00923001234567 count as
-- the same number. Keep in step with lib/mobile.ts.
-- This changes no rows. If two Ahbab already share a number it stops with an error and
-- changes nothing: run check_duplicate_mobiles.sql, correct them in the app, then run it again.
create unique index if not exists ahbab_mobile_unique on ahbab (nullif(
  regexp_replace(regexp_replace(regexp_replace(
    translate(phone, '۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩', '01234567890123456789'),
    '[^0-9]', '', 'g'), '^0*92([0-9]{10,})$', '\1'), '^0+', ''), ''));
