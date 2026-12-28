-- Fresh setup: run this in Supabase -> SQL Editor.
-- (If you already ran older versions, run migration_ahbab.sql, migration_events.sql
--  migration_event_dates.sql, migration_unique_mobile.sql and migration_settings.sql in that order instead.)
create extension if not exists pgcrypto;

create table if not exists ahbab (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text,
  registered_on date not null default current_date,
  details jsonb not null default '{}'::jsonb,
  registered_by text,
  created_at timestamptz not null default now()
);

-- One Ahbab per mobile number, however it is written. Keep in step with lib/mobile.ts.
create unique index if not exists ahbab_mobile_unique on ahbab (nullif(
  regexp_replace(regexp_replace(regexp_replace(
    translate(phone, '۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩', '01234567890123456789'),
    '[^0-9]', '', 'g'), '^0*92([0-9]{10,})$', '\1'), '^0+', ''), ''));

create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  date date not null default current_date,        -- start date
  end_date date not null default current_date,
  location text,
  speaker text,
  start_time time,
  end_time time,
  description text,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists event_ahbab (
  event_id uuid not null references events(id) on delete cascade,
  ahbab_id uuid not null references ahbab(id) on delete cascade,
  primary key (event_id, ahbab_id)
);

create table if not exists attendance (
  id uuid primary key default gen_random_uuid(),
  ahbab_id uuid not null references ahbab(id) on delete cascade,
  event_id uuid not null references events(id) on delete cascade,
  date date not null,
  status text not null check (status in ('present','absent')),
  marked_by text,
  created_at timestamptz not null default now(),
  unique (event_id, ahbab_id, date)
);
create index if not exists idx_attendance_event on attendance(event_id);

-- Switches on the Settings page, shared by all admins.
create table if not exists settings (
  key text primary key,
  value jsonb not null,
  updated_by text,
  updated_at timestamptz not null default now()
);

-- The app talks to the database only from the server, so lock the public API.
alter table ahbab enable row level security;
alter table events enable row level security;
alter table event_ahbab enable row level security;
alter table attendance enable row level security;
alter table settings enable row level security;
