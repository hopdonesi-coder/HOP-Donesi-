# HOP Donesi

**HOP Donesi** is a delivery-only digital platform connecting customers, restaurants, shops and drivers. **HOP CLUB** is the product brand and shared design system.

This repository is the single source of truth for product code, technical architecture, engineering standards and implementation documentation.

## Product surfaces

| Application | Purpose |
|---|---|
| HOP KUPAC | Customer discovery, basket, checkout, subscriptions and order tracking |
| HOP PARTNER | One shared application for restaurant and retail partners |
| HOP DRIVER | Driver operations, order handling and delivery routing |
| HOP ADMIN | Central operations, users, partners, orders and financial control |
| HOP WEB | Public website, product information and web entry points |

All five interfaces use one shared backend and common business rules. They are separate user experiences, not separate platforms.

## Architecture

- One monorepo.
- Start with a modular monolith backend; do not split into microservices prematurely.
- API and background worker may deploy independently while sharing domain modules.
- Shared foundations: contracts, domain rules, UI primitives, HOP CLUB tokens, database and integration adapters.
- One relational system of record; evaluate geospatial support for delivery zones and routing.
- Isolate payment, messaging, maps and other vendors behind adapters.

The programming language, frameworks, package manager, database hosting and detailed cloud services are not silently assumed by this scaffold. Approve them through Architecture Decision Records before implementation.

## Current product baseline

- Initial operating area: Travnik and surrounding settlements in Biljanska Dolina. Exact coverage polygons and distance rules must be configurable.
- Delivery only; personal pickup is out of scope.
- Registration and a delivery address are required before ordering.
- One HOP PARTNER app serves restaurants and shops.
- One customer basket may contain products from multiple partners. Checkout creates one parent order and partner-specific suborders.
- HOP ADMIN and HOP DRIVER have operational order-queue visibility subject to permissions.
- Initial operations start with one driver; routing must not assume a large fleet.
- Selected order payment methods: cash on delivery and AirCash.
- Customer plans: START, PLUS and PREMIUM. Exact prices, allowances, distance bands and entitlements must be configuration-backed and approved before release.
- The three-day trial is browse-only; ordering and delivery are unavailable during the trial.
- Partner settlements require an auditable ledger of gross product value, commission, payable balances, collections, transfers, refunds and corrections.
- Customer cancellation is allowed only before driver acceptance, subject to final legal terms and operational policy.

Read the [Product Overview](docs/product/PRODUCT_OVERVIEW.md), [Core Business Rules](docs/product/CORE_BUSINESS_RULES.md) and [Order Lifecycle](docs/product/ORDER_LIFECYCLE.md).

## Repository map

- apps/: five interfaces, API and background worker.
- packages/: reusable domain, contracts, UI, database and integrations.
- brand/: HOP CLUB guidelines, design system and assets.
- infra/: local development, cloud deployment and operations.
- docs/: product, architecture, decisions and operating procedures.
- tests/: cross-application integration and end-to-end test plans.
- .github/: contribution templates and repository governance.

See [Repository Structure](docs/architecture/REPOSITORY_STRUCTURE.md).

## Working principles

1. Keep business rules in the domain layer, not duplicated across screens.
2. Enforce customer, partner, driver and administrator permissions server-side.
3. Use typed API contracts; never couple frontends to database internals.
4. Use exact money representations, never binary floating-point arithmetic.
5. Keep financial history auditable; corrections create new ledger entries.
6. Keep secrets out of Git; commit only safe examples.
7. Test order transitions, payment reconciliation, subscription entitlements and settlements.
8. Update documentation and ADRs when decisions change.

## Getting started

This is the architecture and repository foundation, not yet a running application. Read the architecture overview, product rules and proposed technology ADR before scaffolding code. Follow CONTRIBUTING.md before making changes.

## Project status

**Foundation / architecture setup.** The repository defines the target organization and product constraints; executable application code and stack-specific tooling are not yet implemented.
