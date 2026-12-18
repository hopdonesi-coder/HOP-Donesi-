# HOP Donesi

HOP Donesi is a delivery-only marketplace for customers, restaurants, stores, and drivers. This repository contains the five HOP interfaces and the shared backend platform.

## Project documentation

- **[Technical Context](docs/architecture/TECHNICAL_CONTEXT.md)** — central engineering reference for architecture, technology stack, security, data boundaries, deployment, quality gates, and AI-agent workflow.
- **[Dependency Policy](docs/engineering/dependency-policy.md)** — pinned toolchain, lockfile rules, and dependency update requirements.
- **[HOP KUPAC Prototype](docs/product/hop-customer-prototype.md)** — scope, interactions, and integration boundaries for the first customer UI prototype.
- **[Vercel Preview Deployment](docs/deployment/vercel-and-supabase.md)** — five frontend project roots, Preview branch policy, and environment boundaries.
- **[Agent Operating Instructions](AGENTS.md)** — mandatory repository rules, approved product decisions, and working constraints.

Read the Technical Context and Agent Operating Instructions before making architectural or cross-cutting changes.

## Architecture

- Five Next.js apps: customer, partner, driver, admin, and public web.
- One central Fastify API for trusted business operations.
- One worker for asynchronous and scheduled jobs.
- Supabase PostgreSQL, Auth, Realtime, and Storage as managed infrastructure.
- Shared TypeScript packages for domain rules, contracts, data access, UI, and design tokens.

This is a hybrid backend. Supabase provides managed infrastructure; the central API owns marketplace workflows, pricing, subscriptions, order state transitions, commissions, payments, and settlements. See [Technical Context](docs/architecture/TECHNICAL_CONTEXT.md) for the full responsibility boundaries and security model.

## Requirements

- Node.js 22.16.0
- pnpm 12.0.0
- Hosted Supabase project for connected application development

Docker Desktop is not part of the default development workflow. Local Supabase emulation is optional.

## Getting started

1. Install Node.js 22.16.0 and enable pnpm 12.0.0.
2. Copy .env.example to the appropriate ignored local environment files.
3. Populate only the variables required by the app being run.
4. Install dependencies with pnpm install --frozen-lockfile.
5. Start HOP KUPAC using pnpm dev:customer. Other interfaces use pnpm dev:partner, pnpm dev:driver, pnpm dev:admin, and pnpm dev:web.
6. Start the API with pnpm dev:api.

The current HOP KUPAC screen is an interactive UI demo with illustrative partner data and a disabled checkout. See [HOP KUPAC Prototype](docs/product/hop-customer-prototype.md) for its scope and boundaries.

For database work, install the Supabase CLI, authenticate, link a dedicated development project, review migrations, and then run pnpm supabase:push. Do not use production as a test environment.

## Workspace

| Path                   | Responsibility                                  |
| ---------------------- | ----------------------------------------------- |
| apps/customer          | HOP KUPAC                                       |
| apps/partner           | HOP PARTNER                                     |
| apps/driver            | HOP DRIVER                                      |
| apps/admin             | HOP ADMIN                                       |
| apps/web               | HOP WEB                                         |
| apps/api               | Central business API                            |
| apps/worker            | Background jobs                                 |
| packages/domain        | Domain entities and business vocabulary         |
| packages/contracts     | Runtime request and response validation         |
| packages/database      | Supabase client factories and data access       |
| packages/ui            | Shared interface primitives                     |
| packages/design-tokens | HOP CLUB design tokens                          |
| supabase/migrations    | Versioned database schema                       |
| docs                   | Product, architecture, security, and operations |

## Quality checks

- pnpm typecheck
- pnpm build
- pnpm format:check
- pnpm install --frozen-lockfile
- Supabase migration lint and pgTAP database tests run in GitHub Actions.

The root pnpm-lock.yaml is committed and authoritative. CI uses frozen installs for verification and security audits; dependency updates must change manifests and lockfile together. See the [Dependency Policy](docs/engineering/dependency-policy.md).

## Scope of this foundation

This commit establishes the monorepo, API and worker scaffolds, shared UI, and initial database schema. It does not claim that ordering, AirCash, route optimization, subscriptions, financial settlement, or production authentication flows are complete.
