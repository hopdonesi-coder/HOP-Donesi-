# Architecture Overview

## Target shape

Use one monorepo with five product interfaces, one API application and one background worker. Start the backend as a modular monolith: one deployable API with strict internal module boundaries and a worker process for asynchronous jobs. Split services only when measured needs justify it.

## Logical architecture

~~~text
HOP KUPAC  HOP PARTNER  HOP DRIVER  HOP ADMIN  HOP WEB
     \          |           |          |         /
      +---------+-----------+----------+--------+
                         |
                    API contracts
                         |
                 HOP API (modular)
                         |
   +---------+----------+----------+-----------+
   | Identity | Partners | Orders   | Payments  |
   | Catalog  | Basket   | Delivery | Finance   |
   | Plans    | Admin    | Support  | Audit     |
   +---------+----------+----------+-----------+
                         |
                Relational database
                         |
                   Background worker
                         |
      AirCash / maps / notifications / analytics
~~~

## Dependency direction

- Interfaces depend on API contracts and shared UI foundations.
- The API owns authorization, validation, workflows and persistence.
- Domain modules own business rules and expose explicit interfaces.
- Database access is private to backend modules and database infrastructure.
- Vendor SDKs are isolated behind integration adapters.
- Worker jobs call domain/application services; they do not duplicate rules.
- No frontend imports database code.

## Data and consistency

- The relational database is the system of record.
- Use transactions for checkout creation, suborder splitting, ledger posting and settlement generation.
- Use idempotency keys for checkout, payment callbacks and retried commands.
- Store money as integer minor units or exact decimal types with currency specified; never use binary floating point.
- Preserve immutable snapshots and audit events for financial and operational history.
- Evaluate PostGIS or equivalent geospatial capability for delivery-zone checks and route planning.

## Asynchronous work

The worker handles notifications, payment reconciliation, scheduled subscription tasks, settlement preparation and route recalculation. Jobs must be retry-safe, observable and idempotent.

## Environments and non-functional requirements

Maintain local, staging and production environments. Require customer/partner data isolation, reliable order transitions, auditable finance, backups with tested restores, structured logs, health checks, metrics, responsive accessibility and configurable service coverage/pricing.
