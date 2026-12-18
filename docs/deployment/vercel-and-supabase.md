# Vercel and Supabase Deployment

Use separate Supabase projects and Vercel environments for development, preview/staging, and production. Never test migrations or payment callbacks against production.

## Frontend

Set only the public Supabase project URL and anon/publishable key in a frontend environment when client-side Auth or Realtime is required. Never expose the service-role key.

## API

Configure SUPABASE_URL and SUPABASE_ANON_KEY for token verification and user-scoped access. Configure SUPABASE_SERVICE_ROLE_KEY only for narrowly scoped trusted server operations. Restrict CORS_ORIGIN to exact deployed HOP origins.

## Migrations

Install the Supabase CLI, authenticate, link the intended project, review the SQL diff, and apply versioned migrations. Cloud-linked development is the default and does not require Docker Desktop.

## Worker

Choose a runtime that matches the execution model. Long-running queue consumers should not be deployed as indefinite Vercel functions. Scheduled jobs and short tasks require idempotent execution.

## Release gates

- Typecheck and build all workspaces.
- Apply reviewed migrations to a non-production project.
- Verify RLS with synthetic accounts for each role.
- Verify multi-partner order creation and cancellation boundary.
- Verify payment callback signature, retries, and duplicate delivery before enabling AirCash.
- Confirm secrets, domains, redirects, and webhooks.
