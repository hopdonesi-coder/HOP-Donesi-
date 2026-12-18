-- Initial HOP Donesi platform schema. Review and apply to a dedicated non-production project first.
begin;

create extension if not exists pgcrypto;
create type public.user_role as enum ('customer', 'partner_user', 'driver', 'admin', 'system_worker');
create type public.partner_kind as enum ('restaurant', 'store');
create type public.partner_status as enum ('draft', 'active', 'suspended');
create type public.partner_member_role as enum ('owner', 'manager', 'operator');
create type public.order_status as enum ('new', 'waiting_for_preparation', 'ready_for_pickup', 'in_delivery', 'completed', 'cancelled');
create type public.payment_method as enum ('cash_on_delivery', 'aircash');
create type public.payment_status as enum ('pending', 'authorized', 'paid', 'failed', 'refunded');
create type public.ledger_entry_type as enum ('gross_product_value', 'partner_commission', 'partner_payable', 'hop_receivable', 'payment_received', 'refund', 'adjustment', 'settlement');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role public.user_role not null default 'customer',
  full_name text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.customers (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  default_address jsonb,
  created_at timestamptz not null default now()
);
create table public.partners (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  kind public.partner_kind not null,
  status public.partner_status not null default 'draft',
  timezone text not null default 'Europe/Sarajevo',
  opening_hours jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.partner_memberships (
  partner_id uuid not null references public.partners(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  member_role public.partner_member_role not null,
  created_at timestamptz not null default now(),
  primary key (partner_id, user_id)
);
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(user_id),
  status public.order_status not null default 'new',
  delivery_address jsonb not null,
  payment_method public.payment_method not null,
  payment_status public.payment_status not null default 'pending',
  currency char(3) not null default 'BAM',
  subtotal numeric(12,2) not null default 0 check (subtotal >= 0),
  delivery_fee numeric(12,2) not null default 0 check (delivery_fee >= 0),
  total numeric(12,2) not null default 0 check (total >= 0),
  driver_id uuid references public.profiles(id),
  driver_accepted_at timestamptz,
  idempotency_key text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (customer_id, idempotency_key)
);
create table public.partner_orders (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  partner_id uuid not null references public.partners(id),
  status public.order_status not null default 'new',
  product_subtotal numeric(12,2) not null default 0 check (product_subtotal >= 0),
  commission_rate numeric(7,4) not null default 0 check (commission_rate >= 0 and commission_rate <= 1),
  commission_amount numeric(12,2) not null default 0 check (commission_amount >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (order_id, partner_id)
);
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  partner_order_id uuid not null references public.partner_orders(id) on delete cascade,
  product_id uuid not null,
  product_name_snapshot text not null,
  unit_price numeric(12,2) not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0 and quantity <= 50),
  line_total numeric(12,2) not null check (line_total >= 0),
  created_at timestamptz not null default now()
);
create table public.order_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  partner_order_id uuid references public.partner_orders(id) on delete cascade,
  actor_user_id uuid references public.profiles(id),
  event_type text not null,
  from_status public.order_status,
  to_status public.order_status,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create table public.financial_ledger_entries (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders(id),
  partner_order_id uuid references public.partner_orders(id),
  partner_id uuid references public.partners(id),
  entry_type public.ledger_entry_type not null,
  amount numeric(12,2) not null,
  currency char(3) not null default 'BAM',
  reference text,
  idempotency_key text not null unique,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create table public.audit_events (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid references public.profiles(id),
  action text not null,
  resource_type text not null,
  resource_id uuid,
  reason text,
  correlation_id text,
  before_state jsonb,
  after_state jsonb,
  created_at timestamptz not null default now()
);

create index orders_customer_created_idx on public.orders (customer_id, created_at desc);
create index orders_driver_status_idx on public.orders (driver_id, status);
create index partner_orders_partner_status_idx on public.partner_orders (partner_id, status);
create index order_items_partner_order_idx on public.order_items (partner_order_id);
create index order_events_order_created_idx on public.order_events (order_id, created_at);
create index ledger_partner_created_idx on public.financial_ledger_entries (partner_id, created_at);

create function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  insert into public.customers (user_id) values (new.id) on conflict (user_id) do nothing;
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

create schema if not exists app_private;
create function app_private.is_partner_member(target_partner_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.partner_memberships membership
    where membership.partner_id = target_partner_id
      and membership.user_id = (select auth.uid())
  );
$$;
create function app_private.can_read_order(target_order_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.orders o
    where o.id = target_order_id
      and (
        o.customer_id = (select auth.uid())
        or exists (
          select 1 from public.partner_orders po
          join public.partner_memberships pm on pm.partner_id = po.partner_id
          where po.order_id = o.id and pm.user_id = (select auth.uid())
        )
      )
  );
$$;
create function app_private.can_read_partner_order(target_partner_order_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.partner_orders po
    join public.orders o on o.id = po.order_id
    where po.id = target_partner_order_id
      and (
        o.customer_id = (select auth.uid())
        or exists (
          select 1 from public.partner_memberships pm
          where pm.partner_id = po.partner_id and pm.user_id = (select auth.uid())
        )
      )
  );
$$;

revoke all on schema app_private from public;
revoke all on function public.handle_new_user() from public;
revoke all on function app_private.is_partner_member(uuid) from public;
revoke all on function app_private.can_read_order(uuid) from public;
revoke all on function app_private.can_read_partner_order(uuid) from public;

grant usage on schema app_private to authenticated;
grant execute on function app_private.is_partner_member(uuid) to authenticated;
grant execute on function app_private.can_read_order(uuid) to authenticated;
grant execute on function app_private.can_read_partner_order(uuid) to authenticated;

alter table public.profiles enable row level security;
alter table public.customers enable row level security;
alter table public.partners enable row level security;
alter table public.partner_memberships enable row level security;
alter table public.orders enable row level security;
alter table public.partner_orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_events enable row level security;
alter table public.financial_ledger_entries enable row level security;
alter table public.audit_events enable row level security;

create policy profiles_select_own on public.profiles
for select to authenticated using (id = (select auth.uid()));
revoke update on public.profiles from authenticated;
grant update (full_name, phone) on public.profiles to authenticated;
create policy profiles_update_own on public.profiles
for update to authenticated using (id = (select auth.uid()))
with check (id = (select auth.uid()));

create policy customers_select_own on public.customers
for select to authenticated using (user_id = (select auth.uid()));
create policy customers_update_own on public.customers
for update to authenticated using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy partners_read_active on public.partners
for select to authenticated
using (status = 'active' or (select app_private.is_partner_member(id)));
create policy members_read_own on public.partner_memberships
for select to authenticated using (user_id = (select auth.uid()));

create policy orders_customer_or_partner_read on public.orders
for select to authenticated using ((select app_private.can_read_order(id)));
create policy partner_orders_customer_or_member_read on public.partner_orders
for select to authenticated using ((select app_private.can_read_partner_order(id)));
create policy order_items_customer_or_member_read on public.order_items
for select to authenticated using ((select app_private.can_read_partner_order(partner_order_id)));
create policy order_events_customer_or_member_read on public.order_events
for select to authenticated
using (
  (select app_private.can_read_order(order_id))
  and (
    partner_order_id is null
    or (select app_private.can_read_partner_order(partner_order_id))
  )
);

-- Financial ledger and audit events intentionally have no authenticated policies.
-- Trusted server workflows must enforce domain authorization and use restricted server credentials.
commit;
