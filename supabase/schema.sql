-- ============================================================
-- KCA GPA Calculator — Supabase Schema
-- Run this entire file in your Supabase SQL Editor (once)
-- ============================================================

-- 1. Profiles table (extends auth.users)
create table if not exists public.profiles (
  id         uuid references auth.users(id) on delete cascade primary key,
  full_name  text,
  student_id text,
  program    text,
  created_at timestamptz default now()
);

-- 2. Semester GPA records
create table if not exists public.semester_gpas (
  id            uuid default gen_random_uuid() primary key,
  user_id       uuid references auth.users(id) on delete cascade not null,
  semester_id   text not null,         -- e.g. '1.1', '1.2', '2.1' ... '4.2'
  direct_gpa    numeric(4,2),          -- GPA pasted directly from LMS
  created_at    timestamptz default now(),
  updated_at    timestamptz default now(),
  unique (user_id, semester_id)
);

-- 3. Individual unit marks (for calculate-from-marks mode)
create table if not exists public.unit_marks (
  id           uuid default gen_random_uuid() primary key,
  user_id      uuid references auth.users(id) on delete cascade not null,
  semester_id  text not null,
  unit_name    text not null default '',
  mark         numeric(5,2),           -- 0–100
  credits      smallint default 3,
  created_at   timestamptz default now(),
  updated_at   timestamptz default now()
);

-- ============================================================
-- Row Level Security
-- ============================================================

alter table public.profiles      enable row level security;
alter table public.semester_gpas enable row level security;
alter table public.unit_marks    enable row level security;

-- profiles
create policy "Users can view own profile"
  on public.profiles for select using (auth.uid() = id);
create policy "Users can insert own profile"
  on public.profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

-- semester_gpas
create policy "Users can view own semester gpas"
  on public.semester_gpas for select using (auth.uid() = user_id);
create policy "Users can insert own semester gpas"
  on public.semester_gpas for insert with check (auth.uid() = user_id);
create policy "Users can update own semester gpas"
  on public.semester_gpas for update using (auth.uid() = user_id);
create policy "Users can delete own semester gpas"
  on public.semester_gpas for delete using (auth.uid() = user_id);

-- unit_marks
create policy "Users can view own unit marks"
  on public.unit_marks for select using (auth.uid() = user_id);
create policy "Users can insert own unit marks"
  on public.unit_marks for insert with check (auth.uid() = user_id);
create policy "Users can update own unit marks"
  on public.unit_marks for update using (auth.uid() = user_id);
create policy "Users can delete own unit marks"
  on public.unit_marks for delete using (auth.uid() = user_id);

-- ============================================================
-- Auto-create profile on sign-up trigger
-- ============================================================

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- Auto-update updated_at
-- ============================================================

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_semester_gpas_updated_at
  before update on public.semester_gpas
  for each row execute procedure public.set_updated_at();

create trigger set_unit_marks_updated_at
  before update on public.unit_marks
  for each row execute procedure public.set_updated_at();
