# VS Code Workspace Setup — HOP Donesi

The repository is configured for Visual Studio Code on Windows 10 with pnpm, Supabase CLI, local Graphify MCP and remote Vercel/Supabase MCP connections.

## 1. Open the repository

Open the repository root folder in VS Code, not an individual app directory. Workspace settings, agent instructions and MCP definitions are stored under .vscode/.

The repository development baseline is Node.js 22.16.0 and pnpm 12.

## 2. Install recommended extensions

Open Extensions and install workspace recommendations. Main groups:

- TypeScript/React quality: ESLint, Prettier, EditorConfig.
- AI development: GitHub Copilot and Copilot Chat.
- Supabase: Supabase VS Code extension and Postgres language server.
- Local infrastructure: Docker extension.
- UI validation: Playwright extension.

Vercel's Copilot agent plugin can be added from the Extensions view by searching @agentPlugins vercel. Vercel MCP is already described in the workspace-root .mcp.json. To add Vercel's Copilot skills/plugin, open Extensions and search for @agentPlugins vercel.

## 3. Install local tools

### Node and pnpm

~~~powershell
node --version
npm install --global pnpm@12
pnpm --version
pnpm install
~~~

The repository pins Node 22.16.0 in .node-version and .nvmrc.

### Docker Desktop and Supabase CLI

Install Docker Desktop for Windows and keep it running when starting Supabase locally. Supabase CLI is invoked through npx from the repository root, so a separate global CLI install is not required.

~~~powershell
npx supabase --version
pnpm db:start
pnpm db:status
pnpm db:reset
~~~

The first local start downloads Supabase development images. The local stack is for development only and must not be exposed publicly.

### Graphify local code graph

Install uv (Windows):

~~~powershell
winget install astral-sh.uv
~~~

Open a new terminal, then install the official Graphify CLI with its MCP server extra:

~~~powershell
uv tool install "graphifyy[mcp]"
graphify --help
~~~

Build a local code graph:

~~~powershell
pnpm graph:extract
~~~

The graph is written under graphify-out/, which is ignored by Git. The workspace-root .mcp.json launches graphify-mcp with graphify-out/graph.json and reads this local graph. No Graphify Cloud account is required for this local workflow.

If PowerShell cannot find graphify or graphify-mcp, run uv tool update-shell, restart VS Code and open a fresh terminal.

**Optional hosted alternative:** install the Graphify MCP Marketplace extension and index the GitHub repository in your Graphify workspace. This provides a hosted graph and cross-session/team features. It is separate from the local CLI; do not enable both connections under duplicate names. Review Graphify's data handling and plan before indexing private source code.

## 4. MCP connections

The repository includes a portable Copilot MCP configuration in the workspace-root .mcp.json. Current VS Code/Copilot sessions read the mcpServers format there; do not add new servers to the deprecated .vscode/mcp.json editor-managed format.

| Server | Purpose | Connection |
|---|---|---|
| graphifyLocal | Local code graph, callers, dependencies and impact | Local stdio process; graph must exist first |
| supabaseLocal | Inspect local database and migrations | Local Supabase MCP at 127.0.0.1:54321 |
| supabaseCloudReadOnly | Inspect linked cloud Supabase projects | Official hosted MCP, read-only |
| vercel | Inspect Vercel projects, deployments and logs | Official hosted MCP with OAuth |

In VS Code, use **Chat: Open Customizations → MCP Servers** in the Copilot harness. The workspace-root .mcp.json destination is currently gated by the experimental setting chat.mcp.workspaceRootConfig.enabled; enable that setting if VS Code does not offer the workspace file. Authenticate Vercel in the browser when prompted. Supabase local MCP becomes available after pnpm db:start. Build graphify-out/graph.json before starting graphifyLocal.

The hosted Supabase MCP server is configured read-only by default. Do not remove that restriction until a specific, reviewed migration requires a cloud write and the intended project/environment is confirmed.

Never put API keys, database passwords, OAuth tokens, Vercel tokens or Supabase secret keys in the MCP configuration. Providers handle authentication through their supported sign-in flows.

## 5. Start the applications

From the repository root:

~~~powershell
pnpm dev:customer
pnpm dev:partner
pnpm dev:driver
pnpm dev:admin
pnpm dev:web
pnpm dev:api
~~~

Local URLs:

- HOP KUPAC: http://localhost:3000
- HOP PARTNER: http://localhost:3001
- HOP DRIVER: http://localhost:3002
- HOP ADMIN: http://localhost:3003
- HOP WEB: http://localhost:3004
- HOP API: http://localhost:3005
- API health: http://localhost:3005/api/v1/health

## 6. Database workflow

~~~powershell
pnpm db:start
pnpm db:reset
pnpm db:types
~~~

- Edit schema only through new SQL migration files in supabase/migrations.
- Run pnpm db:reset after editing a migration to recreate the local database and apply migrations/seed data.
- Generate TypeScript database types after the schema has been applied locally.
- Review the diff and tests before any remote push.
- Use separate Supabase projects for staging and production.

The initial migration is deliberately limited to identity, partner tenant access and delivery addresses. Do not build frontend features against tables that do not exist yet.

## 7. Quality commands

~~~powershell
pnpm typecheck
pnpm build
pnpm graph:extract
~~~

Run the commands relevant to the change and report any command not executed. Never claim a remote provider connection or deployment succeeded unless it was actually verified.
