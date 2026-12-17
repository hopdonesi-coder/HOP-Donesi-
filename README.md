# HOP Donesi

**HOP Donesi** is a delivery-only digital platform connecting customers, restaurants, shops and drivers. **HOP CLUB** is the product brand and shared design system.

This repository is the single source of truth for product code, technical architecture, engineering standards and implementation documentation.

## Product applications

| Application | Local URL | Purpose |
|---|---:|---|
| HOP KUPAC | http://localhost:3000 | Customer discovery, basket, checkout and order tracking |
| HOP PARTNER | http://localhost:3001 | One shared restaurant and retail partner workspace |
| HOP DRIVER | http://localhost:3002 | Mobile-first driver operations and delivery workflow |
| HOP ADMIN | http://localhost:3003 | Central operations, administration and finance |
| HOP WEB | http://localhost:3004 | Public website and product information |

All five interfaces use one shared backend and common business rules. They are separate user experiences, not separate platforms.

## Technology foundation

- Next.js 16.5.3 with App Router.
- React 19.3.1 and TypeScript.
- pnpm workspaces for the monorepo.
- Shared HOP CLUB design tokens and UI package.
- CSS-based responsive UI; design tokens are the source of truth for brand colors.
- Node.js 22.16.0 is pinned for local development.

Next.js 16 is the Active LTS major at the time of this scaffold. Review ADR-0004 before upgrading framework major versions.

## Start on Windows 10

Install Node.js 22.16.0 or a compatible newer Node 22 release.

Install pnpm 12:

~~~powershell
npm install --global pnpm@12
~~~

From the repository root:

~~~powershell
pnpm install
pnpm dev
~~~

Open http://localhost:3000 to use the HOP KUPAC prototype.

Run a specific app:

~~~powershell
pnpm dev:customer
pnpm dev:partner
pnpm dev:driver
pnpm dev:admin
pnpm dev:web
~~~

Run all five frontends and the HOP API in parallel:

~~~powershell
pnpm dev:all
~~~

Validate workspace packages:

~~~powershell
pnpm typecheck
pnpm build
~~~

The first install creates pnpm-lock.yaml; commit that generated lockfile before enabling frozen-lockfile CI. Docker Desktop is not required for this workspace.

## Current prototype status

**HOP KUPAC:** interactive frontend prototype with search, category filtering, partner examples, demo product cards, an in-memory basket and an address-entry dialog. Demo products, partner names and prices are illustrative only. Checkout does not create a real order.

**HOP PARTNER / HOP DRIVER / HOP ADMIN / HOP WEB:** Next.js App Router foundations are initialized with role-specific placeholder screens and shared HOP CLUB styling.

**Backend baseline:** the API application scaffold and hosted Supabase migration foundation are present. Production business modules, authentication flows, order persistence, payment processing, delivery dispatch and financial ledger are not yet implemented or connected. No real customer information or payment is processed by the prototype.

## Current product baseline

- Initial operating area: Travnik and surrounding settlements in Biljanska Dolina. Exact coverage polygons and distance rules must be configurable.
- Delivery only; personal pickup is out of scope.
- Registration and a delivery address are required before ordering.
- One HOP PARTNER app serves restaurants and shops.
- One customer basket may contain products from multiple partners. Checkout creates one parent order and partner-specific suborders.
- Initial operations start with one driver; routing must not assume a large fleet.
- Selected order payment methods: cash on delivery and AirCash.
- Customer plans: START, PLUS and PREMIUM. Exact prices, allowances, distance bands and entitlements must be configuration-backed and approved.
- The three-day trial is browse-only; ordering and delivery are unavailable during the trial.
- Partner settlements require an auditable ledger of gross product value, commission, payable balances, collections, transfers, refunds and corrections.
- Customer cancellation is allowed only before driver acceptance, subject to final legal terms and operational policy.

Read the [Product Overview](docs/product/PRODUCT_OVERVIEW.md), [Core Business Rules](docs/product/CORE_BUSINESS_RULES.md), [Order Lifecycle](docs/product/ORDER_LIFECYCLE.md) and [Architecture Overview](docs/architecture/ARCHITECTURE_OVERVIEW.md).

## Repository map

- apps/: five Next.js interfaces, the central API application and the future background-job adapter.
- packages/: reusable UI, design tokens, contracts, API client, domain, database and integrations.
- brand/: HOP CLUB guidelines and assets.
- infra/: local development, cloud deployment and operations.
- supabase/: versioned PostgreSQL migrations, local configuration and synthetic seed data.
- docs/: product, architecture, decisions and operating procedures.
- tests/: cross-application integration and end-to-end test plans.
- .github/: contribution templates and repository governance.

## Working principles

1. Keep business rules in the backend domain layer, not duplicated across screens.
2. Enforce customer, partner, driver and administrator permissions server-side.
3. Use typed API contracts; never couple frontends to database internals.
4. Use exact money representations, never binary floating-point arithmetic.
5. Keep financial history auditable; corrections create new ledger entries.
6. Keep secrets out of Git; commit only safe examples.
7. Test order transitions, payment reconciliation, subscription entitlements and settlements.
8. Update documentation and ADRs when decisions change.

## Decisions

- [ADR-0001: Monorepo](docs/decisions/ADR-0001-MONOREPO.md)
- [ADR-0002: Modular Monolith](docs/decisions/ADR-0002-MODULAR-MONOLITH.md)
- [ADR-0003: Backend / Full Technology Baseline](docs/decisions/ADR-0003-TECH-STACK-PENDING.md)
- [ADR-0004: Next.js Frontend Platform](docs/decisions/ADR-0004-NEXTJS-FRONTEND.md)


## Approved platform baseline (2026-12-18)

- **Source control and CI:** GitHub.
- **Workspace:** VS Code, pnpm workspaces and Node.js 22.16.0.
- **Frontend:** the five existing Next.js App Router applications.
- **Central backend:** apps/api, a Next.js App Router API application that hosts the modular monolith's HTTP boundary.
- **Database and identity platform:** Supabase managed PostgreSQL and Supabase Auth. Schema changes are versioned under supabase/migrations.
- **Deployment:** six independently configured Vercel projects (five interfaces plus HOP API), each rooted at its own apps/* directory.
- **Background jobs:** use durable Supabase Queues for asynchronous work; do not deploy an always-running Node process as a Vercel Function.
- **Codebase graph:** local Graphify CLI/MCP is the default for private local analysis. Graphify Cloud is optional and requires repository indexing.

This foundation does not mean that hosted Supabase or Vercel projects have been provisioned. Add credentials only to local secret files or provider environment-variable settings.

### Hosted backend setup (no Docker)

Create a dedicated Supabase Development project, then run:

~~~powershell
pnpm install
pnpm db:login
pnpm db:link
pnpm exec supabase link <DEVELOPMENT_PROJECT_REF>
pnpm exec supabase migration list
pnpm exec supabase db push --remote --dry-run
pnpm db:push
pnpm db:types
pnpm dev:api
pnpm graph:extract
~~~

Confirm the linked project is Development before every `db:push`. See [VS Code workspace setup](docs/operations/VS_CODE_WORKSPACE.md) for details.

See [VS Code workspace setup](docs/operations/VS_CODE_WORKSPACE.md), [Vercel deployment](docs/operations/VERCEL_DEPLOYMENT.md) and [platform stack](docs/architecture/PLATFORM_STACK.md).
