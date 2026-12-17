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

This is six projects in one monorepo, not one Vercel project that attempts to run every app.

## Project setup

For each application:

1. In Vercel, choose Add New → Project and import the HOP Donesi GitHub repository.
2. Set the matching Root Directory from the table above.
3. Confirm the Next.js framework is detected.
4. Keep detected pnpm install/build settings unless deployment logs demonstrate a specific workspace issue.
5. Enable or verify **Include source files outside of the Root Directory** in Build and Deployment settings. The apps import workspace packages from packages/, so Vercel must include the monorepo root sources and lockfile in the build context.
6. Configure environment variables for the correct project and environment (Development, Preview, Production).
7. Deploy to Preview first. Verify the app and its health/critical routes before promoting it to Production.

Do not add a single root vercel.json for all apps. The Vercel project Root Directory is a project setting.

## Environment variables

When the Supabase project is provisioned, configure the following public values in each app that needs Supabase Auth or API configuration:

- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

Configure privileged values only on the server-side HOP API project when a concrete implementation needs them:

- SUPABASE_SECRET_KEY (server-only, least privilege, never exposed to the browser)
- AirCash server-side integration values, only after the provider integration is approved and implemented.

Do not add secret keys to customer, partner, driver or public web client bundles. Use Vercel environment settings and vercel env pull to synchronize local configuration; never commit the pulled .env.local file.

## Vercel CLI

Install and authenticate when ready:

~~~powershell
npm install --global vercel
vercel login
~~~

Link each app from its own directory so the local .vercel metadata targets the correct Vercel project. The .vercel/ folder is ignored by Git.

## API health check

The API foundation exposes GET /api/v1/health.

It reports API process health only. It deliberately returns database: "not_checked" until a real database readiness check is implemented. Do not interpret HTTP 200 from this endpoint as proof that Supabase is reachable.

## Background jobs

Do not run an always-on Node worker inside a Vercel Function. Use Supabase Queues for durable messages and a bounded consumer (for example a Supabase Edge Function) when asynchronous features are implemented. If a Vercel Cron route is later used as a producer, it should enqueue work and return promptly.

## Production release checklist

- Confirm the target Vercel project and branch.
- Confirm the target Supabase project is staging or production as intended.
- Review the database migration diff and backup/restore readiness.
- Verify environment variables exist for the intended environment without printing secret values.
- Run pnpm typecheck and pnpm build.
- Deploy and test Preview.
- Verify role isolation, order workflows and payment callbacks before enabling real customers.
- Obtain explicit approval before production migrations, custom-domain changes or payment activation.
