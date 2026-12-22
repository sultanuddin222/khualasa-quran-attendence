-- Fresh setup: run this in Supabase -> SQL Editor.
-- (If you already ran older versions, run migration_ahbab.sql, migration_events.sql
--  and migration_event_dates.sql in that order instead.)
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

-- The app talks to the database only from the server, so lock the public API.
alter table ahbab enable row level security;
alter table events enable row level security;
alter table event_ahbab enable row level security;
alter table attendance enable row level security;
