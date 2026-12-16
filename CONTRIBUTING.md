# Contributing

## Before changing code

1. Read the root README and the relevant product and architecture documents.
2. Check existing ADRs before introducing frameworks, packages or infrastructure dependencies.
3. Identify the owning application or backend module.
4. Keep changes small enough to review and test independently.

## Branches and commits

- Use short-lived branches: feature/area-description, fix/area-description, docs/description or chore/description.
- Use clear commit messages, e.g. feat(orders): split multi-partner basket.
- Use pull requests for changes to main after protections and checks are configured.
- Include scope, rationale, testing evidence, data/API impact and screenshots where relevant.

## Code boundaries

- Business rules belong in backend domain modules; share pure domain logic only when multiple consumers need it.
- Frontends consume API contracts and shared UI packages; they must not access database code directly.
- Restaurants and shops use the same HOP PARTNER app, with capability-based differences.
- Payment providers and vendors are isolated behind integration adapters.
- Avoid circular dependencies between packages and backend modules.

## Quality expectations

After the toolchain is approved, every implementation change must pass the applicable formatting, linting, type checking, tests and builds.

Prioritize tests for authorization, tenant isolation, order transitions, multi-partner checkout, subscription allowances, AirCash callbacks, cash reconciliation, commission and settlement calculations.

## Documentation

Update product documents when behaviour changes. Add an ADR for architecture, infrastructure, security or provider decisions. Never treat an example value as a production price or legal term.
