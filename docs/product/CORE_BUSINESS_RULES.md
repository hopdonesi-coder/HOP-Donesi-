# Core Business Rules

This document captures the current product baseline. Items marked TBD require a decision before production behaviour is finalized.

## Identity and access

- Registration is required before a customer can place an order.
- The customer supplies a delivery address during registration.
- A three-day trial permits browsing only; it does not permit checkout or delivery.
- Customer, partner, driver and administrator roles are distinct. Knowing an object identifier never grants access.

## Partners and catalogues

- Restaurants and shops use one HOP PARTNER application.
- Partner opening hours and item availability must be respected by discovery and checkout.
- The platform displays partner business hours to customers.
- Each partner owns and manages only its own profile, catalogue, availability and suborders.

## Basket and ordering

- One customer basket may contain products from multiple partners.
- Checkout creates one parent order and one partner-specific suborder per participating partner.
- The parent order is the customer-facing coordination record; suborders are operational records for preparation and handoff.
- Product price, quantity, discounts and applicable fees must be snapshotted at checkout.
- Personal pickup is out of scope. Fulfilment is delivery-only.

## Delivery and cancellation

- Initial operations start with one driver.
- HOP ADMIN and HOP DRIVER have operational order-queue visibility, constrained by authorization and assignment rules.
- Driver workflow must support efficient multi-stop route planning as operations grow.
- Customer cancellation is allowed only before the driver accepts the order. After driver acceptance, liability follows the agreed cancellation policy.
- Store driver acceptance as an immutable event or timestamp, not only a display label.
- Failed delivery, partner cancellation, customer unavailable, refund and dispute procedures remain TBD.

## Order payments

- Selected order payment methods: cash on delivery and AirCash.
- Record payment attempts, confirmations, failures, refunds and cash collection as separate events.
- Verify provider payment state server-side; a browser redirect is not proof of payment.
- Subscription billing method remains TBD and must be treated separately.

## Subscriptions

- Customer plans are START, PLUS and PREMIUM.
- Plan entitlements, delivery allowances, distance bands, price, renewal, pause/cancel rules and overage pricing are configuration-backed and remain TBD until approved.
- Exhausting a free-delivery allowance does not make subsequent deliveries free.

## Partner commission and settlement

- Customer checkout must not add a partner commission as a customer fee.
- Partner commission is a separate amount due under the partner agreement.
- Support periodic settlement cycles according to each partner agreement.
- Maintain a ledger of gross product value, partner commission, amount payable to partner, amount payable to HOP, customer collections, transfers, refunds, corrections, fees and balances.
- Never use a mutable net-sales field as the sole financial record.
- A 10% commission example is illustrative unless an approved partner agreement establishes that rate.

## Configuration, not constants

Service areas, distance bands, delivery fees, plan entitlements, partner commission terms, opening-hour exceptions and operational cut-offs must be configurable and versioned.
