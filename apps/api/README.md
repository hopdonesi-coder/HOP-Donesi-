# HOP API

The API is the authoritative HTTP boundary for identity, tenant authorization, business rules, order workflows, subscription entitlements, payment state and financial records.

## Runtime

- Next.js App Router Route Handlers.
- Local development port: 3005.
- Deploy as its own Vercel project with Root Directory apps/api.
- API version prefix: /api/v1.

## Current implementation status

The application currently contains a service landing page and a non-caching health endpoint at GET /api/v1/health. The health endpoint does not query Supabase and does not prove database connectivity.

No production identity, catalogue, checkout, order, payment, delivery, subscription or finance module is implemented yet.

## Target module boundaries

Organize source by business capability rather than global technical folders:

- identity-access
- customers
- partners
- catalogue
- basket-checkout
- orders
- subscriptions
- payments
- delivery-dispatch
- routing
- finance-settlements
- notifications
- administration
- audit

Keep business/domain rules independent of Next.js request/response objects where practical. Route Handlers should authenticate the request, validate input, call application services, and return typed responses. They must not contain large business workflows or raw SQL.

## Security requirements

- Verify the authenticated user on the server for every protected command/query.
- Enforce tenant membership and resource ownership in the backend and database.
- Never trust role, partner ID, order ID, totals or payment state supplied by the browser.
- Use database transactions for checkout, parent-order/suborder creation, payment state transitions and ledger postings.
- Use idempotency keys for retried commands and payment callbacks.
- Never expose Supabase secret keys in browser bundles.
- Keep provider-specific AirCash details behind a server-only integration adapter.

See apps/api/AGENTS.md, docs/architecture/PLATFORM_STACK.md and docs/architecture/SECURITY_AND_ACCESS.md.
