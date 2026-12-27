-- AetherPlan Supabase schema
-- Enable the UUID extension used for IDs.
create extension if not exists "uuid-ossp";

-- Profiles table stores the authenticated user row and the app snapshot.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  user_id uuid not null unique references auth.users(id) on delete cascade,
  full_name text,
  avatar_initials text,
  state jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create table if not exists public.tasks (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text,
  date date not null,
  start_time time,
  end_time time,
  duration_minutes integer,
  category text not null default 'study',
  priority text not null default 'medium',
  status text not null default 'pending',
  repeat_type text not null default 'none',
  reminders jsonb not null default '[]'::jsonb,
  tags text[] not null default '{}',
  subject_id uuid,
  habit_id uuid,
  xp_reward integer not null default 10,
  original_date date,
  carried_from_id uuid,
  days_overdue integer not null default 0,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.tasks enable row level security;

create table if not exists public.routine_blocks (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  start_time time not null,
  end_time time not null,
  category text not null default 'study',
  color text not null default '#7c3aed',
  schedule_type text not null default 'all',
  completed_dates text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.routine_blocks enable row level security;

create table if not exists public.subjects (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  color text not null,
  target_hours_per_week integer not null default 0,
  studied_hours_total numeric not null default 0,
  chapters jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.subjects enable row level security;

create table if not exists public.study_sessions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject_id uuid not null,
  date date not null,
  planned_minutes integer not null default 0,
  actual_minutes integer not null default 0,
  mode text not null default 'normal',
  notes text,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.study_sessions enable row level security;

create table if not exists public.attendance_subjects (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  color text not null,
  target_percentage integer not null default 75,
  total_classes integer not null default 0,
  classes_per_week integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.attendance_subjects enable row level security;

create table if not exists public.attendance_records (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject_id uuid not null references public.attendance_subjects(id) on delete cascade,
  date date not null,
  status text not null default 'present',
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.attendance_records enable row level security;

create table if not exists public.habits (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  description text,
  icon text not null default 'focus',
  color text not null default '#10b981',
  frequency text not null default 'daily',
  target_days integer[] not null default '{}',
  target_value integer,
  unit text,
  completions jsonb not null default '[]'::jsonb,
  current_streak integer not null default 0,
  longest_streak integer not null default 0,
  xp_per_completion integer not null default 15,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.habits enable row level security;

create table if not exists public.notes (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  content text not null default '',
  tags text[] not null default '{}',
  color text not null default '#8b5cf6',
  pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.notes enable row level security;

create table if not exists public.weekly_goals (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  completed boolean not null default false,
  week_start date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.weekly_goals enable row level security;

create table if not exists public.settings (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  preferences jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.settings enable row level security;

create table if not exists public.achievements (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  description text,
  icon text,
  earned_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.achievements enable row level security;

-- Row-level security helper: all user records are private to the authenticated session.
create policy "Profiles are private to the owner"
on public.profiles
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Tasks are private to the owner"
on public.tasks
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Routine blocks are private to the owner"
on public.routine_blocks
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Subjects are private to the owner"
on public.subjects
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Study sessions are private to the owner"
on public.study_sessions
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Attendance subjects are private to the owner"
on public.attendance_subjects
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Attendance records are private to the owner"
on public.attendance_records
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Habits are private to the owner"
on public.habits
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Notes are private to the owner"
on public.notes
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Weekly goals are private to the owner"
on public.weekly_goals
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Settings are private to the owner"
on public.settings
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Achievements are private to the owner"
on public.achievements
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- Helpful indexes for user-scoped queries.
create index if not exists idx_tasks_user_date on public.tasks (user_id, date);
create index if not exists idx_subjects_user on public.subjects (user_id);
create index if not exists idx_attendance_records_user_date on public.attendance_records (user_id, date);
create index if not exists idx_habits_user on public.habits (user_id);
create index if not exists idx_notes_user_updated on public.notes (user_id, updated_at desc);
create index if not exists idx_weekly_goals_user_week on public.weekly_goals (user_id, week_start);
