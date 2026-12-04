-- Run once in your own Supabase project's SQL Editor. Create a learning user in Authentication > Users.
-- Never use service_role/secret keys in the browser.
create table if not exists public.yyki_task_sync (
 user_id uuid primary key references auth.users(id) on delete cascade,
 state jsonb not null default '{}'::jsonb check (jsonb_typeof(state) = 'object' and octet_length(state::text) < 1000000),
 version bigint not null default 1 check (version > 0)
);
alter table public.yyki_task_sync enable row level security;
revoke all on public.yyki_task_sync from anon;
grant select, insert, update on public.yyki_task_sync to authenticated;
drop policy if exists "read own task state" on public.yyki_task_sync;
drop policy if exists "insert own task state" on public.yyki_task_sync;
drop policy if exists "update own task state" on public.yyki_task_sync;
create policy "read own task state" on public.yyki_task_sync for select to authenticated using ((select auth.uid()) = user_id);
create policy "insert own task state" on public.yyki_task_sync for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "update own task state" on public.yyki_task_sync for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
