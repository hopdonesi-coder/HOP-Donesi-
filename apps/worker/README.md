# HOP Background Processing

The worker directory is reserved for background-job adapters that call the same backend application/domain modules as synchronous API workflows.

## Approved initial direction

Use Supabase Queues for durable work and scheduled producers. Use a bounded consumer (for example a Supabase Edge Function or another explicitly deployed worker runtime) to process queue messages. Queue handlers must be idempotent, retry-safe, observable and bounded.

Potential job groups:

- Notification delivery.
- Payment reconciliation.
- Scheduled subscription actions.
- Partner settlement preparation.
- Route recalculation.
- Data-retention tasks.

Do not deploy a permanent Node.js polling loop as a Vercel Function. Vercel Functions are request-invoked workloads, not always-running processes. Do not duplicate domain rules inside the queue consumer.
