# Database Package

This package owns generated database types and the database-facing type boundary. The Supabase project definition, SQL migrations and local seed file live under the repository-level supabase/ directory.

## Rules

- Only backend/server-side modules may import database-specific types or clients.
- Frontend applications must call the HOP API through typed contracts. They must not import this package to query Supabase tables directly.
- Keep schema changes in timestamped SQL files under supabase/migrations.
- Enable RLS on every table exposed through Supabase APIs and add explicit grants and policies.
- Keep customer addresses private to their owner and partner data isolated by membership.
- Use transactions for checkout, parent/suborder creation, payment reconciliation and ledger postings.
- Use integer minor currency units or exact PostgreSQL numeric representations; never floating-point money.
- Use synthetic-only seed data. Do not commit real partner/customer data.
- Generate TypeScript types after resetting the local database with pnpm db:types. Do not hand-edit the generated file.

The first migration creates only profiles, partner memberships and delivery addresses. Catalogue, orders, payments, subscriptions and finance tables are future implementation work and must be introduced with separate migrations and access-policy reviews.
