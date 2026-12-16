# Security and Access Model

## Principal roles

- Customer: own profile, addresses, baskets, orders, subscriptions and payment history.
- Partner user: only partner organizations explicitly assigned to that account.
- Driver: delivery data required for authorized operations; no partner finance administration.
- Administrator: role-scoped operational access; high-impact actions are audited.
- System worker: narrowly scoped service identity with no interactive login.

## Authorization

Use server-side role- and resource-based authorization. Every request checks both the operation and target resource. Frontend route guards are convenience only and never replace API enforcement.

Partner data must be tenant-isolated. A partner ID supplied by a client is not proof of permission. Admin privileges should be granular: read, operational, finance and security capabilities.

## Sensitive data

Delivery addresses and contact details are personal data. Return only fields needed for the current task and retain them only as justified by operational, legal and support needs. Do not log secrets, full payment credentials or unnecessary personal data.

## Financial and payment controls

- Verify AirCash notifications server-side using the provider's required authentication/signature process.
- Apply idempotency to payment and refund operations.
- Reconcile provider status with internal payment records.
- Keep cash-on-delivery collection events distinct from payment intents.
- Restrict financial ledger adjustments and require audit metadata.

## Operational controls

Use secret storage, least-privilege service credentials, dependency scanning, encrypted backups, access reviews and tested restore procedures. Define incident response and retention policies before production.
