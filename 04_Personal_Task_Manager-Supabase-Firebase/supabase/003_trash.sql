-- Run once, after 002_phase2.sql
alter table public.lists add column if not exists deleted_at timestamptz;
alter table public.task_groups add column if not exists deleted_at timestamptz;
alter table public.tasks add column if not exists deleted_at timestamptz;
-- daily purge of anything trashed more than 7 days ago
create extension if not exists pg_cron;
select cron.schedule('purge-trash', '0 3 * * *', $$
delete from public.tasks where deleted_at < now() - interval '7 days';
delete from public.task_groups where deleted_at < now() - interval '7 days';
delete from public.lists where deleted_at < now() - interval '7 days';
$$);
