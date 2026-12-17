# HOP Donesi Platform Stack

This document describes the implementation baseline accepted in ADR-0003.

## System shape

~~~text
HOP KUPAC   HOP PARTNER   HOP DRIVER   HOP ADMIN   HOP WEB
     \           |            |           |          /
      +----------+------------+-----------+---------+
                              |
                       HOP API (apps/api)
                              |
                    modular application layer
                              |
                    Supabase PostgreSQL
                              |
                 Supabase Auth / Storage / RLS
                              |
                     Supabase Queues
                              |
                    bounded job consumers
~~~

The five user-facing apps stay independent. They share one central API, one domain model and one database. They do not become five separate backends.

## Application boundaries

| App | Repository root | Local port | Vercel project |
|---|---|---:|---|
| HOP KUPAC | apps/customer | 3000 | hop-kupac |
| HOP PARTNER | apps/partner | 3001 | hop-partner |
| HOP DRIVER | apps/driver | 3002 | hop-driver |
| HOP ADMIN | apps/admin | 3003 | hop-admin |
| HOP WEB | apps/web | 3004 | hop-web |
| HOP API | apps/api | 3005 | hop-api |

All projects deploy from the same GitHub repository but use their own Vercel Root Directory.

## Backend responsibilities

The API owns authentication checks, application authorization, request validation, business workflows, persistence orchestration and audit events. Route Handlers are adapters; domain logic is not written directly into route files.

Capability modules planned for the API:

- Identity and access.
- Customers and addresses.
- Partners and membership.
- Catalogue.
- Basket and checkout.
- Parent orders and partner suborders.
- Subscriptions and entitlements.
- Payments and reconciliation.
- Delivery dispatch and routing.
- Partner finance and settlements.
- Notifications.
- Administration and audit.

A feature is not considered implemented merely because its directory or interface exists.

## Supabase responsibilities

- PostgreSQL is the system of record.
- Supabase Auth supplies identity and sessions.
- Row Level Security enforces database access boundaries as defence in depth.
- Storage is used only with explicit bucket policies.
- Realtime is added only to workflows that need live state updates.
- Queues provide durable asynchronous messages when background processing is introduced.
- All schema changes are committed migrations, reviewed and tested locally before being applied to a hosted project.

The first migration creates only profiles, partner tenant membership and customer delivery addresses. Catalogue, order, payment, subscription and ledger migrations remain future implementation work.

## Vercel responsibilities

Vercel hosts each Next.js app and the API independently. A Vercel project must target its matching app directory and include the root workspace dependencies needed by that app.

Do not add one root vercel.json that attempts to deploy all six apps. Configure one project per app.

Vercel Functions are request-invoked; do not treat them as permanently running worker processes. Durable background processing should use Supabase Queues with bounded consumers.

## Money, orders and consistency

- Use an explicit currency and integer minor units or exact PostgreSQL numeric types.
- Checkout must create the parent order and partner suborders transactionally.
- Store immutable item and address snapshots needed to understand historical orders.
- Payment callbacks and retried commands must be idempotent.
- Driver acceptance is the authoritative cutoff for customer cancellation.
- Partner commission is never a separate customer checkout fee.
- Financial corrections append ledger adjustments; historical records are not silently overwritten.

## Environments

Maintain separate local, staging and production projects. Never use production data in local seeds. Keep environment variables distinct by Vercel app and deployment environment. Secrets are not committed.
