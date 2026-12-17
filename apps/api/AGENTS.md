# HOP API Instructions

These rules apply to apps/api.

- Route Handlers are transport adapters only. They authenticate, validate, call an application service and translate the result into an HTTP response.
- Put business behaviour in capability-oriented modules; do not build a single global service file.
- Never trust a customer ID, partner ID, driver ID, role, order status, price, fee or payment result from the request body without server-side authorization and validation.
- Treat Supabase Auth identity as the verified actor. Resolve partner membership and platform privileges from trusted server-side data/claims.
- Use tenant-aware queries and Row Level Security. RLS is defence in depth, not a substitute for application authorization.
- Do not expose the Supabase secret key to client components or public environment variables.
- Use transactions for operations that must succeed together, including checkout and partner suborder creation.
- Use exact money representations (integer minor units or PostgreSQL numeric) and an explicit currency.
- Make commands safe under retries with idempotency keys where appropriate.
- Keep AirCash behind an integration adapter. A redirect or browser-supplied status is never proof of payment.
- Return consistent error shapes and avoid exposing SQL, stack traces, credentials or personal data.
- Add unit/integration tests for transitions, permissions, tenant isolation and financial calculations before implementing production behaviour.
