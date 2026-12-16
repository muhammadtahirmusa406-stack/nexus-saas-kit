-- 16-background-jobs: Idempotent Async Queue & Dead Letter Queue (DLQ)
create table if not exists public.job_queue (
  id uuid primary key default gen_random_uuid(),
  job_name text not null,
  idempotency_key text unique not null,
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'pending' check (status in ('pending', 'running', 'completed', 'failed', 'dlq')),
  attempts integer not null default 0,
  max_attempts integer not null default 3,
  run_after timestamptz not null default now(),
  last_error text,
  created_at timestamptz not null default now()
);

create index if not exists idx_job_queue_poll on public.job_queue(status, run_after);

alter table public.job_queue enable row level security;
