-- Phase 2 core tables: task recurrence rules, tasks, habits, habit completions, and notes.
begin;

create function public.update_record_timestamp() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
revoke all on function public.update_record_timestamp() from public, anon, authenticated;

-- 1. Task recurrence rules
create table public.task_recurrence_rules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  description text not null default '' check (char_length(description) <= 2000),
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  category text check (category is null or char_length(category) <= 60),
  due_time time,
  frequency text not null check (frequency in ('daily', 'weekly', 'monthly', 'custom')),
  interval_count integer not null default 1 check (interval_count >= 1 and interval_count <= 365),
  weekdays smallint[] not null default '{}',
  month_day smallint check (month_day is null or (month_day >= 1 and month_day <= 31)),
  start_date date not null,
  end_date date check (end_date is null or end_date >= start_date),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.task_recurrence_rules enable row level security;
revoke all on public.task_recurrence_rules from anon, authenticated;
grant select, insert, update, delete on public.task_recurrence_rules to authenticated;

create policy "Read own recurrence rules" on public.task_recurrence_rules for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Insert own recurrence rules" on public.task_recurrence_rules for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Update own recurrence rules" on public.task_recurrence_rules for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Delete own recurrence rules" on public.task_recurrence_rules for delete to authenticated
  using ((select auth.uid()) = user_id);

create index task_recurrence_rules_user_active_idx
  on public.task_recurrence_rules (user_id, is_active);

create trigger task_recurrence_rules_updated before update on public.task_recurrence_rules
for each row execute function public.update_record_timestamp();

-- 2. Tasks
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  recurrence_rule_id uuid references public.task_recurrence_rules(id) on delete set null,
  occurrence_date date,
  title text not null check (char_length(title) between 1 and 200),
  description text not null default '' check (char_length(description) <= 2000),
  due_at timestamptz,
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  status text not null default 'pending' check (status in ('pending', 'in_progress', 'completed')),
  category text check (category is null or char_length(category) <= 60),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.tasks enable row level security;
revoke all on public.tasks from anon, authenticated;
grant select, insert, update, delete on public.tasks to authenticated;

create policy "Read own tasks" on public.tasks for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Insert own tasks" on public.tasks for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Update own tasks" on public.tasks for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Delete own tasks" on public.tasks for delete to authenticated
  using ((select auth.uid()) = user_id);

create unique index tasks_unique_recurrence_occurrence_idx
  on public.tasks (user_id, recurrence_rule_id, occurrence_date)
  where recurrence_rule_id is not null and occurrence_date is not null;

create index tasks_user_status_due_idx
  on public.tasks (user_id, status, due_at);

create trigger tasks_updated before update on public.tasks
for each row execute function public.update_record_timestamp();

-- 3. Habits
create table public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  description text not null default '' check (char_length(description) <= 1000),
  icon text not null default 'check-circle' check (char_length(icon) <= 40),
  color text not null default 'emerald' check (char_length(color) <= 30),
  frequency text not null default 'daily' check (frequency in ('daily', 'weekdays')),
  selected_weekdays smallint[] not null default '{}',
  start_date date not null default current_date,
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.habits enable row level security;
revoke all on public.habits from anon, authenticated;
grant select, insert, update, delete on public.habits to authenticated;

create policy "Read own habits" on public.habits for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Insert own habits" on public.habits for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Update own habits" on public.habits for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Delete own habits" on public.habits for delete to authenticated
  using ((select auth.uid()) = user_id);

create index habits_user_archived_idx
  on public.habits (user_id, is_archived);

create trigger habits_updated before update on public.habits
for each row execute function public.update_record_timestamp();

-- 4. Habit completions
create table public.habit_completions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  habit_id uuid not null references public.habits(id) on delete cascade,
  completed_date date not null,
  created_at timestamptz not null default now(),
  constraint habit_completions_unique_day unique (habit_id, completed_date)
);

alter table public.habit_completions enable row level security;
revoke all on public.habit_completions from anon, authenticated;
grant select, insert, delete on public.habit_completions to authenticated;

create policy "Read own habit completions" on public.habit_completions for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Insert own habit completions" on public.habit_completions for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Delete own habit completions" on public.habit_completions for delete to authenticated
  using ((select auth.uid()) = user_id);

create index habit_completions_user_date_idx
  on public.habit_completions (user_id, completed_date);

-- 5. Notes
create table public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  content text not null default '' check (char_length(content) <= 50000),
  category text check (category is null or char_length(category) <= 60),
  tags text[] not null default '{}',
  is_pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.notes enable row level security;
revoke all on public.notes from anon, authenticated;
grant select, insert, update, delete on public.notes to authenticated;

create policy "Read own notes" on public.notes for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Insert own notes" on public.notes for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Update own notes" on public.notes for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Delete own notes" on public.notes for delete to authenticated
  using ((select auth.uid()) = user_id);

create index notes_user_pinned_updated_idx
  on public.notes (user_id, is_pinned desc, updated_at desc);

create trigger notes_updated before update on public.notes
for each row execute function public.update_record_timestamp();

commit;
