# HOP Donesi — Repository Instructions

These instructions apply to the entire repository. Follow them when working in Visual Studio Code with GitHub Copilot, Codex, or another coding agent. More specific instructions in a nested `AGENTS.md` may add to these rules for its directory.

## 1. Product and repository context

HOP Donesi is a delivery-only platform connecting customers, restaurants, shops and drivers. HOP CLUB is the shared brand and design system.

The repository is a pnpm monorepo with five separate Next.js App Router applications:

| Directory | Product | Local development port | Primary responsibility |
|---|---|---:|---|
| `apps/customer` | HOP KUPAC | 3000 | Customer discovery, basket, subscriptions and order experience |
| `apps/partner` | HOP PARTNER | 3001 | One shared workspace for restaurants and shops |
| `apps/driver` | HOP DRIVER | 3002 | Driver queue, collection, navigation and delivery workflow |
| `apps/admin` | HOP ADMIN | 3003 | Operations, access administration, finance and settlements |
| `apps/web` | HOP WEB | 3004 | Public website and product information |

Shared foundations live in `packages/`. Product, architecture and business rules are documented in `docs/`. Read the relevant documents before changing behaviour.

## 2. Technology and commands

- Use TypeScript, React and Next.js App Router.
- Use pnpm workspaces. Do not introduce npm or Yarn lockfiles.
- Repository package manager: `pnpm@12.0.0`.
- Node.js development baseline: `22.16.0` (see `.node-version` and `.nvmrc`).
- Each frontend currently uses Next.js `16.5.3` and React `19.3.1`. Keep app versions aligned unless an ADR approves otherwise.
- Do not assume that the backend, database, authentication, payment provider, or deployment infrastructure has been implemented. Check the actual code before relying on a capability.

Run commands from the repository root:

```powershell
pnpm install
pnpm dev                 # HOP KUPAC on http://localhost:3000
pnpm dev:customer
pnpm dev:partner
pnpm dev:driver
pnpm dev:admin
pnpm dev:web
pnpm dev:all             # run the five frontends and HOP API in parallel
pnpm typecheck
pnpm build
```

Run the narrowest relevant app command while developing. Before finishing a code change, run `pnpm typecheck`; run `pnpm build` for changes that may affect compilation, routing, shared packages, configuration or production output. Report commands that could not be run and why. Never claim a check passed unless it was actually run and passed.

The repository may not yet contain a generated `pnpm-lock.yaml`. After installing dependencies for the first time, generate and commit the lockfile as a deliberate change. Do not hand-edit it.

## 3. Architecture boundaries

- Keep the five interfaces separate. Do not merge their routes, navigation, role permissions or app-specific workflows into one application.
- Share brand foundations and genuinely reusable UI components through `packages/design-tokens` and `packages/ui`.
- Do not create shared packages for one-off components or feature code used by only one app.
- Keep frontends independent of database clients and database schema packages.
- Future frontend data access must go through typed API contracts and a typed API client, not direct database access or copied business logic.
- The intended backend direction is a modular monolith. Do not introduce microservices, message brokers or distributed infrastructure without a concrete requirement and an accepted ADR.
- Keep vendor SDKs behind integration adapters. Do not leak provider-specific types into shared product/domain contracts.
- Do not invent API endpoints, database tables, environment variables or provider behaviour. Inspect existing implementation and documentation first; document missing decisions rather than pretending they exist.

## 4. Next.js and TypeScript conventions

- Use the App Router under each app's `app/` directory.
- Prefer React Server Components. Add `"use client"` only where browser state, event handlers, effects or browser-only APIs are required.
- Keep client components focused and small. Move static layout, data presentation and metadata to server components where practical.
- Do not access `window`, `document`, `localStorage` or other browser-only APIs during server rendering.
- Use server-side validation for every operation that changes data or affects eligibility, price, permissions or order state. Client-side validation is for user experience only.
- Use explicit TypeScript types for public component props, API data and domain values. Avoid `any`; do not silence errors with broad casts or `@ts-ignore` without a documented reason.
- Use `import type` for type-only imports when appropriate.
- Keep components, hooks and utilities close to the feature that owns them. Promote code to a shared package only when reuse is real and its API is stable.
- Use semantic HTML and native controls before introducing custom interaction primitives.
- Keep user-facing text in Bosnian, using clear and consistent terminology. Technical identifiers, code comments and documentation may be in English.

## 5. HOP CLUB visual system

Use the shared tokens in `packages/design-tokens/tokens.css`. Do not create competing palettes or hardcode brand colors in feature components when a token already exists.

Approved core palette:

- Midnight Navy: `#17123B` — primary identity, strong text and dark surfaces.
- Premium Purple: `#8526C8` — primary action and links.
- Vivid Pink: `#DB1678` — selective accent and emphasis.
- Soft Lavender: `#C9A9F5` — soft decorative surfaces and supporting accents.
- Blush Pink: `#FCE8F0` — pale highlight surfaces.

Use neutral surfaces as the majority of the interface. Keep the visual balance restrained: approximately 60% neutral, 25% navy, 10% purple and 5% pink. Use gradients as accents, not as a background for every component.

- Reuse `@hop/ui` components and `@hop/design-tokens` before creating duplicates.
- Keep shared components visually consistent across all five apps, but do not force identical navigation or workflows onto different user roles.
- Build mobile-first and verify responsive behaviour at narrow, medium and wide screen sizes.
- Preserve visible focus states, keyboard navigation, accessible names, sufficient contrast and reduced-motion preferences.
- Do not use color alone to communicate an order state, error, success or warning.
- Avoid unnecessary animation, decoration, gradients and excessive rounded cards. Prioritize clarity, task hierarchy and trust.
- The current small H mark is a working reconstruction, not a confirmed final original vector logo. Do not present it as a verified original master or alter the brand identity without approval. See `brand/README.md`.

## 6. Product and business rules — do not contradict these

### Customer and service

- Ordering requires a registered customer account and a valid delivery address.
- The three-day trial is browse-only. It does not permit checkout or delivery.
- The service is delivery-only. Personal pickup is out of scope.
- Initial operating coverage is Travnik and surrounding settlements in Biljanska Dolina. Exact service zones and distance bands must be configurable; do not hardcode a single radius.
- Display partner business hours and respect partner availability. Do not claim a partner is open or accepting orders without authoritative data.

### Partner model

- Restaurants and shops use one HOP PARTNER application.
- A partner may access only the organization(s) assigned to its authenticated account.
- Partner category differences should be represented through capabilities or configuration, not by maintaining separate restaurant and shop apps.

### Basket and order lifecycle

- A customer can place products from multiple partners into one basket.
- Checkout must create one customer-facing parent order and one operational suborder per participating partner.
- Preserve partner-level preparation progress while presenting an understandable overall parent-order status.
- Current displayed order statuses are `NEW`, `WAITING_FOR_PREPARATION`, `READY_FOR_PICKUP`, `IN_DELIVERY`, `COMPLETED` and `CANCELLED`. Keep machine values separate from localized labels.
- Customer cancellation is allowed only before the driver accepts the order. The driver-acceptance event/timestamp is the cutoff; do not infer it from UI text.
- The initial operation starts with one driver, but data structures must not permanently assume a single-driver fleet.

### Plans and payments

- Customer plans are `START`, `PLUS` and `PREMIUM`.
- Plan prices, benefits, free-delivery allowances, distance bands, renewals and overage rules must be configuration-backed. Do not invent or hardcode commercial terms.
- Selected order payment methods are cash on delivery and AirCash. Subscription billing is a separate decision; do not assume it uses the same payment methods.
- Never treat a client redirect as proof of AirCash payment. Provider status must be verified server-side when that integration is implemented.

### Partner finance

- Partner commission is not a separate customer checkout fee.
- Partner commission is a separate business-to-business obligation governed by the partner agreement.
- Support periodic settlement according to each partner agreement.
- Financial records must distinguish gross product value, commission, amounts payable, customer collections, transfers, refunds, corrections, fees and balances.
- Use integer minor units or an exact decimal representation with an explicit currency. Do not use JavaScript floating-point arithmetic for production money calculations.
- Never overwrite financial history to apply a correction. Add an auditable adjustment/ledger entry linked to the original transaction.

## 7. Prototype and test-data rules

- Clearly label synthetic partners, products, addresses, prices, metrics and order examples as demo/test data.
- Never imply that demo content is a live catalogue, a real partner, a confirmed delivery zone or an actual price.
- Do not enable real checkout, order submission, payment collection or partner settlement until the relevant backend, authorization, validation, provider integration and audit requirements are implemented and tested.
- Do not store sensitive customer information in browser storage or source-controlled fixtures.
- Use fake/synthetic data in screenshots, stories, tests and development seeds.
- Existing prototype interactions may use local component state, but do not mistake that state for persistence or a real order record.

## 8. Security and privacy

- Never commit API keys, tokens, passwords, private certificates, production connection strings or real payment credentials.
- Keep `.env.example` values empty or clearly fake. Real secrets belong in an approved local secret store or deployment secret manager.
- Validate and authorize every protected operation on the server. Frontend route guards are not security boundaries.
- Enforce resource ownership and partner tenant isolation on the server; never trust a user-supplied partner ID or order ID.
- Minimize access to customer addresses and contact details. Expose only the data required for the current workflow.
- Do not log passwords, tokens, payment credentials or unnecessary personal data.
- Verify webhook signatures/authentication and use idempotency for payment callbacks and retried financial operations.
- Audit sensitive administrative actions and financial adjustments.

## 9. Testing and quality

- Add or update tests for every meaningful behaviour change when a test framework is available. Do not invent test scripts that are not present in `package.json`.
- Prioritize tests for access control, partner data isolation, parent/suborder creation, order-state transitions, cancellation cutoff, subscription entitlements, payment reconciliation, cash collection and settlement ledger calculations.
- For UI work, verify empty, loading, error, success and disabled states where applicable, plus keyboard and mobile behaviour.
- Check for broken links, missing labels, layout overflow and console errors when browser testing is available.
- Keep dependencies current within the approved version policy; justify new dependencies and avoid adding a large library for a small isolated need.
- Do not disable strict TypeScript checks, lint rules, security checks or CI steps merely to make a build pass. Fix the underlying issue or explain a justified exception.

## 10. Change workflow for coding agents

Before editing:

1. Inspect the relevant app, shared packages and current implementation.
2. Read the relevant product/architecture document and ADR.
3. Identify which app or package owns the change.
4. State a short plan for multi-file or cross-app changes.

While editing:

1. Make the smallest coherent change that solves the task.
2. Preserve existing product decisions and public interfaces unless the task explicitly changes them.
3. Update documentation and tests when behaviour, contracts or architecture change.
4. Do not perform unrelated refactors or replace working code just to match personal preferences.

Before finishing:

1. Review the diff for secrets, accidental files, duplicated logic, accessibility regressions and unintended changes.
2. Run the relevant typecheck/build/test commands.
3. Summarize files changed, behaviour delivered, checks run and any remaining limitations.
4. Be explicit when something is a mock, stub, unverified assumption or not connected to the backend.

Use short-lived branches and clear commit messages when committing. Do not force-push, rewrite history, delete data, change repository settings or deploy production resources unless explicitly requested.

## 11. Source-of-truth documents

When instructions appear to conflict, do not silently invent a resolution. Inspect these documents and report the conflict:

- `README.md` — repository status, apps and commands.
- `docs/product/PRODUCT_OVERVIEW.md` — product scope.
- `docs/product/CORE_BUSINESS_RULES.md` — agreed business rules.
- `docs/product/ORDER_LIFECYCLE.md` — order model and transitions.
- `docs/architecture/ARCHITECTURE_OVERVIEW.md` — system boundaries.
- `docs/architecture/BACKEND_MODULES.md` — backend module ownership.
- `docs/architecture/SECURITY_AND_ACCESS.md` — roles and data isolation.
- `docs/decisions/` — architecture decisions and unresolved technology choices.

If a requested feature requires a new business or architecture decision, identify the decision and its implications before implementing assumptions as permanent behaviour.


## 12. Approved platform baseline and backend rules

The accepted implementation baseline is documented in docs/decisions/ADR-0003-TECH-STACK-PENDING.md and docs/architecture/PLATFORM_STACK.md.

- Deploy the five existing Next.js interfaces and apps/api as separate Vercel projects. Each Vercel project must use its matching apps/* root directory and include the shared pnpm workspace sources it depends on.
- Supabase is the managed PostgreSQL and authentication platform. Keep schema changes in timestamped supabase/migrations/*.sql files; never make an untracked Dashboard-only schema change.
- Run Supabase locally with pnpm db:start and Docker Desktop. Use pnpm db:reset to verify migrations and synthetic seed data.
- Keep database access in backend/server modules. Frontend apps must call typed API contracts; do not import database clients or query tables directly from UI components.
- Every table exposed through the Supabase Data API must have explicit grants and Row Level Security policies. Review policy behaviour for anonymous, customer, partner-member, driver and platform-admin access.
- Never expose a Supabase secret key or legacy service-role key to a browser bundle. Public publishable keys may be client-visible; privileged keys are server-only and must be justified per operation.
- Keep checkout, parent-order/suborder creation, order transitions, payment state and ledger postings inside server-controlled application services and database transactions.
- Use integer minor currency units or exact numeric types. Do not use floating-point arithmetic for monetary values.
- Do not treat a browser redirect as proof of AirCash payment. Verify payment status server-side and make callbacks idempotent.
- Use Supabase Queues for durable asynchronous work when implemented. Queue handlers must be retry-safe and idempotent. Do not assume a Vercel Function is an always-running worker.
- Use Graphify's local code graph to understand callers, dependencies and change impact before broad refactors. Build/refresh it with graphify extract . --code-only; generated graph files are local and ignored by Git.
- Vercel, Supabase and Graphify MCP servers may be available in the workspace-root .mcp.json using the portable mcpServers format. Review each requested action. Supabase cloud MCP is read-only by default; apply cloud changes only through a reviewed migration and an explicitly authorized deployment step.
- Provider authentication is per developer. Never place OAuth credentials, access tokens, database passwords or deployment secrets in .mcp.json, repository files or agent prompts.
- Before deployment or destructive database actions, inspect the target project, branch, environment and migration diff. Production changes require explicit human approval.


## 13. No-Docker hosted Supabase workflow

- Docker Desktop is not required and must not be included in setup instructions or workspace prerequisites.
- Use a dedicated hosted Supabase Development project for developer database work; keep Staging and Production in separate projects.
- Do not use `supabase start`, `supabase stop`, `supabase status`, or `supabase db reset` in this workflow.
- Authenticate using `pnpm db:login`, link only the Development project using `pnpm db:link`, review pending migrations with `supabase db push --remote --dry-run`, verify the displayed target, then apply with `pnpm db:push` only after explicit human approval. Never pass `--yes` unless the user explicitly approves that exact target and migration.
- `pnpm db:push` changes the linked remote database. Confirm the linked project ref and environment before every push. Production changes require explicit release approval.
- Generate types from the linked database with `pnpm db:types`; do not claim type generation or cloud connectivity until the command succeeds.
- Keep local project-link metadata and all credentials out of Git. Never place passwords or tokens in agent prompts or MCP JSON.
