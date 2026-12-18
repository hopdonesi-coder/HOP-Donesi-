# Atomic Multi-Partner Order Creation

## API contract

Authenticated customer calls POST /v1/orders with:

- deliveryAddressId
- paymentMethod (cash_on_delivery or aircash)
- idempotencyKey
- items containing productId and quantity only

The API deliberately does not accept partner IDs, product names, product prices, commission rates, delivery fees, discounts, or order totals from the browser. Product/partner association, prices, commission rates, zone fees and subscription entitlements are resolved from trusted database records.

## Transaction boundary

The create_multi_partner_order PostgreSQL function is a security-definer transaction entry point. It:

1. Requires an authenticated Supabase user and validates the request shape.
2. Serializes duplicate idempotency keys for that customer and returns the original order on retry.
3. Verifies that the delivery address belongs to the caller and the zone is active and covers the configured distance.
4. Requires a valid active paid subscription. The browsing-only trial is not order eligible.
5. Checks all products are available and their partners are active.
6. Calculates prices and partner commissions using database values.
7. Creates one parent order and one partner order per partner, including immutable item snapshots.
8. Writes separate ledger entries for gross product value, partner commission, partner payable, and HOP receivable.
9. Records the initial order event and consumes a free-delivery allowance only when applicable.

All writes roll back together if any step fails. AirCash remains a selected payment method but must not be enabled for production until provider credentials, callback verification, refunds, and reconciliation are completed.

## Data configuration prerequisites

Before a customer can place an order, an operator workflow must configure:

- active delivery zones and their fees / maximum delivery distances;
- the customer's address, assigned zone and verified distance;
- active partners and available products with BAM prices;
- START / PLUS / PREMIUM subscription plan entitlements;
- a current active customer subscription.

Amounts for subscription plan pricing and commission agreements are not invented in this schema. Commission rate is stored per partner and snapshotted per partner order.

## Ledger semantics

Amounts are stored as positive BAM values. The entry type and metadata direction determine the counterparty balance:

- gross_product_value: customer product value for the partner order;
- partner_commission: amount the partner owes HOP;
- partner_payable: gross product value HOP owes the partner;
- hop_receivable: commission HOP is owed by the partner.

Cash collection, AirCash settlement, refunds, corrections and periodic partner payouts are separate subsequent events.
