-- Run this once in the Supabase SQL editor (your project → SQL Editor → New query).
-- Creates the tables the app syncs to, scoped per-user via RLS.

create table if not exists categories (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null,
  hue int not null
);

create table if not exists recurring_defs (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  category text not null,
  topic_id text,
  title text not null,
  time text not null default '',
  priority text not null
);

create table if not exists tasks (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  def_id text,
  date date not null,
  category text not null,
  topic_id text,
  title text not null,
  time text not null default '',
  priority text not null,
  recurring boolean not null default false,
  done boolean not null default false,
  note text not null default ''
);

-- Study subjects (e.g. "GenAI", "Automation") with their own running notes.
create table if not exists study_topics (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null,
  notes text not null default ''
);

create index if not exists tasks_user_date_idx on tasks (user_id, date);

alter table categories enable row level security;
alter table recurring_defs enable row level security;
alter table tasks enable row level security;
alter table study_topics enable row level security;

create policy "own categories" on categories
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own recurring_defs" on recurring_defs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own tasks" on tasks
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own study_topics" on study_topics
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
