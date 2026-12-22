-- Run once in Supabase -> SQL Editor, after migration_ahbab.sql.
create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  date date not null default current_date,
  created_at timestamptz not null default now()
);
alter table events enable row level security;

alter table ahbab add column if not exists registered_on date not null default current_date;

-- Attendance is now per event.
alter table attendance add column if not exists event_id uuid references events(id) on delete cascade;
alter table attendance alter column date drop not null;
alter table attendance drop constraint if exists attendance_ahbab_id_date_key;
alter table attendance drop constraint if exists attendance_event_ahbab_key;
alter table attendance add constraint attendance_event_ahbab_key unique (event_id, ahbab_id);
