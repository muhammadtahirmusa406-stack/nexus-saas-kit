-- 07-partner-marketplace-portal: Partner Accounts & Catalog Listings
create table if not exists public.partners (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  business_name text not null,
  partner_track text not null default 'supplier' check (partner_track in ('supplier', 'creator', 'service_provider')),
  status text not null default 'pending' check (status in ('pending', 'approved', 'suspended')),
  created_at timestamptz not null default now()
);

create table if not exists public.partner_listings (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.partners(id) on delete cascade,
  sku_code text not null,
  title text not null,
  category text not null default 'General',
  price numeric(12, 2) not null default 0,
  is_available boolean not null default true,
  image_url text,
  created_at timestamptz not null default now()
);

create index if not exists idx_partner_listings_partner on public.partner_listings(partner_id);
create index if not exists idx_partner_listings_available on public.partner_listings(is_available);

alter table public.partners enable row level security;
alter table public.partner_listings enable row level security;

create policy "Public can view approved partners"
  on public.partners for select
  using (status = 'approved' or profile_id = auth.uid());

create policy "Public can view active listings"
  on public.partner_listings for select
  using (
    is_available = true
    or exists (
      select 1 from public.partners p
      where p.id = partner_listings.partner_id and p.profile_id = auth.uid()
    )
  );
