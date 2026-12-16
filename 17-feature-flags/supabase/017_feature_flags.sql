-- 17-feature-flags: Remote Config, Kill Switches & Rollout Rules
create table if not exists public.feature_flags (
  key text primary key,
  enabled boolean not null default false,
  rollout_percent integer not null default 0 check (rollout_percent between 0 and 100),
  allowed_user_ids uuid[] not null default '{}',
  description text,
  updated_at timestamptz not null default now()
);

alter table public.feature_flags enable row level security;

create policy "Authenticated users can read feature flags"
  on public.feature_flags for select
  using (auth.role() = 'authenticated' or auth.role() = 'anon');
