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

-- Attendance now points at ahbab instead of students. The old table is only
-- replaced if it is still the first version, so running this twice loses nothing.
do $$ begin
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'attendance' and column_name = 'student_id') then
    drop table attendance;
  end if;
end $$;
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
alter table attendance enable row level security;
