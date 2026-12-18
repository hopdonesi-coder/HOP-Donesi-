# Vercel Preview Deployment — HOP Donesi

## Deployment model

Deploy each Next.js interface as a separate Vercel project from the same Git monorepo. Shared workspace packages remain in the root pnpm workspace.

| Vercel project | Root Directory  | Workspace package |
| -------------- | --------------- | ----------------- |
| HOP KUPAC      | `apps/customer` | `@hop/customer`   |
| HOP PARTNER    | `apps/partner`  | `@hop/partner`    |
| HOP DRIVER     | `apps/driver`   | `@hop/driver`     |
| HOP ADMIN      | `apps/admin`    | `@hop/admin`      |
| HOP WEB        | `apps/web`      | `@hop/web`        |

Each frontend has its own `vercel.json` using a frozen filtered workspace install. Set the matching Root Directory in Vercel; use the Next.js framework preset and the application's normal build script.

## Git branch policy

- Connect all five projects to `hopdonesi-coder/HOP-Donesi-`.
- Keep `main` as the Production Branch only when production deployment is intentionally enabled.
- Use `rebuild/platform-v1` for Preview deployments. Do not merge into `main` just to obtain a preview.
- Preview must use a dedicated non-production Supabase project once API/Auth integration is introduced.
- Never expose production DB credentials, AirCash merchant secrets or production webhook secrets to Preview.

## Environment variables

The current HOP KUPAC UI demo is static and needs no Supabase credentials. Add these only as the corresponding backend integrations become available:

| Variable                        | Scope               | Rule                                                                               |
| ------------------------------- | ------------------- | ---------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | Preview             | Dedicated development/staging Supabase URL                                         |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Preview             | Public client key from that same project                                           |
| `HOP_API_URL`                   | Preview             | Server-side API origin                                                             |
| `SUPABASE_SERVICE_ROLE_KEY`     | Server-only Preview | Never use a `NEXT_PUBLIC_` prefix; use only for narrowly scoped trusted operations |

Do not commit placeholder secrets. Assign variables through the Vercel project settings and scope them to Preview.

## API and worker deployment

Fastify API is currently a long-running Node service. Do not configure a Next.js frontend project to build `apps/api` as if it were Next.js. Choose and test a compatible Node hosting target or an explicit serverless adapter first. A persistent worker/queue consumer must run on a runtime suited to its execution model, not as an indefinite Vercel request function.

## Account-owner connection checklist

1. Connect repository `hopdonesi-coder/HOP-Donesi-` to the Vercel workspace.
2. Create the five projects using the Root Directories above.
3. Confirm `rebuild/platform-v1` produces Preview deployments and `main` remains unchanged.
4. Add only non-production environment variables when required.
5. Verify each Preview's commit SHA, project root, build output, branch and domain in Vercel.

No Preview URL is considered active until an actual deployment is visible in Vercel.
