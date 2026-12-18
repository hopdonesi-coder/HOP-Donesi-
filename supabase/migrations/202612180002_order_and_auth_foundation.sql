-- HOP Donesi identity access, catalog, subscriptions, delivery zones and atomic order creation.
-- Apply to a dedicated non-production Supabase project only after reviewing the migration.

begin;

create type public.subscription_status as enum ('active', 'paused', 'cancelled', 'expired');

alter table public.partners
  add column commission_rate numeric(7,4) not null default 0
  check (commission_rate >= 0 and commission_rate <= 1);

alter table public.orders
  add column idempotency_payload jsonb not null default '{}'::jsonb;

create table public.delivery_zones (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  max_distance_km numeric(7,2) not null check (max_distance_km > 0),
  delivery_fee numeric(12,2) not null check (delivery_fee >= 0),
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.customer_addresses (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(user_id) on delete cascade,
  label text,
  address_line text not null,
  settlement text not null,
  city text not null,
  postal_code text,
  delivery_zone_id uuid references public.delivery_zones(id),
  distance_km numeric(7,2) check (distance_km is null or distance_km >= 0),
  latitude numeric(9,6),
  longitude numeric(9,6),
  delivery_instructions text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (latitude is null or (latitude >= -90 and latitude <= 90)),
  check (longitude is null or (longitude >= -180 and longitude <= 180))
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.partners(id) on delete cascade,
  name text not null,
  description text,
  sku text,
  unit_price numeric(12,2) not null check (unit_price >= 0),
  currency char(3) not null default 'BAM' check (currency = 'BAM'),
  is_available boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index products_partner_availability_idx
  on public.products (partner_id, is_available);
create index addresses_customer_idx
  on public.customer_addresses (customer_id, created_at desc);

create table public.subscription_plans (
  code text primary key check (code in ('START', 'PLUS', 'PREMIUM')),
  display_name text not null,
  included_deliveries integer not null default 0 check (included_deliveries >= 0),
  max_free_delivery_distance_km numeric(7,2) not null default 0
    check (max_free_delivery_distance_km >= 0),
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.customer_subscriptions (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(user_id) on delete cascade,
  plan_code text not null references public.subscription_plans(code),
  status public.subscription_status not null default 'paused',
  is_trial boolean not null default false,
  trial_browse_only boolean not null default false,
  included_deliveries integer not null default 0 check (included_deliveries >= 0),
  deliveries_used integer not null default 0 check (deliveries_used >= 0),
  max_free_delivery_distance_km numeric(7,2) not null default 0
    check (max_free_delivery_distance_km >= 0),
  starts_at timestamptz not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (expires_at > starts_at),
  check (deliveries_used <= included_deliveries)
);

create unique index customer_one_active_subscription_idx
  on public.customer_subscriptions (customer_id)
  where status = 'active';
create index subscriptions_customer_status_idx
  on public.customer_subscriptions (customer_id, status);

alter table public.delivery_zones enable row level security;
alter table public.customer_addresses enable row level security;
alter table public.products enable row level security;
alter table public.subscription_plans enable row level security;
alter table public.customer_subscriptions enable row level security;

grant select on public.delivery_zones to authenticated;
grant select on public.customer_addresses to authenticated;
grant select on public.products to authenticated;
grant select on public.subscription_plans to authenticated;
grant select on public.customer_subscriptions to authenticated;

create policy active_delivery_zones_read
on public.delivery_zones for select to authenticated
using (is_active);

create policy customer_addresses_read_own
on public.customer_addresses for select to authenticated
using (customer_id = (select auth.uid()));

create policy active_products_read
on public.products for select to authenticated
using (
  (
    is_available
    and exists (
      select 1 from public.partners p
      where p.id = products.partner_id and p.status = 'active'
    )
  )
  or (select app_private.is_partner_member(partner_id))
);

create policy active_subscription_plans_read
on public.subscription_plans for select to authenticated
using (is_active);

create policy customer_subscriptions_read_own
on public.customer_subscriptions for select to authenticated
using (customer_id = (select auth.uid()));

create or replace function public.create_multi_partner_order(
  p_delivery_address_id uuid,
  p_payment_method public.payment_method,
  p_idempotency_key text,
  p_items jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_customer_id uuid := auth.uid();
  v_existing_order_id uuid;
  v_existing_request_payload jsonb;
  v_request_payload jsonb;
  v_order_id uuid;
  v_partner_order_id uuid;
  v_address public.customer_addresses%rowtype;
  v_zone public.delivery_zones%rowtype;
  v_subscription public.customer_subscriptions%rowtype;
  v_requested_count integer;
  v_valid_count integer;
  v_subtotal numeric(12,2);
  v_delivery_fee numeric(12,2);
  v_free_delivery boolean := false;
  v_partner record;
begin
  if v_customer_id is null then
    raise exception using errcode = 'P0001', message = 'authentication_required';
  end if;

  if not exists (
    select 1 from public.profiles profile
    where profile.id = v_customer_id and profile.role = 'customer'
  ) then
    raise exception using errcode = 'P0001', message = 'customer_account_required';
  end if;

  if p_idempotency_key is null or length(p_idempotency_key) < 16 or length(p_idempotency_key) > 128 then
    raise exception using errcode = 'P0001', message = 'invalid_order_items';
  end if;

  if p_items is null or pg_catalog.jsonb_typeof(p_items) <> 'array'
     or pg_catalog.jsonb_array_length(p_items) < 1
     or pg_catalog.jsonb_array_length(p_items) > 100 then
    raise exception using errcode = 'P0001', message = 'invalid_order_items';
  end if;

  if exists (
    select 1
    from pg_catalog.jsonb_to_recordset(p_items) as item(product_id uuid, quantity integer)
    where item.product_id is null
       or item.quantity is null
       or item.quantity < 1
       or item.quantity > 50
  ) then
    raise exception using errcode = 'P0001', message = 'invalid_order_items';
  end if;

  select pg_catalog.jsonb_build_object(
    'delivery_address_id', p_delivery_address_id,
    'payment_method', p_payment_method,
    'items', coalesce(
      pg_catalog.jsonb_agg(
        pg_catalog.jsonb_build_object(
          'product_id', normalized.product_id,
          'quantity', normalized.quantity
        ) order by normalized.product_id
      ),
      '[]'::jsonb
    )
  )
  into v_request_payload
  from (
    select item.product_id, sum(item.quantity)::integer as quantity
    from pg_catalog.jsonb_to_recordset(p_items) as item(product_id uuid, quantity integer)
    group by item.product_id
  ) normalized;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(v_customer_id::text || ':' || p_idempotency_key, 0)
  );

  select o.id, o.idempotency_payload
    into v_existing_order_id, v_existing_request_payload
  from public.orders o
  where o.customer_id = v_customer_id
    and o.idempotency_key = p_idempotency_key;

  if v_existing_order_id is not null then
    if v_existing_request_payload is distinct from v_request_payload then
      raise exception using errcode = 'P0001', message = 'idempotency_key_reused';
    end if;
    return v_existing_order_id;
  end if;

  select * into v_address
  from public.customer_addresses address
  where address.id = p_delivery_address_id
    and address.customer_id = v_customer_id
    and address.is_active = true
  for share;

  if not found then
    raise exception using errcode = 'P0001', message = 'delivery_address_unavailable';
  end if;

  if v_address.delivery_zone_id is null or v_address.distance_km is null then
    raise exception using errcode = 'P0001', message = 'delivery_area_unavailable';
  end if;

  select * into v_zone
  from public.delivery_zones zone
  where zone.id = v_address.delivery_zone_id
    and zone.is_active = true
    and v_address.distance_km <= zone.max_distance_km
  for share;

  if not found then
    raise exception using errcode = 'P0001', message = 'delivery_area_unavailable';
  end if;

  select * into v_subscription
  from public.customer_subscriptions subscription
  where subscription.customer_id = v_customer_id
    and subscription.status = 'active'
    and subscription.starts_at <= pg_catalog.now()
    and subscription.expires_at > pg_catalog.now()
  order by subscription.expires_at desc
  limit 1
  for update;

  if not found or v_subscription.is_trial or v_subscription.trial_browse_only then
    raise exception using errcode = 'P0001', message = 'subscription_required';
  end if;

  v_free_delivery :=
    v_subscription.deliveries_used < v_subscription.included_deliveries
    and v_address.distance_km <= v_subscription.max_free_delivery_distance_km;

  v_delivery_fee := case when v_free_delivery then 0 else v_zone.delivery_fee end;

  -- Lock catalog and partner rows so price, availability and commission cannot change mid-order.
  perform 1
  from public.products product
  join public.partners partner on partner.id = product.partner_id
  join (
    select item.product_id
    from pg_catalog.jsonb_to_recordset(p_items) as item(product_id uuid, quantity integer)
    group by item.product_id
  ) requested on requested.product_id = product.id
  where product.is_available = true
    and partner.status = 'active'
  order by product.id
  for share of product, partner;

  select count(*) into v_requested_count
  from (
    select item.product_id
    from pg_catalog.jsonb_to_recordset(p_items) as item(product_id uuid, quantity integer)
    group by item.product_id
  ) requested;

  if exists (
    select 1
    from (
      select item.product_id, sum(item.quantity)::integer as quantity
      from pg_catalog.jsonb_to_recordset(p_items) as item(product_id uuid, quantity integer)
      group by item.product_id
    ) requested
    where requested.quantity > 50
  ) then
    raise exception using errcode = 'P0001', message = 'invalid_order_items';
  end if;

  select count(*) into v_valid_count
  from (
    select item.product_id
    from pg_catalog.jsonb_to_recordset(p_items) as item(product_id uuid, quantity integer)
    group by item.product_id
  ) requested
  join public.products product on product.id = requested.product_id
  join public.partners partner on partner.id = product.partner_id
  where product.is_available = true
    and partner.status = 'active';

  if v_requested_count = 0 or v_requested_count <> v_valid_count then
    raise exception using errcode = 'P0001', message = 'product_unavailable';
  end if;

  select pg_catalog.round(pg_catalog.sum(product.unit_price * requested.quantity), 2)
    into v_subtotal
  from (
    select item.product_id, sum(item.quantity)::integer as quantity
    from pg_catalog.jsonb_to_recordset(p_items) as item(product_id uuid, quantity integer)
    group by item.product_id
  ) requested
  join public.products product on product.id = requested.product_id
  join public.partners partner on partner.id = product.partner_id
  where product.is_available = true
    and partner.status = 'active';

  insert into public.orders (
    customer_id,
    status,
    delivery_address,
    payment_method,
    payment_status,
    subtotal,
    delivery_fee,
    total,
    idempotency_key,
    idempotency_payload
  )
  values (
    v_customer_id,
    'new',
    pg_catalog.jsonb_build_object(
      'label', v_address.label,
      'address_line', v_address.address_line,
      'settlement', v_address.settlement,
      'city', v_address.city,
      'postal_code', v_address.postal_code,
      'delivery_zone', v_zone.name,
      'distance_km', v_address.distance_km
    ),
    p_payment_method,
    'pending',
    v_subtotal,
    v_delivery_fee,
    v_subtotal + v_delivery_fee,
    p_idempotency_key,
    v_request_payload
  )
  returning id into v_order_id;

  for v_partner in
    select
      product.partner_id,
      pg_catalog.round(pg_catalog.sum(product.unit_price * requested.quantity), 2) as product_subtotal,
      partner.commission_rate
    from (
      select item.product_id, sum(item.quantity)::integer as quantity
      from pg_catalog.jsonb_to_recordset(p_items) as item(product_id uuid, quantity integer)
      group by item.product_id
    ) requested
    join public.products product on product.id = requested.product_id
    join public.partners partner on partner.id = product.partner_id
    where product.is_available = true
      and partner.status = 'active'
    group by product.partner_id, partner.commission_rate
  loop
    insert into public.partner_orders (
      order_id,
      partner_id,
      status,
      product_subtotal,
      commission_rate,
      commission_amount
    )
    values (
      v_order_id,
      v_partner.partner_id,
      'new',
      v_partner.product_subtotal,
      v_partner.commission_rate,
      pg_catalog.round(v_partner.product_subtotal * v_partner.commission_rate, 2)
    )
    returning id into v_partner_order_id;

    insert into public.order_items (
      partner_order_id,
      product_id,
      product_name_snapshot,
      unit_price,
      quantity,
      line_total
    )
    select
      v_partner_order_id,
      product.id,
      product.name,
      product.unit_price,
      requested.quantity,
      pg_catalog.round(product.unit_price * requested.quantity, 2)
    from (
      select item.product_id, sum(item.quantity)::integer as quantity
      from pg_catalog.jsonb_to_recordset(p_items) as item(product_id uuid, quantity integer)
      group by item.product_id
    ) requested
    join public.products product on product.id = requested.product_id
    where product.partner_id = v_partner.partner_id;

    insert into public.financial_ledger_entries (
      order_id, partner_order_id, partner_id, entry_type, amount, idempotency_key, metadata
    )
    values
      (
        v_order_id, v_partner_order_id, v_partner.partner_id,
        'gross_product_value', v_partner.product_subtotal,
        v_order_id::text || ':' || v_partner_order_id::text || ':gross',
        pg_catalog.jsonb_build_object('direction', 'customer_purchase')
      ),
      (
        v_order_id, v_partner_order_id, v_partner.partner_id,
        'partner_commission',
        pg_catalog.round(v_partner.product_subtotal * v_partner.commission_rate, 2),
        v_order_id::text || ':' || v_partner_order_id::text || ':commission',
        pg_catalog.jsonb_build_object('direction', 'partner_owes_hop', 'rate', v_partner.commission_rate)
      ),
      (
        v_order_id, v_partner_order_id, v_partner.partner_id,
        'partner_payable', v_partner.product_subtotal,
        v_order_id::text || ':' || v_partner_order_id::text || ':partner-payable',
        pg_catalog.jsonb_build_object('direction', 'hop_owes_partner')
      ),
      (
        v_order_id, v_partner_order_id, v_partner.partner_id,
        'hop_receivable',
        pg_catalog.round(v_partner.product_subtotal * v_partner.commission_rate, 2),
        v_order_id::text || ':' || v_partner_order_id::text || ':hop-receivable',
        pg_catalog.jsonb_build_object('direction', 'partner_owes_hop')
      );
  end loop;

  insert into public.order_events (order_id, actor_user_id, event_type, to_status)
  values (v_order_id, v_customer_id, 'order_created', 'new');

  if v_free_delivery then
    update public.customer_subscriptions
    set deliveries_used = deliveries_used + 1,
        updated_at = pg_catalog.now()
    where id = v_subscription.id;
  end if;

  return v_order_id;
end;
$$;

revoke all on function public.create_multi_partner_order(
  uuid, public.payment_method, text, jsonb
) from public, anon, authenticated;

grant execute on function public.create_multi_partner_order(
  uuid, public.payment_method, text, jsonb
) to authenticated;

commit;
