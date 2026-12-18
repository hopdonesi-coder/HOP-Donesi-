# ADR-0003: Hybrid Backend with a Central Modular API

- Status: Accepted
- Decision date: 2026-12-18
- Decision owner: HOP Donesi product owner

## Context

HOP Donesi has five interfaces and cross-cutting workflows: multi-partner orders, subscriptions, delivery entitlements, driver acceptance, AirCash callbacks, partner commission, financial ledger, and periodic settlement. Critical rules must not be duplicated across clients.

## Decision

Adopt a hybrid model:

- Central Fastify + TypeScript API is authoritative for business workflows and privileged writes.
- Supabase provides PostgreSQL, Auth, Realtime, and Storage.
- A worker processes outbox events, retries, scheduled work, and integrations.
- Build a modular monolith first, not a premature fleet of microservices.

## Consequences

Benefits include consistent rules across all interfaces, centralized validation and audit, managed infrastructure, and the option to separate modules later if measurable needs justify it.

Trade-offs include the need for disciplined module boundaries, careful service-role handling, and coordinated API authorization plus database RLS.

## Security constraints

- Browser applications never receive the Supabase service-role key.
- Sensitive changes are authorized in the API and protected by database constraints and RLS.
- Payment callbacks are verified server-side and processed idempotently.
- Financial entries are append-only from application workflows; corrections use compensating entries.
