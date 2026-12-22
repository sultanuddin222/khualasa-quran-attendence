-- Fresh setup: run this in Supabase -> SQL Editor.
-- (If you already ran an older version, run migration_ahbab.sql instead.)
create extension if not exists pgcrypto;

create table if not exists ahbab (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text,
  details jsonb not null default '{}'::jsonb,
  registered_by text,
  created_at timestamptz not null default now()
);

create table if not exists attendance (
  id uuid primary key default gen_random_uuid(),
  ahbab_id uuid not null references ahbab(id) on delete cascade,
  date date not null,
  status text not null check (status in ('present','absent')),
  marked_by text,
  created_at timestamptz not null default now(),
  unique (ahbab_id, date)
);
create index if not exists idx_attendance_date on attendance(date);

-- The app talks to the database only from the server, so lock the public API.
alter table ahbab enable row level security;
alter table attendance enable row level security;
