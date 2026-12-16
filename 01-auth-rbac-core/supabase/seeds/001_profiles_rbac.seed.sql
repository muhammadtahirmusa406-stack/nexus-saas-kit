-- Dev seed for 01-auth-rbac-core (safe idempotent upsert)
insert into public.profiles (id, full_name, phone_e164, role)
values
  ('00000000-0000-0000-0000-000000000001', 'System Admin', '+2348000000001', 'super_admin'),
  ('00000000-0000-0000-0000-000000000002', 'Ops Operator', '+2348000000002', 'operator'),
  ('00000000-0000-0000-0000-000000000003', 'Demo Partner', '+2348000000003', 'partner')
on conflict (id) do nothing;
