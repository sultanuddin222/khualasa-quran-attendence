-- Run once in Supabase -> SQL Editor (for a database that already ran the first schema.sql).
create table if not exists ahbab (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text,
  details jsonb not null default '{}'::jsonb,
  registered_by text,
  created_at timestamptz not null default now()
);
alter table ahbab enable row level security;

-- Attendance now points at ahbab instead of students (it was empty).
drop table if exists attendance;
create table attendance (
  id uuid primary key default gen_random_uuid(),
  ahbab_id uuid not null references ahbab(id) on delete cascade,
  date date not null,
  status text not null check (status in ('present','absent')),
  marked_by text,
  created_at timestamptz not null default now(),
  unique (ahbab_id, date)
);
create index idx_attendance_date on attendance(date);
alter table attendance enable row level security;
