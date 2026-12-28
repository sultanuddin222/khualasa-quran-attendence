-- Run once in Supabase -> SQL Editor. Settings shared by all admins (the Settings page).
create table if not exists settings (
  key text primary key,
  value jsonb not null,
  updated_by text,
  updated_at timestamptz not null default now()
);
alter table settings enable row level security;
