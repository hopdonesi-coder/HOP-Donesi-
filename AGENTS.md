# HOP Donesi — Repository Instructions

## Product boundaries

- HOP KUPAC, HOP PARTNER, HOP DRIVER, HOP ADMIN and HOP WEB are separate Next.js apps in apps/.
- They share HOP CLUB identity, design tokens and reusable UI primitives.
- The API is the system authority for access control, pricing, order state, subscription entitlements, payment state, delivery and financial records.
- Never present demo data as live partner availability or real pricing.

## Frontend standards

- Use Next.js App Router and TypeScript.
- Keep server components as the default. Use client components only for interactions that require browser state or events.
- Keep data access behind typed API clients; do not import database modules into frontend apps.
- Reuse packages/ui and packages/design-tokens instead of duplicating brand primitives.
- Preserve accessibility: semantic HTML, labels, keyboard focus, reduced-motion support and responsive layouts.
- Keep all user-facing copy in Bosnian unless the product specification says otherwise.

## Business rules

- Multi-partner baskets are represented as a parent order plus partner suborders.
- A customer cannot order without registration and a valid delivery address.
- The three-day trial is browse-only.
- Customer cancellation is permitted only before driver acceptance.
- Selected order payment methods are cash on delivery and AirCash.
- Partner commission is not a separate customer fee. Partner settlements require an auditable ledger.
- START, PLUS and PREMIUM plans must be configuration-driven; do not invent their prices or entitlements.

## Safety and data integrity

- Do not add real secrets, API keys, customer addresses or payment details to Git.
- Treat all prototype catalogue data as synthetic.
- Never claim payment success from a client-side redirect.
- Keep financial corrections as new ledger events; never overwrite financial history.
- Test role and tenant isolation when adding API integration.
