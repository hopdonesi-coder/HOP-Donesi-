# Product Rules

## Marketplace

- HOP Donesi connects customers, restaurants, stores, and drivers.
- Service is delivery-only. There is no customer pickup flow.
- Initial area is Travnik and nearby settlements in Biljanska Dolina. Coverage and distance must be configurable, not hard-coded.
- One shared HOP PARTNER app serves restaurants and stores.
- Partner opening hours and availability are shown to customers.

## Accounts and subscriptions

- Registration is required before order submission.
- Customer delivery address is collected during registration.
- Subscription plans are START, PLUS, and PREMIUM.
- The three-day trial is browsing-only; ordering and delivery are disabled.
- Delivery entitlements depend on plan, distance, and remaining allowance and are checked by the API at order time.
- Extra deliveries are charged separately after the included allowance is exhausted.

## Orders

- A customer basket may include products from multiple partners.
- The API creates one parent order and one partner sub-order per partner.
- Product prices, partner association, commission and delivery fee are derived from trusted database records, never browser payloads.
- Partner preparation status is tracked independently; parent order aggregates progress.
- Initial lifecycle: new, waiting for preparation, ready for pickup, in delivery, completed, cancelled.
- Customer cancellation is allowed only before driver acceptance.
- Order submission uses a customer-scoped idempotency key and a single database transaction.

## Payments and partner finance

- Launch payment methods selected: cash on delivery and AirCash.
- AirCash must not be presented as integrated until merchant onboarding, credentials, callback verification, refund handling, and reconciliation are completed.
- Customer does not pay partner commission. Partner owes the agreed commission to HOP.
- Track gross product value, partner commission, HOP receivable, partner payable, payment receipt, refund, correction, and settlement separately.
- Support periodic partner settlement under each partner agreement.

## Operations

- Initial operation has one driver who is also owner/operator. Capacity and delivery promises must reflect actual availability.
- Driver interface is mobile-first and should support efficient route sequencing.
- Service availability and partner opening hours are separate concepts.
