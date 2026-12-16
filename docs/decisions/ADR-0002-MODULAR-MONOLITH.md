# ADR-0002: Start with a Modular Monolith

- Status: Accepted as initial architecture direction
- Date: 2026-12-16

## Context

The product needs connected workflows, but initial operations and the engineering team are small. Microservices would add distributed deployment, messaging, consistency and observability costs before scale requires them.

## Decision

Build one modular API with explicit business-capability boundaries. Run background jobs in a separate worker process when needed, reusing the same domain/application modules.

## Consequences

- Checkout, order splitting and ledger postings can use database transactions.
- Modules can be tested independently without network calls between internal modules.
- API and worker can be deployed or scaled separately without becoming separate microservices.
- Boundaries must be enforced in code review to avoid a tightly coupled monolith.

## Revisit when

A module has distinct scaling, reliability, regulatory, team ownership or release needs that cannot be handled economically within the existing deployment.
