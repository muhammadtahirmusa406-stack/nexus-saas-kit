-- 11-public-status-tracker: Reference/Contact Lookup & Milestone Timeline
create table if not exists public.tracked_records (
  id uuid primary key default gen_random_uuid(),
  reference text unique not null,
  customer_contact text not null,
  status text not null default 'received',
  total_amount numeric(12, 2) not null default 0,
  amount_paid numeric(12, 2) not null default 0,
  milestones jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_tracked_records_reference on public.tracked_records(reference);
create index if not exists idx_tracked_records_contact on public.tracked_records(customer_contact);

alter table public.tracked_records enable row level security;

-- Public lookup is handled via a security-definer RPC or server action filtering by exact reference/contact
create or replace function public.lookup_tracked_record(p_query text)
returns setof public.tracked_records
language sql
security definer
set search_path = public
as $$
  select *
  from public.tracked_records
  where lower(reference) = lower(trim(p_query))
     or lower(customer_contact) = lower(trim(p_query))
  limit 5;
$$;
