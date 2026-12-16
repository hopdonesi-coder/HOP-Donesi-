# Backend Module Boundaries

The API starts as a modular monolith. Each module owns its use cases and rules; modules interact through explicit application interfaces and domain events rather than reaching into one another's tables or private services.

## Proposed modules

| Module | Responsibility |
|---|---|
| Identity & Access | accounts, authentication, roles, sessions and permissions |
| Customer | profiles, saved addresses and preferences |
| Partner | profiles, locations, business hours, onboarding and capabilities |
| Catalogue | categories, products, variants, availability and price snapshots |
| Basket & Checkout | basket validation, partner grouping and atomic checkout |
| Orders | parent orders, partner suborders, transitions and order history |
| Subscriptions | START/PLUS/PREMIUM plans, trials, entitlements and allowances |
| Payments | cash collection records, AirCash intents/callbacks, refunds and reconciliation |
| Delivery & Dispatch | driver profiles, assignment, pickup/drop-off events and delivery records |
| Routing | service zones, distance calculation, route suggestions and optimization adapters |
| Finance & Settlements | partner commission, ledger, statements, settlement batches and balances |
| Notifications | email/SMS/push/in-app notification orchestration |
| Administration | privileged operational actions and configuration |
| Audit | append-only history for sensitive actions |

## Rules

- A module may own multiple entities, but ownership must be explicit.
- Do not let two modules write the same order or financial state.
- Cross-module workflows use application services and clear transaction boundaries.
- Events are facts that happened; commands request an action.
- External providers are called only through integration adapters.
- Avoid distributed transactions while the backend is a single deployable application.

## Critical workflows to test

1. Multi-partner checkout creates one parent and correct suborders atomically.
2. Catalogue changes do not mutate historical order snapshots.
3. Customer cancellation is rejected after driver acceptance.
4. AirCash callbacks cannot post duplicate successful payments.
5. Cash-on-delivery collection is reconciled against cash received.
6. Commission and settlement postings balance and remain auditable.
7. Subscription allowances cannot be consumed twice during concurrent checkout.
