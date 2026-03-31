-- Create assignments table
create table if not exists public.assignments (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null,
  title text not null,
  course text not null,
  raw_content text,
  due_date timestamptz not null,
  suggested_start_date timestamptz not null,
  time_estimate_hours numeric not null,
  summary text not null,
  subtasks jsonb not null default '[]'::jsonb,
  difficulty text check (difficulty in ('easy', 'medium', 'hard')),
  status text not null default 'pending' check (status in ('pending', 'in_progress', 'complete')),
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  updated_at timestamptz not null default now()
);

-- Create reminder_log table
create table if not exists public.reminder_log (
  id uuid default gen_random_uuid() primary key,
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  reminder_type text not null check (reminder_type in ('start', 'fallback')),
  sent_at timestamptz not null default now(),
  status text not null default 'sent' check (status in ('sent', 'failed')),
  created_at timestamptz not null default now()
);

-- Create indexes for better query performance
create index if not exists idx_assignments_user_id on public.assignments(user_id);
create index if not exists idx_assignments_due_date on public.assignments(due_date);
create index if not exists idx_assignments_status on public.assignments(status);
create index if not exists idx_reminder_log_assignment_id on public.reminder_log(assignment_id);

-- Enable RLS (Row Level Security)
alter table public.assignments enable row level security;
alter table public.reminder_log enable row level security;

-- Create RLS policies (allow users to see only their own assignments)
create policy "Users can view their own assignments" on public.assignments
  for select using (true); -- For now, allow all. In production, use auth.uid()

create policy "Users can insert their own assignments" on public.assignments
  for insert with check (true); -- For now, allow all. In production, use auth.uid()

create policy "Users can update their own assignments" on public.assignments
  for update using (true); -- For now, allow all. In production, use auth.uid()
