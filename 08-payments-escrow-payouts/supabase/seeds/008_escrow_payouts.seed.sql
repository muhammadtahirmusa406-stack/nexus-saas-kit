-- Dev seed for 08-payments-escrow-payouts
insert into public.escrow_payouts (reference, recipient_id, amount, schedule, status)
values
  ('PAY-SEED-1001', '00000000-0000-0000-0000-000000000003', 25000.00, 'instant', 'held_in_escrow'),
  ('PAY-SEED-1002', '00000000-0000-0000-0000-000000000003', 48500.00, 'daily_batch', 'queued')
on conflict (reference) do nothing;
