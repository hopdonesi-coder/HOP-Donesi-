# VS Code Workspace Setup — HOP Donesi

Docker Desktop is not required or used by this workflow. HOP Donesi uses a hosted Supabase Development project for database development. Keep separate hosted projects for Staging and Production.

## 1. Open the repository

Open the repository root folder in VS Code. The workspace baseline is Node.js 22.16.0 and pnpm 12.

## 2. Install workspace tools

Install Node.js 22.16.0 (or a compatible Node 22 release), then:

```powershell
npm install --global pnpm@12
pnpm install
```

The Supabase CLI is pinned as a repository dev dependency (3.7.0). Verify it:

```powershell
pnpm exec supabase --version
```

Install Graphify locally:

```powershell
winget install astral-sh.uv
```

Open a new PowerShell terminal:

```powershell
uv tool install "graphifyy[mcp]"
graphify --help
pnpm graph:extract
```

Graphify builds a private local code graph in graphify-out/. The local MCP server reads that graph; no cloud code indexing is required.

## 3. VS Code extensions and AI tools

Install the recommended extensions shown in the Extensions panel. They include TypeScript/React quality tools, GitHub Copilot, Supabase, Playwright and repository tooling.

The workspace-root .mcp.json defines:
- graphifyLocal: local Graphify code graph.
- supabaseCloudReadOnly: hosted Supabase MCP in read-only mode.
- vercel: Vercel MCP with provider OAuth.

The workspace-root MCP setting is experimental in current VS Code builds. In Copilot Chat, open **Chat: Open Customizations → MCP Servers**, review and authorize each server. Authenticate Vercel when prompted. Never put provider tokens or database passwords in .mcp.json.

## 4. Supabase hosted development setup — no Docker

Create a Supabase project named HOP Donesi Development in the Supabase Dashboard. Select a region appropriate for your users and keep the database password in a password manager. Do not use the production project for development.

Then authenticate and link this repository to the Development project:

```powershell
pnpm db:login
pnpm exec supabase link <DEVELOPMENT_PROJECT_REF>
```

When prompted, select or enter the Development project's project reference and database password. The CLI stores project linkage in local ignored configuration; never commit access tokens or database passwords.

Apply the reviewed migrations to the linked Development database:

```powershell
pnpm exec supabase migration list
pnpm exec supabase db push --remote --dry-run
pnpm db:push
```

Only run db:push after confirming that the linked project is the Development project and reviewing the pending SQL migrations. This command changes the linked remote database. Do not run it against Staging or Production without an explicit release review and approval.

Generate TypeScript types from the linked remote database:

```powershell
pnpm db:types
```

After changing schema, create a new timestamped SQL migration under supabase/migrations, review it, then apply it to Development with db:push. Do not edit hosted schema manually in the Dashboard as the only record of a change.

## 5. Environment variables

Copy .env.example to .env.local (or the app-specific local env files described by Next.js) and set only the public Supabase project URL and publishable key for the Development project:

- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

Privileged Supabase secret keys are server-only and must never be prefixed with NEXT_PUBLIC_. Do not commit .env.local. The API does not yet implement production authentication or database access, so adding credentials alone does not activate those features.

## 6. Start the applications

From the repository root, run each app in a separate terminal:

```powershell
pnpm dev:customer
pnpm dev:partner
pnpm dev:driver
pnpm dev:admin
pnpm dev:web
pnpm dev:api
```

Local URLs:
- HOP KUPAC: http://localhost:3000
- HOP PARTNER: http://localhost:3001
- HOP DRIVER: http://localhost:3002
- HOP ADMIN: http://localhost:3003
- HOP WEB: http://localhost:3004
- HOP API: http://localhost:3005
- API health: http://localhost:3005/api/v1/health

## 7. Validation

```powershell
pnpm typecheck
pnpm build
pnpm graph:extract
```

Run the commands relevant to the change and report any command not executed. Never claim that a cloud provider connection or deployment succeeded unless it was verified.
