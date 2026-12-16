# Order Lifecycle

## Aggregate model

A multi-partner checkout creates:
- one parent order owned by the customer and used for overall coordination;
- one partner suborder for each partner represented in the basket;
- payment records/attempts for the selected payment flow;
- a delivery record coordinated by HOP DRIVER and HOP ADMIN.

Partner preparation is tracked at suborder level. The parent order summarizes progress for the customer.

## Core displayed statuses

The currently defined statuses are:

1. NEW
2. WAITING_FOR_PREPARATION
3. READY_FOR_PICKUP
4. IN_DELIVERY
5. COMPLETED
6. CANCELLED

Persist stable machine values in the backend and localize display labels in each interface.

## Important events

Persist timestamps and actor references for order placed, partner suborder received/accepted/rejected, preparation started, ready, driver assigned/accepted, collection confirmed, delivery started/completed, cancellation requested/accepted/rejected, payment initiated/confirmed/failed/refunded/reconciled.

Driver acceptance is especially important because it closes the customer's normal cancellation window.

## Transition guardrails

- NEW is created only after server-side checkout validation.
- WAITING_FOR_PREPARATION starts when partner preparation is requested/confirmed according to the final partner workflow.
- A suborder becomes READY_FOR_PICKUP only when the partner confirms readiness.
- IN_DELIVERY begins when delivery is underway; keep collection and driver events separately.
- COMPLETED requires delivery confirmation under the final proof-of-delivery policy.
- CANCELLED requires an authorized transition that checks the cancellation policy and actor.

Partner rejection, partial-order cancellation and split-delivery cases require explicit product decisions.

## Multi-partner coordination

A parent order may contain suborders with different preparation times and states. The customer view should show partner-level progress and an overall summary. The delivery planner coordinates collection and drop-off sequence without erasing partner-specific state.

## Financial integrity

Persist an immutable price snapshot and ledger entries. Refunds and corrections create new financial events linked to original orders/payments; they must not rewrite historical order values.
