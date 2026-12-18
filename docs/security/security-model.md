# Security Model

## Trust boundaries

- Browser clients are untrusted. Validate all submitted values and identifiers.
- Supabase Auth establishes identity, not business permissions by itself.
- API authorization checks role, ownership, partner membership, and allowed state transition on every sensitive operation.
- Database RLS is defense in depth and must not be disabled to unblock a feature.
- Service-role credentials bypass RLS and are server-only.

## Required controls

1. Keep secrets out of source control and browser bundles.
2. Use separate credentials for development, staging, and production.
3. Verify bearer tokens with Supabase Auth on the API.
4. Use least-privilege grants and RLS.
5. Restrict privileged writes to trusted API and worker processes.
6. Verify AirCash callbacks using the provider's current specification. Use idempotency and persist callback receipts before side effects.
7. Audit administrative and financial actions with actor, reason, timestamp, correlation ID, and before/after context.
8. Rate-limit authentication, order submission, callbacks, and abuse-sensitive endpoints.
9. Never log tokens, service-role keys, payment secrets, or full payment instrument data.
10. Review RLS whenever tables or storage buckets are added.

## Financial integrity

Ledger entries are immutable business evidence. Corrections use compensating entries. Settlement runs are idempotent and reconcile to partner balances. The order monetary snapshot must not change when catalog prices or commission agreements change later.
