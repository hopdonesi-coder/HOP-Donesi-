# ADR-0001: Use a Single Monorepo

- Status: Accepted as repository organization
- Date: 2026-12-16

## Context

HOP Donesi has five user-facing interfaces and shared backend capabilities. The initial engineering team is very small, and the applications share order, identity, subscription, payment, delivery and brand rules.

## Decision

Keep the product in one Git repository with independently organized apps and shared packages.

## Consequences

Benefits: one source of truth for shared contracts and domain rules; atomic changes across API and interfaces; consistent review, documentation and tooling; lower coordination overhead.

Trade-offs: repository tooling must understand app/package boundaries; CI should eventually run affected checks while retaining integration coverage.

## Revisit when

Repository size, ownership boundaries or independent release requirements create measurable friction. Separate repositories must solve a demonstrated problem rather than mirror the five interfaces.
