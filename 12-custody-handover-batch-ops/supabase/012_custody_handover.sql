-- 12-custody-handover-batch-ops: Dual-Factor QR + PIN Chain-of-Custody Audit Log
create table if not exists public.custody_tokens (
  id uuid primary key default gen_random_uuid(),
  record_id uuid not null,
  reference text not null,
  qr_payload text unique not null,
  pin_hash text not null,
  issued_to uuid references public.profiles(id) on delete set null,
  verified_by uuid references public.profiles(id) on delete set null,
  verified_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_custody_tokens_record on public.custody_tokens(record_id);
create index if not exists idx_custody_tokens_reference on public.custody_tokens(reference);

alter table public.custody_tokens enable row level security;

create policy "Participants view assigned custody tokens"
  on public.custody_tokens for select
  using (issued_to = auth.uid() or verified_by = auth.uid());
