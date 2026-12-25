-- Run once, after schema.sql
alter table public.lists add column if not exists is_my_day boolean not null default false;
create unique index if not exists one_my_day_list on public.lists (user_id) where is_my_day;
alter table public.tasks add column if not exists due_time time;
alter table public.tasks add column if not exists reminder_at timestamptz;
alter table public.tasks add column if not exists is_current boolean not null default false;
