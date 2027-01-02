-- ==========================================================================
-- ФАСАД 3D — Приватные планировки и проекты пользователей (Supabase + RLS)
-- Вставьте весь код в Supabase Dashboard -> SQL Editor (режим Database!) -> Run.
-- Каждый пользователь видит ТОЛЬКО свои планировки, фото и настройки отделки.
-- Анонимный доступ закрыт полностью.
-- ==========================================================================

create table if not exists public.user_projects (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'Мой проект',
  kind text not null default 'apartment' check (kind in ('room', 'apartment', 'house2', 'house3', 'garage')),
  floor_plan jsonb not null default '{}'::jsonb,
  studio_cfg jsonb not null default '{}'::jsonb,
  balcony_cfg jsonb not null default '{}'::jsonb,
  notes jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create index if not exists user_projects_user_id_updated_idx
  on public.user_projects (user_id, updated_at desc);

alter table public.user_projects enable row level security;

revoke all on table public.user_projects from anon, authenticated;
grant select, insert, update, delete on table public.user_projects to authenticated;

drop policy if exists "user_projects_select_own" on public.user_projects;
create policy "user_projects_select_own"
  on public.user_projects for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "user_projects_insert_own" on public.user_projects;
create policy "user_projects_insert_own"
  on public.user_projects for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "user_projects_update_own" on public.user_projects;
create policy "user_projects_update_own"
  on public.user_projects for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "user_projects_delete_own" on public.user_projects;
create policy "user_projects_delete_own"
  on public.user_projects for delete
  to authenticated
  using ((select auth.uid()) = user_id);
