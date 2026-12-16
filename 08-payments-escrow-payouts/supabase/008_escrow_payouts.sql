-- 08-payments-escrow-payouts: Settlement Accounts & Escrow Ledger
create table if not exists public.settlement_accounts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  bank_code text not null,
  bank_name text not null,
  account_number text not null,
  account_name text not null,
  recipient_code text,
  is_verified boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.escrow_payouts (
  id uuid primary key default gen_random_uuid(),
  reference text unique not null,
  recipient_id uuid not null references public.profiles(id) on delete restrict,
  amount numeric(12, 2) not null check (amount > 0),
  schedule text not null default 'instant' check (schedule in ('instant', 'daily_batch')),
  status text not null default 'held_in_escrow' check (status in ('held_in_escrow', 'queued', 'paid', 'failed')),
  provider_transfer_code text,
  released_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_escrow_payouts_recipient on public.escrow_payouts(recipient_id);
create index if not exists idx_escrow_payouts_status on public.escrow_payouts(status);

alter table public.settlement_accounts enable row level security;
alter table public.escrow_payouts enable row level security;

create policy "Owners manage own settlement accounts"
  on public.settlement_accounts for all
  using (owner_id = auth.uid());

create policy "Recipients view own payouts"
  on public.escrow_payouts for select
  using (recipient_id = auth.uid());

create table if not exists public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  event_key text unique not null,
  provider text not null,
  payload jsonb not null default '{}'::jsonb,
  processed_at timestamptz not null default now()
);
