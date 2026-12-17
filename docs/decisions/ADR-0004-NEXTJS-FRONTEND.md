# ADR-0004: Next.js Frontend Platform

- Status: Accepted for the five web interface applications
- Date: 2026-12-17

## Context

HOP Donesi needs five distinct interfaces with a shared design system, reusable components and consistent frontend engineering standards. The initial development setup targets a Windows 10 workstation and a very small engineering team.

## Decision

Use a pnpm-workspace monorepo with five independently runnable Next.js applications:

- apps/customer — HOP KUPAC
- apps/partner — HOP PARTNER
- apps/driver — HOP DRIVER
- apps/admin — HOP ADMIN
- apps/web — HOP WEB

Use Next.js 16.5.3 App Router, React 19.3.1 and TypeScript. Shared components live in packages/ui. Brand tokens live in packages/design-tokens. Apps can be built and deployed independently from the same repository.

The initial styling approach uses shared CSS tokens and responsive CSS. Additional UI libraries should be introduced only when they provide clear value and remain aligned with HOP CLUB guidelines.

## Runtime and tooling

- Node.js 22.16.0 is the repository's local development baseline.
- The Next.js minimum runtime requirement is Node.js 20.9 or newer.
- pnpm 12.0.0 is pinned as the workspace package manager.
- Each app uses a separate local development port (3000–3004).

## Driver interface note

The first HOP DRIVER implementation is a mobile-first Next.js web application. Native device capabilities, offline operation, push notifications and app-store distribution must be evaluated before deciding whether a dedicated native client is required.

## Consequences

- Shared contracts and design tokens can be changed once and consumed by all five apps.
- HOP KUPAC is the first complete interface prototype.
- The remaining four apps initially contain role-specific foundations and will be implemented in later increments.
- Frontends do not own authoritative order, payment, subscription, delivery or finance rules.
- The backend remains a separate modular-monolith workstream and is not created by this ADR.

## Upgrade policy

Use supported Active or Maintenance LTS releases and review release notes and security advisories before upgrading. Pin compatible framework and React versions; update the lockfile and validate all five builds in one pull request.
