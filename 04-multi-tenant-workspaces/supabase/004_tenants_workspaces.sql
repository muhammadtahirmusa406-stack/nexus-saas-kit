-- 04-multi-tenant-workspaces: Organizations, Branches & Memberships
create table if not exists public.tenants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.tenant_memberships (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  member_role text not null default 'member' check (member_role in ('owner', 'admin', 'member')),
  created_at timestamptz not null default now(),
  unique (tenant_id, user_id)
);

create index if not exists idx_tenant_memberships_user on public.tenant_memberships(user_id);

alter table public.tenants enable row level security;
alter table public.tenant_memberships enable row level security;

create policy "Members can view their tenants"
  on public.tenants for select
  using (
    exists (
      select 1 from public.tenant_memberships tm
      where tm.tenant_id = tenants.id and tm.user_id = auth.uid()
    )
  );
