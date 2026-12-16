-- 10-custom-quotes-negotiation: RFQ Threads & Line-Item Quotes
create table if not exists public.quote_threads (
  id uuid primary key default gen_random_uuid(),
  reference text unique not null,
  customer_id uuid references public.profiles(id) on delete set null,
  customer_name text not null,
  customer_contact text not null,
  status text not null default 'submitted' check (status in ('submitted', 'quoted', 'countered', 'accepted', 'declined')),
  base_amount numeric(12, 2) not null default 0,
  add_ons jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_quote_threads_reference on public.quote_threads(reference);
create index if not exists idx_quote_threads_status on public.quote_threads(status);

alter table public.quote_threads enable row level security;

create policy "Customers view own quote threads"
  on public.quote_threads for select
  using (customer_id = auth.uid());
