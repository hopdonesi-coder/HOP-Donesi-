-- HOP Donesi: initial identity and partner-access foundation.
-- Business tables for catalogue, orders, payments, subscriptions and finance
-- will be introduced in separate reviewed migrations.

create schema if not exists private;

revoke all on schema private from public;
grant usage on schema private to anon, authenticated;

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  phone_e164 text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_display_name_length check (
    display_name is null or char_length(display_name) between 1 and 120
  ),
  constraint profiles_phone_e164_format check (
    phone_e164 is null or phone_e164 ~ '^\+[1-9][0-9]{7,14}$'
  )
);

create table if not exists public.partner_organizations (
  id uuid primary key default gen_random_uuid(),
  business_name text not null,
  business_type text not null check (business_type in ('restaurant', 'retail')),
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint partner_organizations_business_name_length check (
    char_length(business_name) between 1 and 160
  )
);

create table if not exists public.partner_memberships (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.partner_organizations (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null check (role in ('owner', 'manager', 'staff')),
  status text not null default 'invited' check (status in ('invited', 'active', 'suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (partner_id, user_id)
);

create index if not exists partner_memberships_user_status_idx
  on public.partner_memberships (user_id, status);

create table if not exists public.delivery_addresses (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles (id) on delete cascade,
  label text,
  recipient_name text not null,
  phone_e164 text not null,
  address_line_1 text not null,
  address_line_2 text,
  settlement text not null,
  municipality text not null,
  postal_code text,
  delivery_instructions text,
  latitude double precision,
  longitude double precision,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint delivery_addresses_phone_e164_format check (
    phone_e164 ~ '^\+[1-9][0-9]{7,14}$'
  ),
  constraint delivery_addresses_latitude_range check (
    latitude is null or latitude between -90 and 90
  ),
  constraint delivery_addresses_longitude_range check (
    longitude is null or longitude between -180 and 180
  ),
  constraint delivery_addresses_line_length check (
    char_length(address_line_1) between 1 and 200
  ),
  constraint delivery_addresses_recipient_name_length check (
    char_length(recipient_name) between 1 and 120
  )
);

create index if not exists delivery_addresses_customer_idx
  on public.delivery_addresses (customer_id);

create unique index if not exists delivery_addresses_one_default_per_customer
  on public.delivery_addresses (customer_id)
  where is_default = true;

create or replace function private.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'display_name', '')), '')
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

revoke all on function private.handle_new_auth_user() from public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_auth_user();

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function private.set_updated_at();

drop trigger if exists partner_organizations_set_updated_at on public.partner_organizations;
create trigger partner_organizations_set_updated_at
  before update on public.partner_organizations
  for each row execute function private.set_updated_at();

drop trigger if exists partner_memberships_set_updated_at on public.partner_memberships;
create trigger partner_memberships_set_updated_at
  before update on public.partner_memberships
  for each row execute function private.set_updated_at();

drop trigger if exists delivery_addresses_set_updated_at on public.delivery_addresses;
create trigger delivery_addresses_set_updated_at
  before update on public.delivery_addresses
  for each row execute function private.set_updated_at();

create or replace function private.is_partner_member(target_partner_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.partner_memberships as membership
    where membership.partner_id = target_partner_id
      and membership.user_id = (select auth.uid())
      and membership.status = 'active'
  );
$$;

revoke all on function private.is_partner_member(uuid) from public;
grant execute on function private.is_partner_member(uuid) to anon, authenticated;

alter table public.profiles enable row level security;
alter table public.partner_organizations enable row level security;
alter table public.partner_memberships enable row level security;
alter table public.delivery_addresses enable row level security;

grant select on public.profiles to authenticated;
grant update (display_name, phone_e164) on public.profiles to authenticated;
grant select on public.partner_organizations to anon, authenticated;
grant select on public.partner_memberships to authenticated;
grant select, insert, update, delete on public.delivery_addresses to authenticated;

drop policy if exists "Profiles are visible to their owner" on public.profiles;
create policy "Profiles are visible to their owner"
  on public.profiles
  for select
  to authenticated
  using (id = (select auth.uid()));

drop policy if exists "Profiles are editable by their owner" on public.profiles;
create policy "Profiles are editable by their owner"
  on public.profiles
  for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

drop policy if exists "Active partners are public; members can view their partner" on public.partner_organizations;
create policy "Active partners are public; members can view their partner"
  on public.partner_organizations
  for select
  to anon, authenticated
  using (is_active = true or private.is_partner_member(id));

drop policy if exists "Partner memberships are visible within the partner" on public.partner_memberships;
create policy "Partner memberships are visible within the partner"
  on public.partner_memberships
  for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or private.is_partner_member(partner_id)
  );

drop policy if exists "Customers manage their own delivery addresses" on public.delivery_addresses;
create policy "Customers manage their own delivery addresses"
  on public.delivery_addresses
  for all
  to authenticated
  using (customer_id = (select auth.uid()))
  with check (customer_id = (select auth.uid()));

comment on table public.profiles is
  'Minimal application profile linked one-to-one to Supabase Auth users.';
comment on table public.partner_organizations is
  'Restaurant or retail partner tenant. Partner writes are server-controlled.';
comment on table public.partner_memberships is
  'Tenant membership and role for a partner user. Membership administration is server-controlled.';
comment on table public.delivery_addresses is
  'Private customer delivery addresses. Access is restricted to the owning customer.';
