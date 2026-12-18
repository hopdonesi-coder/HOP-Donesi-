# Implementation Roadmap

## Foundation — scaffolded

- [x] Monorepo workspaces and five Next.js entry points
- [x] Central API and worker scaffolds
- [x] Shared HOP CLUB tokens and UI shell
- [x] Supabase configuration and initial schema migration
- [x] CI workflow and engineering guidance

## Identity and access

- [ ] Supabase signup/login and role provisioning
- [ ] API JWT verification and request identity context
- [ ] Partner membership administration
- [ ] RLS tests for each role and tenant boundary

## Marketplace core

- [ ] Partners, opening hours, products, categories, stock, and availability
- [ ] Address validation and delivery zone/distance calculation
- [ ] Multi-partner cart validation and price snapshot
- [ ] Transactional parent order and partner sub-order creation
- [ ] Order event history and state-transition service

## Delivery

- [ ] Driver availability and assignment
- [ ] Driver acceptance boundary and cancellation enforcement
- [ ] Route optimization adapter and delivery tracking
- [ ] Single-driver capacity rules for launch

## Subscriptions, payments, finance

- [ ] START / PLUS / PREMIUM entitlements
- [ ] Browsing-only trial enforcement
- [ ] Cash-on-delivery collection workflow
- [ ] AirCash merchant integration and verified callbacks
- [ ] Append-only ledger and idempotent settlement runs

## Production readiness

- [ ] Unit, integration, RLS, and end-to-end tests
- [ ] Observability, alerts, backups, and recovery
- [ ] Vercel projects, secrets, domains, and release promotion
- [ ] Operational runbooks and partner onboarding
