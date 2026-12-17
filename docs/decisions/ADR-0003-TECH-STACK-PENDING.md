# ADR-0003: Technology and Platform Baseline

- Status: Accepted
- Date: 2026-12-18

## Context

HOP Donesi is a TypeScript monorepo with five Next.js interfaces and one central API. The developer workstation is Windows 10 and the user has explicitly chosen not to use Docker Desktop.

## Decision

### Application platform
- TypeScript, Next.js App Router, React and pnpm workspaces.
- Five independent frontends plus one central Next.js API application.
- Modular monolith with a shared domain model and typed API contracts.

### Database and identity
- Supabase managed PostgreSQL is the system of record.
- Supabase Auth provides identity and sessions.
- Hosted Supabase projects are used for Development, Staging and Production.
- Docker Desktop and the local Supabase container stack are not part of the development workflow.
- Schema changes are committed as timestamped SQL migrations under supabase/migrations.
- Developers authenticate with Supabase CLI, link the Development project, review pending migrations and apply them with supabase db push.
- TypeScript database types are generated from the linked hosted Development project.
- Row Level Security and explicit grants are required for exposed tables.

### Deployment
- Six independent Vercel projects deploy from the same GitHub monorepo.
- Each Vercel project uses its corresponding apps/* Root Directory.
- GitHub Actions validate typecheck and builds.

### Developer tooling
- VS Code, Graphify local CLI/MCP, Supabase CLI and Vercel MCP.
- No provider secrets or credentials are committed.

## Consequences
- No Docker Desktop installation or local Supabase containers are required.
- Development database changes are applied to a hosted Development database and must be reviewed before push.
- Developers need network access and a Supabase account/project for schema-dependent work.
- Development data must be synthetic and must never contain production customer information.
- Staging and Production changes require explicit release review.

## Not decided
Subscription billing, AirCash provider details, package pricing, delivery coverage, routing provider, legal retention requirements and final financial ledger design remain separate decisions.
