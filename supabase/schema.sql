-- Purpose persistent MVP schema
-- Run this in the Supabase SQL editor (once per project).

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '',
  xp integer not null default 0,
  coins integer not null default 0,
  streak integer not null default 0,
  last_active_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.life_profiles (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  current_situation text not null default '',
  destination text not null default '',
  purpose text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  category text not null check (category in ('career', 'financial', 'physical', 'mind')),
  title text not null,
  current_value numeric not null default 0,
  target_value numeric,
  unit text,
  deadline date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.missions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  description text not null default '',
  category text not null check (category in ('career', 'financial', 'physical', 'mind')),
  xp integer not null default 0,
  status text not null default 'pending'
    check (status in ('pending', 'active', 'completed')),
  is_main boolean not null default false,
  mission_date date not null default (timezone('utc', now()))::date,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.daily_progress (
  user_id uuid not null references public.profiles (id) on delete cascade,
  date date not null,
  xp integer not null default 0,
  missions_completed integer not null default 0,
  missions_total integer not null default 0,
  primary key (user_id, date)
);

create index if not exists missions_user_date_idx
  on public.missions (user_id, mission_date);

create unique index if not exists missions_one_main_per_day
  on public.missions (user_id, mission_date)
  where is_main;

create unique index if not exists missions_one_category_per_day
  on public.missions (user_id, mission_date, category);

create index if not exists goals_user_idx on public.goals (user_id);

alter table public.profiles enable row level security;
alter table public.life_profiles enable row level security;
alter table public.goals enable row level security;
alter table public.missions enable row level security;
alter table public.daily_progress enable row level security;

drop policy if exists "profiles_own" on public.profiles;
create policy "profiles_own" on public.profiles
  for all using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "life_profiles_own" on public.life_profiles;
create policy "life_profiles_own" on public.life_profiles
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "goals_own" on public.goals;
create policy "goals_own" on public.goals
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "missions_own" on public.missions;
create policy "missions_own" on public.missions
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "daily_progress_own" on public.daily_progress;
create policy "daily_progress_own" on public.daily_progress
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1), 'Player')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.complete_mission(p_mission_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  m public.missions%rowtype;
  added_xp integer;
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;

  update public.missions
  set status = 'completed',
      completed_at = now()
  where id = p_mission_id
    and user_id = auth.uid()
    and status is distinct from 'completed'
  returning * into m;

  if not found then
    return jsonb_build_object('ok', false, 'reason', 'already_completed_or_missing');
  end if;

  added_xp := coalesce(m.xp, 0);

  update public.profiles
  set xp = xp + added_xp,
      coins = coins + greatest(10, added_xp / 4),
      updated_at = now()
  where id = auth.uid();

  insert into public.daily_progress as dp (
    user_id, date, xp, missions_completed, missions_total
  )
  values (auth.uid(), m.mission_date, added_xp, 1, 0)
  on conflict (user_id, date) do update
  set xp = dp.xp + excluded.xp,
      missions_completed = dp.missions_completed + 1;

  return jsonb_build_object(
    'ok', true,
    'xp', added_xp,
    'mission_id', m.id,
    'completed_at', m.completed_at
  );
end;
$$;

revoke all on function public.complete_mission(uuid) from public;
grant execute on function public.complete_mission(uuid) to authenticated;
