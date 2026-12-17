# ADR-0003: Technology and Platform Baseline

- Status: Accepted for the first implementation baseline
- Date: 2026-12-18
- Supersedes: the proposed evaluation state recorded on 2026-12-16

## Context

The repository already contains five Next.js App Router interfaces, a pnpm monorepo, shared UI foundations, and an accepted modular-monolith direction. The platform choices for the backend, database and deployment now need to be fixed so implementation can proceed.

## Decision

### Application and language platform

- TypeScript across the web and API applications.
- Next.js App Router and React for the five interfaces.
- A separate apps/api Next.js application using App Router Route Handlers as the central HTTP API boundary.
- pnpm workspaces remain the monorepo package manager.
- Node.js 22.16.0 remains the development baseline.

### Backend architecture

- Use a modular monolith with explicit business modules and a single logical API boundary.
- Keep identity, tenant authorization, validation, order workflows, subscription entitlements, payment state and financial records server-controlled.
- Keep business/domain modules independent of Next.js request/response types where practical.
- Frontends communicate through shared typed contracts and the API client. They must not query application tables directly.
- Do not introduce microservices until measured scaling, reliability, regulatory or ownership requirements justify them.

### Database and identity

- Use Supabase managed PostgreSQL as the system of record.
- Use Supabase Auth for identity and session management.
- Use Supabase Storage only for approved product/partner assets and other files with explicit access policies.
- Use Supabase Realtime selectively for workflows where live updates are required; it is not a replacement for server-side authorization or authoritative order state.
- Track all schema changes as reviewed SQL migrations under supabase/migrations.
- Use Row Level Security and explicit grants for all exposed tables.
- Evaluate PostGIS in a later migration for service areas and geographic queries; do not hardcode delivery coverage or distance rules in the frontend.

### Deployment and operations

- Use Vercel for independently deployed Next.js applications.
- Create six Vercel projects from the same GitHub monorepo: HOP KUPAC (apps/customer), HOP PARTNER (apps/partner), HOP DRIVER (apps/driver), HOP ADMIN (apps/admin), HOP WEB (apps/web) and HOP API (apps/api).
- Each project uses its own Vercel Root Directory and environment-variable configuration. Shared workspace source files must be included in the build.
- Use GitHub as the source-of-truth repository and GitHub Actions for validation.
- Use Supabase Queues for durable asynchronous jobs when job processing is introduced. Scheduled producers may enqueue work; consumers must be retry-safe and idempotent. A permanent Node.js worker is not assumed to run inside a Vercel Function.
- Keep local, staging and production Supabase projects separate.

### Developer tooling

- Use the local Graphify CLI/MCP for a private, queryable code dependency graph.
- Use VS Code workspace MCP definitions for local Graphify, local Supabase, read-only Supabase Cloud and Vercel.
- Use official provider CLIs and current provider documentation for deployment and schema changes.
- Never commit credentials or provider OAuth tokens.

## Consequences

- The API can be deployed independently from each frontend while preserving one modular backend.
- Database migrations and RLS policy changes are reviewable in Git.
- Local development can run against a reproducible Supabase stack.
- Vercel deployment requires one configured project per application.
- Durable work is stored and retried through Supabase's queue capability rather than relying on long-lived server processes.
- Provider limits, pricing, authentication behaviour and geographic features must be verified before production use.

## Explicitly not decided by this ADR

- Exact customer package prices, free-delivery allowances and eligibility rules.
- Subscription billing provider and recurring-payment approach.
- AirCash API version, merchant onboarding, signature verification and settlement reconciliation.
- Exact delivery-zone boundaries, distance bands, routing provider and dispatch optimisation.
- Final production retention, backup objectives and legal/privacy requirements.
- Detailed financial ledger chart of accounts and settlement timetable.

These remain configuration or product/legal decisions and must not be invented in code.
