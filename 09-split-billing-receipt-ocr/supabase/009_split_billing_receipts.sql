-- 09-split-billing-receipt-ocr: Split Payment Plans & Receipt Verification Ledger
create table if not exists public.billing_contracts (
  id uuid primary key default gen_random_uuid(),
  reference text unique not null,
  customer_id uuid references public.profiles(id) on delete set null,
  plan_code text not null default 'DEPOSIT_SPLIT' check (plan_code in ('DEPOSIT_SPLIT', 'FULL_UPFRONT')),
  upfront_percent integer not null default 80 check (upfront_percent between 1 and 100),
  balance_percent integer not null default 20 check (balance_percent between 0 and 99),
  total_amount numeric(12, 2) not null check (total_amount >= 0),
  amount_paid numeric(12, 2) not null default 0 check (amount_paid >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.payment_receipts (
  id uuid primary key default gen_random_uuid(),
  contract_id uuid not null references public.billing_contracts(id) on delete cascade,
  receipt_url text not null,
  claimed_amount numeric(12, 2) not null check (claimed_amount > 0),
  ocr_status text not null default 'pending' check (ocr_status in ('pending', 'verified', 'rejected')),
  ocr_metadata jsonb not null default '{}'::jsonb,
  verified_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_billing_contracts_reference on public.billing_contracts(reference);
create index if not exists idx_payment_receipts_contract on public.payment_receipts(contract_id);

alter table public.billing_contracts enable row level security;
alter table public.payment_receipts enable row level security;

create policy "Customers view own billing contracts"
  on public.billing_contracts for select
  using (customer_id = auth.uid());

create policy "Customers view own payment receipts"
  on public.payment_receipts for select
  using (
    exists (
      select 1 from public.billing_contracts bc
      where bc.id = payment_receipts.contract_id and bc.customer_id = auth.uid()
    )
  );
