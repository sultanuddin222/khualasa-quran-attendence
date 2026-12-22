-- Run once in Supabase -> SQL Editor, after migration_events.sql.
alter table events add column if not exists end_date date;
update events set end_date = date where end_date is null;
alter table events alter column end_date set not null;

alter table events add column if not exists location text;
alter table events add column if not exists speaker text;
alter table events add column if not exists start_time time;
alter table events add column if not exists end_time time;
alter table events add column if not exists description text;
alter table events add column if not exists notes text;

-- Which Ahbab belong to which event.
create table if not exists event_ahbab (
  event_id uuid not null references events(id) on delete cascade,
  ahbab_id uuid not null references ahbab(id) on delete cascade,
  primary key (event_id, ahbab_id)
);
alter table event_ahbab enable row level security;

-- Attendance is per event, per Ahbab, per day.
update attendance a set date = e.date from events e where a.event_id = e.id and a.date is null;
insert into event_ahbab (event_id, ahbab_id)
  select distinct event_id, ahbab_id from attendance where event_id is not null on conflict do nothing;
alter table attendance drop constraint if exists attendance_event_ahbab_key;
alter table attendance drop constraint if exists attendance_event_ahbab_date_key;
alter table attendance add constraint attendance_event_ahbab_date_key unique (event_id, ahbab_id, date);
