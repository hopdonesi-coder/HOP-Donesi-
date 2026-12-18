# Architecture Overview

## Decision

HOP Donesi uses a hybrid backend implemented initially as a modular monolith. A central API owns business rules and trusted write operations. Supabase provides managed PostgreSQL, Auth, Realtime, and Storage.

## System boundaries

1. Web clients: five independently deployable Next.js apps. Clients render workflows and call the API. They do not calculate authoritative order totals or authorize business transitions.
2. Central API: Fastify and TypeScript. Owns identity context, authorization, catalog availability, cart validation, parent/sub-order orchestration, subscriptions, delivery, payments, ledger, and audit.
3. Worker: processes notification delivery, retryable integration events, scheduled subscription checks, and settlement preparation.
4. Supabase: PostgreSQL is the durable data store; Auth is the identity provider; Realtime distributes appropriate status updates; Storage holds approved media and documents.
5. External integrations: AirCash, maps/routing, email, SMS, and push providers are accessed through server-side adapters.

## Request flow

A client authenticates with Supabase Auth and obtains an access token. It calls the central API over HTTPS with that token. The API verifies the token, resolves user and role context, validates the request, authorizes the resource, executes domain rules, and persists changes. User-scoped database operations retain the caller JWT so RLS remains effective. Service-role access is restricted to trusted server-side operations.

## Modules

- Identity and access
- Customers and addresses
- Partners, memberships, hours, and availability
- Catalog and inventory
- Cart and pricing
- Parent orders and partner sub-orders
- Delivery and driver operations
- Subscriptions and entitlements
- Payments and payment callbacks
- Financial ledger and partner settlements
- Notifications and transactional outbox
- Audit and operations

Modules communicate through explicit service interfaces and domain events. Avoid direct cross-module table writes.

## Multi-partner order model

A customer basket may contain items from several partners. The API creates one parent order and one child partner order per participating partner. Each child order has its own preparation lifecycle. The parent order aggregates progress and delivery. Persist price, commission, delivery fee, and subscription entitlement snapshots at order time.

## Consistency and reliability

- Use database transactions for parent order, child orders, items, ledger, and outbox records.
- Use idempotency keys for order submission and payment callbacks.
- Store money as PostgreSQL numeric or integer minor units; never use floating point as the source of truth.
- Record immutable financial events; corrections are new entries.
- Use a transactional outbox for external side effects.
- Realtime is a delivery mechanism, not the source of truth.

## Deployment

Deploy each Next.js interface and the API as independently configured Vercel projects or compatible Vercel deployments. The worker needs a runtime that matches its execution model; an indefinite queue consumer is not a serverless request. Supabase is managed separately. Each environment has independent secrets, redirect URLs, and webhook configuration.
