# Vercel Deployment — HOP Donesi

## Deployment topology

Connect the same GitHub repository to six independent Vercel projects:

| Vercel project | Root Directory | Framework |
|---|---|---|
| hop-kupac | apps/customer | Next.js |
| hop-partner | apps/partner | Next.js |
| hop-driver | apps/driver | Next.js |
| hop-admin | apps/admin | Next.js |
| hop-web | apps/web | Next.js |
| hop-api | apps/api | Next.js |

Each project uses its matching Root Directory. Enable **Include source files outside of the Root Directory** because applications import shared workspace packages from packages/.

## Supabase environments

Use separate hosted Supabase projects:
- Development: linked by the developer workstation and used for everyday migrations/testing.
- Staging: used for release-candidate verification.
- Production: customer data and live operations only.

Do not use Docker Desktop or the Supabase local stack in this workflow. The developer workstation uses the hosted Development project.

Keep the Supabase project reference and public URL in normal configuration; keep database passwords, access tokens and secret keys in a password manager or provider secret store.

## Vercel environment variables

Set the Development Supabase URL and publishable key for Preview/Development environments as appropriate. Configure Production apps with the Production Supabase project only when the release is approved.

- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

Privileged values such as SUPABASE_SECRET_KEY are server-only and should be configured only on HOP API when a reviewed backend feature requires them. Never expose them to browser bundles.

## Vercel CLI

```powershell
npm install --global vercel
vercel login
```

Link each app from its own directory so its .vercel metadata points to the correct project. The .vercel/ folder is ignored by Git.

## API health

GET /api/v1/health reports API process health only. It does not currently verify Supabase connectivity.

## Background jobs

Do not run an always-on Node worker inside a Vercel Function. Use Supabase Queues with a bounded, retry-safe consumer when asynchronous work is implemented.

## Production release checklist

- Confirm the target Vercel project, Git branch and deployment environment.
- Confirm that the app is configured with the matching Supabase environment.
- Review SQL migration diffs and run `supabase db push --remote --dry-run`. Confirm the displayed target is the intended environment before applying migrations.
- Verify environment variables without printing secret values.
- Run pnpm typecheck and pnpm build.
- Deploy and test Preview.
- Verify tenant isolation, order workflows, payment callbacks and auditability before enabling real customers.
- Obtain explicit approval before production migrations, custom-domain changes or payment activation.
