-- ==========================================================================
-- ФАСАД 3D — Схема базы данных Supabase (с защитой RLS и явными GRANT)
-- Вставьте весь код в Supabase Dashboard -> SQL Editor -> Run.
-- ==========================================================================

-- 1. Профиль пользователя (город, имя, прохождение обучения)
create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  city_id text not null default 'vologda',
  onboarding_done boolean not null default false,
  updated_at timestamptz not null default now()
);

-- 2. Сохранённые заявки и подборки ремонтов / кухонь
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  city text not null,
  customer_name text not null default '',
  contact text not null default '',
  note text not null default '',
  style_id text not null default '',
  cfg jsonb not null default '{}'::jsonb,
  summary_text text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists bookings_user_id_created_at_idx
  on public.bookings (user_id, created_at desc);

-- 3. Включаем Row Level Security (RLS) на всех таблицах
alter table public.profiles enable row level security;
alter table public.bookings enable row level security;

-- 4. Чистые права доступа (анонимам доступ закрыт полностью)
revoke all on table public.profiles from anon, authenticated;
revoke all on table public.bookings from anon, authenticated;

grant select, insert, update, delete on table public.profiles to authenticated;
grant select, insert, update, delete on table public.bookings to authenticated;

-- 5. Политики RLS для public.profiles
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "profiles_delete_own" on public.profiles;
create policy "profiles_delete_own"
  on public.profiles for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 6. Политики RLS для public.bookings
drop policy if exists "bookings_select_own" on public.bookings;
create policy "bookings_select_own"
  on public.bookings for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "bookings_insert_own" on public.bookings;
create policy "bookings_insert_own"
  on public.bookings for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "bookings_update_own" on public.bookings;
create policy "bookings_update_own"
  on public.bookings for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "bookings_delete_own" on public.bookings;
create policy "bookings_delete_own"
  on public.bookings for delete
  to authenticated
  using ((select auth.uid()) = user_id);
