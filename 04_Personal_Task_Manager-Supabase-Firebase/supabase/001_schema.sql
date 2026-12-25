-- Task manager schema (Supabase SQL Editor mein ek baar run karo)
create table public.lists (
id         uuid primary key default gen_random_uuid(),
user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
name       text not null,
position   double precision not null default 0,
created_at timestamptz not null default now(),
unique (id, user_id)
);
create table public.task_groups (
id         uuid primary key default gen_random_uuid(),
user_id    uuid not null default auth.uid(),
list_id    uuid not null,
name       text not null,
position   double precision not null default 0,
created_at timestamptz not null default now(),
unique (id, list_id, user_id),
foreign key (list_id, user_id)
references public.lists (id, user_id) on delete cascade
);
create table public.tasks (
id           uuid primary key default gen_random_uuid(),
user_id      uuid not null default auth.uid(),
list_id      uuid not null,
group_id     uuid,                      -- NULL = bina group ka task
title        text not null,             -- multiline text
is_important boolean not null default false,
is_completed boolean not null default false,
completed_at timestamptz,
due_date     date,                      -- Planned
my_day_date  date,                      -- aaj ki date = My Day mein
repeat_rule  text check (repeat_rule in ('daily', 'weekly', 'monthly')),
position     double precision not null default 0,
created_at   timestamptz not null default now(),
updated_at   timestamptz not null default now(),
unique (id, user_id),
foreign key (list_id, user_id)
references public.lists (id, user_id) on delete cascade,
-- group usi list ka hona chahiye; group delete ho to task list mein rahega
foreign key (group_id, list_id, user_id)
references public.task_groups (id, list_id, user_id)
on update cascade
on delete set null (group_id)
);
create table public.subtasks (
id           uuid primary key default gen_random_uuid(),
user_id      uuid not null default auth.uid(),
task_id      uuid not null,
title        text not null,
is_completed boolean not null default false,
position     double precision not null default 0,
foreign key (task_id, user_id)
references public.tasks (id, user_id) on delete cascade
);
create index on public.lists (user_id);
create index on public.task_groups (list_id);
create index on public.tasks (list_id);
create index on public.tasks (user_id, my_day_date);
create index on public.tasks (user_id, due_date);
create index on public.subtasks (task_id);
-- updated_at apne aap update ho
create function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
new.updated_at = now();
return new;
end;
$$;
create trigger tasks_updated_at
before update on public.tasks
for each row execute function public.set_updated_at();
-- Row Level Security: har user ko sirf apna data
alter table public.lists       enable row level security;
alter table public.task_groups enable row level security;
alter table public.tasks       enable row level security;
alter table public.subtasks    enable row level security;
create policy "own lists" on public.lists for all to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));
create policy "own groups" on public.task_groups for all to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));
create policy "own tasks" on public.tasks for all to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));
create policy "own subtasks" on public.subtasks for all to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));
grant select, insert, update, delete
on public.lists, public.task_groups, public.tasks, public.subtasks
to authenticated;
-- "Working on now" flag (run only this line if the tables already exist)
alter table public.tasks add column if not exists is_current boolean not null default false;
