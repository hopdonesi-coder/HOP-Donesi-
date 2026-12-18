# HOP Donesi — Technical Context

> **Status:** Active engineering reference  
> **Version:** 1.1  
> **Last updated:** 2026-12-18  
> **Repository:** `hopdonesi-coder/HOP-Donesi-`  
> **Target branch:** `rebuild/platform-v1`  
> **Authority:** This document consolidates approved architecture and engineering constraints. Product and business decisions in `AGENTS.md`, the project decision log, and approved specifications remain authoritative where more specific.

## 1. Purpose

This document is the shared technical baseline for human developers and AI-assisted engineering tools working on HOP Donesi. It records the approved system shape, technology responsibilities, security boundaries, development workflow, and implementation standards.

It is not evidence that every listed capability is already implemented. Implementation status must be established from source code, tests, migrations, and deployment configuration.

## 2. Product and system context

HOP Donesi is a delivery-only marketplace connecting customers, restaurants, stores, and delivery drivers. The initial operating area is Travnik and nearby settlements in Biljanska Dolina.

The platform consists of five user-facing interfaces backed by one shared platform:

1. **HOP KUPAC** — customer discovery, basket, checkout, subscriptions, and order tracking.
2. **HOP PARTNER** — shared interface for restaurant and store partners.
3. **HOP DRIVER** — driver task management, delivery workflow, and route planning.
4. **HOP ADMIN** — operational, partner, customer, order, and financial administration.
5. **HOP WEB** — public-facing website and acquisition content.

The initial operating model has one driver who is also the owner/operator. Do not assume fleet capacity, instant fulfilment, or guaranteed 24/7 delivery. Partner opening hours must be represented accurately to customers.

## 3. Approved architecture

### 3.1 Architectural style

Use a **hybrid backend with a modular-monolith-first approach**:

- Next.js applications provide the five interfaces.
- A central Fastify API owns trusted marketplace business operations.
- A background worker handles asynchronous and scheduled jobs.
- Supabase provides managed PostgreSQL, Auth, Realtime, and Storage infrastructure.
- Shared TypeScript packages centralize domain rules, contracts, data access, UI primitives, and design tokens.

Do not introduce microservices without demonstrated scaling, deployment, or team-boundary requirements. Keep business logic out of browser clients and avoid duplicating business rules across the five apps.

### 3.2 Responsibility boundaries

| Component                | Primary responsibility                                     |
| ------------------------ | ---------------------------------------------------------- |
| `apps/customer`          | HOP KUPAC                                                  |
| `apps/partner`           | HOP PARTNER                                                |
| `apps/driver`            | HOP DRIVER                                                 |
| `apps/admin`             | HOP ADMIN                                                  |
| `apps/web`               | HOP WEB                                                    |
| `apps/api`               | Central Fastify API and trusted business workflows         |
| `apps/worker`            | Background jobs, retries, scheduled processing             |
| `packages/domain`        | Domain entities, invariants, business rules                |
| `packages/contracts`     | Runtime validation and typed API contracts                 |
| `packages/database`      | Supabase client factories, repositories, data access       |
| `packages/ui`            | Shared UI components                                       |
| `packages/design-tokens` | HOP CLUB design tokens                                     |
| `supabase/migrations`    | Versioned PostgreSQL schema and policy changes             |
| `docs`                   | Architecture, product, security, operations, and decisions |

### 3.3 Request and data flow

- Browser applications call their server-side Next.js layer and/or the central API according to the feature boundary.
- The central API authenticates and authorizes sensitive commands, validates inputs, applies domain rules, and coordinates database transactions.
- The API uses the database access layer for persistence. Supabase is infrastructure, not the owner of marketplace business policy.
- The worker processes durable asynchronous work with retries and idempotency.
- Realtime may be used for appropriate live updates, but it does not replace authoritative server-side validation or persisted state transitions.

Use Next.js Server Components for server-side data access and rendering where appropriate. Use Route Handlers as HTTP boundaries for browser/client access to backend resources. Do not make an extra HTTP request to a Route Handler from a Server Component when the server component can call the data-access layer directly. Keep Server Actions thin and delegate authorization and business operations to trusted server-side services.

## 4. Technology baseline

| Area                   | Approved technology / baseline      |
| ---------------------- | ----------------------------------- |
| Language               | TypeScript, strict mode             |
| Web framework          | Next.js App Router                  |
| UI runtime             | React                               |
| API                    | Fastify                             |
| Workspace              | pnpm monorepo                       |
| Runtime                | Node.js 22.16.0                     |
| Package manager        | pnpm 12.0.0                         |
| Database               | Supabase PostgreSQL                 |
| Identity               | Supabase Auth                       |
| Realtime               | Supabase Realtime where appropriate |
| Object storage         | Supabase Storage                    |
| Hosting and deployment | Vercel                              |
| Source control         | GitHub                              |
| Repository analysis    | Graphify                            |
| Operating system       | Windows 10 supported                |
| Containers             | Docker Desktop is not required      |

Use the versions pinned by repository manifests and lockfiles as the actual dependency truth. The versions above are the current repository baseline, not permission to upgrade dependencies without reviewing compatibility and CI. The exact resolved dependency graph is committed in `/pnpm-lock.yaml`; `.npmrc` enables exact saves and Node engine enforcement. CI installs only with `pnpm install --frozen-lockfile`. Follow `/docs/engineering/dependency-policy.md` for dependency changes.

## 5. Data, domain, and API design

- Domain rules belong in `packages/domain`, not in UI components or route handlers.
- Request and response schemas belong in `packages/contracts`; validate all untrusted external input at boundaries.
- Supabase client construction and persistence access belong in `packages/database`.
- Keep API handlers thin: authenticate, validate, invoke an application/domain service, and map the result to a response.
- Use explicit application services for multi-step workflows.
- Use database transactions for operations that must commit atomically.
- Define stable, versionable contracts between each interface, the API, and background jobs.
- Do not trust client-provided prices, totals, commissions, role claims, partner ownership, driver assignment, subscription entitlements, or order status.
- Prefer explicit DTOs and selected database columns over exposing raw database rows.

## 6. Security and authorization

Security is enforced in depth:

1. Authenticate requests on the server using the approved Supabase Auth integration.
2. Authorize every sensitive operation in the central API/application service.
3. Enable PostgreSQL Row Level Security (RLS) on user-accessible tables and write policies for the intended access model.
4. Treat RLS as a mandatory database boundary, not a replacement for application authorization.
5. Keep Supabase service-role credentials strictly server-side. Never expose them in browser bundles, client configuration, logs, or public environment variables.
6. Use least-privilege access and separate development, preview, and production credentials.
7. Validate and normalize all untrusted input.
8. Audit sensitive administrative and financial actions with actor, timestamp, reason, and correlation ID.
9. Protect payment callbacks and externally retried commands with signature verification and idempotency.
10. Never commit secrets. Commit variable names and safe placeholders only in `.env.example`.

For Next.js SSR with Supabase, follow the current `@supabase/ssr` guidance: create request-scoped server clients, correctly propagate refreshed cookies, and verify claims on the server. Do not treat decoded client state or an unverified cookie as authorization.

## 7. Approved business invariants that affect implementation

These are technical constraints derived from approved product decisions. The product decision log remains the detailed source of truth.

### Orders and fulfilment

- Delivery only; do not implement customer pickup.
- Registration is required before ordering; the delivery address is collected during registration.
- A multi-partner basket creates one parent order and separate partner sub-orders.
- Initial order lifecycle: `new`, `waiting_for_preparation`, `ready_for_pickup`, `in_delivery`, `completed`, `cancelled`.
- Customer self-service cancellation is permitted only before a driver accepts the order. Later cancellation requires the applicable operational/payment handling; do not treat it as a free customer cancellation.
- A single shared partner app serves restaurants and stores.
- Driver experience is mobile-first and should support efficient route planning.

### Subscriptions and payments

- Customer subscription tiers: START, PLUS, PREMIUM.
- The three-day trial is browsing-only; it does not permit ordering or delivery.
- Delivery entitlements depend on subscription, distance, and remaining allowance. Additional deliveries are charged separately.
- Selected payment methods: cash on delivery and AirCash.
- Do not claim AirCash is integrated until merchant onboarding, payment initiation, callback/signature verification, failure handling, refunds, reconciliation, and tests are implemented.
- Customers do not pay partner commission. The partner owes the agreed commission to HOP.

### Financial ledger

Track these independently rather than collapsing them into a single net-sales number:

- Gross product value.
- Partner commission owed to HOP.
- HOP payable to partner.
- HOP receivable from partner.
- Payments received and payment method.
- Refunds and chargebacks where applicable.
- Corrections and compensating entries.
- Settlements and final partner balance.

Use PostgreSQL `numeric` or integer minor units with decimal-safe application handling. Never use binary floating-point as the source of truth for money. Financial evidence should be immutable; correct errors with compensating entries rather than silently rewriting history.

## 8. Reliability and background processing

- Make order submission, payment callbacks, and settlement operations idempotent.
- Persist work that must survive process restarts; do not rely on in-memory timers or fire-and-forget requests for critical work.
- Use bounded retries with backoff and a clear terminal failure path.
- Record correlation IDs across API requests, database operations, and worker jobs.
- Define observable outcomes for failed payment, notification, and partner/driver dispatch operations.
- Ensure status transitions are validated against the current persisted state to prevent duplicate or invalid transitions.

## 9. Environments and deployment

### Environments

Maintain separate development, preview, and production configuration and credentials.

- Local development on Windows 10 must not require Docker Desktop.
- The default development database path is a hosted Supabase development project.
- Local Supabase emulation is optional, not the default workflow.
- Never use production credentials or production data as a development test environment.
- Keep environment files out of version control; document required variable names in `.env.example`.

### Vercel and GitHub

- Use GitHub as the source of truth for code and review history.
- Use Vercel Preview deployments to validate branch/PR changes.
- Production deployment must follow the repository's protected release workflow.
- CI should run formatting, type checking, tests, and builds appropriate to the changed workspace.
- Do not deploy unreviewed or unapproved changes to production.
- Do not merge into `main` without the user's separate explicit approval.

## 10. Quality gates

Before reporting a change complete:

- Run relevant unit and integration tests.
- Run `pnpm typecheck`.
- Run `pnpm build` for affected applications/packages or the full workspace when feasible.
- Run `pnpm format:check`.
- Validate database migrations and RLS policies in an isolated non-production Supabase stack.
- Run the repository Supabase workflow (`.github/workflows/supabase-database.yml`): migration reset, `supabase db lint --fail-on error`, and pgTAP tests under `supabase/tests/`.
- Run the repository CI workflow (`.github/workflows/ci.yml`): architecture boundaries, formatting, typecheck, tests, build, and production dependency audit.
- Review authorization, error handling, idempotency, and logging for sensitive workflows.
- Update the relevant documentation and decision records.

Report exactly which checks ran and their outcomes. Never claim a check passed if it was not executed.

## 11. Git and change-management rules

- Active implementation branch: `rebuild/platform-v1`.
- Preserve `main` and `archive/legacy-main`.
- Work on feature branches or the explicitly authorized rebuild branch.
- Do not force-push, rewrite protected history, or overwrite unrelated work.
- Open or update a Pull Request for review.
- The current rebuild Pull Request remains subject to review; this document does not authorize merging it.
- Merging into `main` requires separate explicit user approval.

## 12. Context7 documentation references

Use Context7 to retrieve current upstream documentation when implementing or changing framework, SDK, API, CLI, or cloud-service integrations. Resolve the library ID before querying documentation unless an exact Context7 library ID is already known.

Baseline library references reviewed on 2026-12-18:

| Technology | Context7 library ID  | Primary topics reviewed                                                                     |
| ---------- | -------------------- | ------------------------------------------------------------------------------------------- |
| Next.js    | `/vercel/next.js`    | App Router, Server Components, Route Handlers, data-access boundaries, production checklist |
| Supabase   | `/supabase/supabase` | SSR Auth, `@supabase/ssr`, server session verification, RLS                                 |
| Vercel     | `/websites/vercel`   | GitHub deployment workflow, preview/production environments, CLI build/deploy               |

Upstream documentation is a living source. Re-query it for implementation-specific work; this table is a reference record, not a frozen specification. Confirm examples against the exact dependency versions pinned in the repository.

## 13. Working instructions for AI agents

When working in this repository:

1. Read this file and the root `AGENTS.md` before making architectural changes.
2. Inspect the actual code, package manifests, lockfile, migrations, tests, and CI configuration before assuming implementation state.
3. Treat approved product decisions and explicit user constraints as binding.
4. Prefer small, reviewable changes with tests and documentation.
5. Use Context7 for current external library/platform APIs.
6. Use Graphify to understand repository structure, dependencies, and change impact where available.
7. Do not invent credentials, integrations, completed functionality, test results, or deployment state.
8. Do not merge to `main` without separate explicit approval.

## 14. Related repository documents

- `/AGENTS.md` — agent operating rules and approved product constraints.
- `/README.md` — repository overview, workspace map, and getting started.
- `/docs/engineering/dependency-policy.md` — dependency pinning and update policy.
- `/docs/architecture/` — detailed architecture records.
- `/supabase/migrations/` — actual database schema and policy history.
- `/.env.example` — documented environment variable names; never place secrets here.
