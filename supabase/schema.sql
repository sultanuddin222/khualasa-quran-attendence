-- Run this in Supabase -> SQL Editor
create extension if not exists pgcrypto;

create table if not exists app_users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  username text not null unique,
  password_hash text not null,
  role text not null default 'teacher' check (role in ('admin','teacher')),
  created_at timestamptz not null default now()
);

create table if not exists classes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  teacher_id uuid references app_users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists students (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  father_name text,
  phone text,
  class_id uuid references classes(id) on delete set null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists attendance (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references students(id) on delete cascade,
  date date not null,
  status text not null check (status in ('present','absent','late','leave')),
  note text,
  marked_by text,
  created_at timestamptz not null default now(),
  unique (student_id, date)
);

create index if not exists idx_students_class on students(class_id);
create index if not exists idx_attendance_date on attendance(date);

-- The app talks to the database only from the server with the service role key,
-- so lock the tables down for the public (anon) API.
alter table app_users enable row level security;
alter table classes enable row level security;
alter table students enable row level security;
alter table attendance enable row level security;
