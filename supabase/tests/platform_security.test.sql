begin;

create extension if not exists pgtap with schema extensions;

select plan(18);

insert into auth.users (id, email)
values
  ('11111111-1111-4111-8111-111111111111', 'customer-one@hop.test'),
  ('22222222-2222-4222-8222-222222222222', 'customer-two@hop.test'),
  ('33333333-3333-4333-8333-333333333333', 'partner-user@hop.test');

update public.profiles
set role = 'partner_user'
where id = '33333333-3333-4333-8333-333333333333';

insert into public.partners (
  id, name, slug, kind, status, commission_rate
)
values (
  '44444444-4444-4444-8444-444444444444',
  'HOP Test Partner',
  'hop-test-partner',
  'restaurant',
  'active',
  0.10
);

insert into public.partner_memberships (
  partner_id, user_id, member_role
)
values (
  '44444444-4444-4444-8444-444444444444',
  '33333333-3333-4333-8333-333333333333',
  'owner'
);

insert into public.orders (
  id,
  customer_id,
  status,
  delivery_address,
  payment_method,
  subtotal,
  delivery_fee,
  total,
  idempotency_key,
  idempotency_payload
)
values (
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  '11111111-1111-4111-8111-111111111111',
  'new',
  '{"address_line":"Test street 1","city":"Travnik"}'::jsonb,
  'cash_on_delivery',
  20.00,
  3.00,
  23.00,
  'security-rls-test-order-0001',
  '{}'::jsonb
);

insert into public.partner_orders (
  id, order_id, partner_id, status, product_subtotal, commission_rate, commission_amount
)
values (
  'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  '44444444-4444-4444-8444-444444444444',
  'new',
  20.00,
  0.10,
  2.00
);

insert into public.order_items (
  partner_order_id,
  product_id,
  product_name_snapshot,
  unit_price,
  quantity,
  line_total
)
values (
  'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
  'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
  'Test product',
  20.00,
  1,
  20.00
);

insert into public.order_events (
  order_id, partner_order_id, actor_user_id, event_type, to_status
)
values (
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
  '11111111-1111-4111-8111-111111111111',
  'order_created',
  'new'
);

insert into public.financial_ledger_entries (
  order_id,
  partner_order_id,
  partner_id,
  entry_type,
  amount,
  idempotency_key
)
values (
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
  '44444444-4444-4444-8444-444444444444',
  'partner_commission',
  2.00,
  'security-rls-test-ledger-0001'
);

insert into public.audit_events (
  actor_user_id, action, resource_type, resource_id
)
values (
  '11111111-1111-4111-8111-111111111111',
  'security_test',
  'order',
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'
);

insert into public.delivery_zones (
  id, name, max_distance_km, delivery_fee, is_active
)
values (
  'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
  'HOP Test Zone',
  20.00,
  3.00,
  true
);

insert into public.customer_addresses (
  id,
  customer_id,
  address_line,
  settlement,
  city,
  delivery_zone_id,
  distance_km,
  is_active
)
values (
  'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',
  '11111111-1111-4111-8111-111111111111',
  'Test street 1',
  'Test settlement',
  'Travnik',
  'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
  5.00,
  true
);

insert into public.subscription_plans (
  code, display_name, included_deliveries, max_free_delivery_distance_km, is_active
)
values ('START', 'Start test plan', 0, 0, true);

insert into public.customer_subscriptions (
  customer_id,
  plan_code,
  status,
  is_trial,
  trial_browse_only,
  included_deliveries,
  deliveries_used,
  max_free_delivery_distance_km,
  starts_at,
  expires_at
)
values (
  '11111111-1111-4111-8111-111111111111',
  'START',
  'active',
  true,
  true,
  0,
  0,
  0,
  now() - interval '1 hour',
  now() + interval '1 day'
);

insert into public.products (
  id, partner_id, name, unit_price, is_available
)
values (
  'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
  '44444444-4444-4444-8444-444444444444',
  'Test product',
  20.00,
  true
);

-- Customer one: own data is visible; financial and audit internals are not.
set local role authenticated;
set local request.jwt.claim.sub = '11111111-1111-4111-8111-111111111111';

select results_eq(
  $$select id::text from public.profiles
    where id in (
      '11111111-1111-4111-8111-111111111111',
      '22222222-2222-4222-8222-222222222222'
    )
    order by id$$,
  array['11111111-1111-4111-8111-111111111111']::text[],
  'customer can read only their own profile'
);

select results_eq(
  $$select id::text from public.orders
    where id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'$$,
  array['aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa']::text[],
  'customer can read their parent order'
);

select results_eq(
  $$select id::text from public.partner_orders
    where id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'$$,
  array['bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb']::text[],
  'customer can read the partner sub-order'
);

select results_eq(
  $$select product_name_snapshot from public.order_items
    where partner_order_id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'$$,
  array['Test product']::text[],
  'customer can read their order items'
);

select results_eq(
  $$select event_type from public.order_events
    where order_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'$$,
  array['order_created']::text[],
  'customer can read their order event'
);

select is_empty(
  $$select id from public.financial_ledger_entries
    where order_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'$$,
  'customer cannot read financial ledger entries'
);

select is_empty(
  $$select id from public.audit_events
    where resource_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'$$,
  'customer cannot read internal audit events'
);

-- Customer two must not see or alter customer one's order data.
set local request.jwt.claim.sub = '22222222-2222-4222-8222-222222222222';

select is_empty(
  $$select id from public.orders
    where id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'$$,
  'another customer cannot read the parent order'
);

select is_empty(
  $$select id from public.partner_orders
    where id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'$$,
  'another customer cannot read the partner sub-order'
);

select is_empty(
  $$select id from public.order_items
    where partner_order_id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'$$,
  'another customer cannot read order items'
);

select is_empty(
  $$select id from public.order_events
    where order_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'$$,
  'another customer cannot read order events'
);

select is_empty(
  $$update public.orders
    set status = 'cancelled'
    where id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'
    returning id$$,
  'another customer cannot update the order'
);

set local request.jwt.claim.sub = '11111111-1111-4111-8111-111111111111';

select results_eq(
  $$select status::text from public.orders
    where id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'$$,
  array['new']::text[],
  'the protected order remains unchanged after another customer update attempt'
);

-- A member of the partner can access only orders belonging to that partner.
set local request.jwt.claim.sub = '33333333-3333-4333-8333-333333333333';

select results_eq(
  $$select id::text from public.orders
    where id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'$$,
  array['aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa']::text[],
  'partner member can read the parent order'
);

select results_eq(
  $$select id::text from public.partner_orders
    where id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'$$,
  array['bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb']::text[],
  'partner member can read their sub-order'
);

select is_empty(
  $$select id from public.financial_ledger_entries
    where order_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'$$,
  'partner member cannot read financial ledger entries'
);

-- Public callers cannot invoke the trusted order-creation function.
set local role anon;

select throws_ok(
  $$select public.create_multi_partner_order(
    'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',
    'cash_on_delivery',
    'anonymous-security-test-0001',
    '[{"product_id":"dddddddd-dddd-4ddd-8ddd-dddddddddddd","quantity":1}]'::jsonb
  )$$,
  '42501',
  null,
  'anonymous user cannot invoke the order-creation function'
);

-- A browse-only trial cannot create an order, even with a valid product and address.
set local role authenticated;
set local request.jwt.claim.sub = '11111111-1111-4111-8111-111111111111';

select throws_ok(
  $$select public.create_multi_partner_order(
    'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',
    'cash_on_delivery',
    'trial-security-test-order-0001',
    '[{"product_id":"dddddddd-dddd-4ddd-8ddd-dddddddddddd","quantity":1}]'::jsonb
  )$$,
  'P0001',
  'subscription_required',
  'browse-only trial cannot create an order'
);

select * from finish();
rollback;
