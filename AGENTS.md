# HOP Donesi — Agent Operating Instructions

## Mandatory technical context

Before starting work, read [docs/architecture/TECHNICAL_CONTEXT.md](docs/architecture/TECHNICAL_CONTEXT.md). It is the central engineering reference for the approved hybrid architecture, technology responsibilities, security boundaries, data/API conventions, environments, deployment, quality gates, and Context7 usage.

Use the Technical Context together with this file:

- This file defines binding agent rules and approved product constraints.
- The Technical Context explains the system architecture and implementation standards.
- More specific approved specifications and decision-log entries take precedence for their respective product decisions.

If repository code, manifests, migrations, tests, or deployment configuration differ from documentation, inspect the implementation and report the discrepancy; do not silently assume either is current.

## Product scope

HOP Donesi is a delivery-only marketplace connecting customers, restaurants, stores, and drivers. Initial operations target Travnik and nearby settlements in Biljanska Dolina. The platform has five interfaces: HOP KUPAC, HOP PARTNER, HOP DRIVER, HOP ADMIN, and HOP WEB.

The initial operation has one driver who is also the owner/operator. Do not assume fleet capacity, instant fulfilment, or guaranteed 24/7 delivery. Partner opening hours must be visible to customers.

## Approved architecture

- pnpm monorepo with five Next.js apps, one central Fastify API, and a background worker.
- Hybrid backend: the central API owns business rules; Supabase provides PostgreSQL, Auth, Realtime, and Storage.
- Modular monolith first. Do not split into microservices without measured operational need.
- PostgreSQL Row Level Security is mandatory for user-accessible data.
- The API authorizes every sensitive operation. Never trust client-supplied roles, prices, commission rates, order totals, partner ownership, driver assignment, or status transitions.
- Domain logic belongs in packages/domain; request and response validation belongs in packages/contracts.
- Supabase client setup belongs in packages/database. Service-role credentials are server-only and must never enter browser bundles.
- All interfaces share packages/ui and packages/design-tokens.

## Approved business rules

- Delivery only; no customer pickup flow.
- Registration is required before ordering. Customer delivery address is collected during registration.
- A customer basket may contain products from multiple partners. Create one parent order and separate partner sub-orders.
- Subscription tiers are START, PLUS, and PREMIUM. The three-day trial is browsing-only, without ordering or delivery.
- Delivery entitlements depend on plan, distance, and remaining allowance. Additional deliveries are charged separately.
- Launch payment methods selected: cash on delivery and AirCash. Do not claim AirCash is integrated until merchant onboarding, callback verification, refunds, and reconciliation are implemented and tested.
- Customer does not pay partner commission. The partner owes the agreed commission to HOP.
- Track gross product value, commission, HOP receivable, partner payable, receipts, refunds, corrections, and settlements separately.
- Customer cancellation is allowed only before a driver accepts the order. After driver acceptance, customer self-service cancellation is not free.
- Initial order lifecycle: new, waiting for preparation, ready for pickup, in delivery, completed, cancelled.
- One shared partner app serves restaurants and stores.
- Driver interface is mobile-first and must support efficient route planning.

## Engineering rules

1. Windows 10 is supported. Docker Desktop is not a prerequisite. Cloud Supabase is the default development path; local Supabase emulation is optional.
2. Never commit secrets. Keep variable names only in .env.example.
3. Use strict TypeScript. Avoid any and document unavoidable boundary casts.
4. Validate all external inputs using packages/contracts.
5. Use explicit domain services and database transactions for order and finance workflows.
6. Use idempotency for order submission, payment callbacks, and settlements.
7. Never use floating-point arithmetic as the source of truth for money. Use PostgreSQL numeric or integer minor units and decimal-safe application handling.
8. Financial records are immutable evidence. Corrections use compensating entries.
9. Audit sensitive administrative and financial actions with actor, timestamp, reason, and correlation ID.
10. Do not bypass RLS to simplify a feature. Privileged clients are restricted to trusted server-side workflows.
11. Do not call a feature complete unless implementation, tests, and operational configuration exist.

## Repository workflow

- Work on feature branches. Never force-push or rewrite main.
- Open a Pull Request for review. Merge to main only after explicit user approval.
- Inspect existing implementation and tests before editing; preserve sound working behaviour where feasible.
- Run typecheck, build, and relevant tests before reporting completion. State which checks actually ran.
- Update documentation and decision records when business rules or architecture change.

## Local development

- Node.js 22.16.0 and pnpm 12.0.0 are the repository baseline.
- Do not run Supabase local services as the default workflow. Link to a hosted development project and apply reviewed migrations.
- Never use production Supabase credentials for local development.
