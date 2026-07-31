-- Run this once against your Neon database (Neon console -> SQL Editor -> paste & run)

create extension if not exists "pgcrypto";

create table if not exists students (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  age integer,
  grade_class text,
  school text,
  created_at timestamptz not null default now()
);

create table if not exists goals (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references students(id) on delete cascade,
  description text not null,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  target_date timestamptz
);

create table if not exists sessions (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references students(id) on delete cascade,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  status text not null default 'recording',
  -- Raw audio is never persisted (processed in-memory, then discarded).
  -- Transcripts are plain text and small, so they're stored directly here.
  transcript_raw text,
  transcript_english text,
  reviewed_by_psychologist boolean not null default false
);

create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null unique references sessions(id) on delete cascade,
  session_summary text,
  key_topics text,
  student_emotions text,
  observed_behaviors text,
  protective_factors text,
  items_to_monitor text,
  soap_note text,
  followup_questions text,
  coping_activities text,
  student_handout text,
  parent_summary text,
  teacher_summary text,
  ai_generated_raw text,
  edited_by_psychologist boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists reminders (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references students(id) on delete cascade,
  note text not null,
  due_date timestamptz,
  completed boolean not null default false
);
