# Dependency versioning and update policy

## Locked toolchain

- Node.js is pinned by `.node-version` (currently `22.16.0`).
- pnpm is pinned by the root `package.json` (`pnpm@12.0.0`).
- The root `pnpm-lock.yaml` is the canonical resolved dependency graph for all workspaces.
- CI must install with `pnpm install --frozen-lockfile`. CI must never silently rewrite the lockfile.

## Adding dependencies

- Add dependencies from the repository root with pnpm so the shared workspace lockfile remains authoritative.
- `.npmrc` enables `save-exact=true`; new package declarations must not use `latest`, wildcards, Git branch references, or unreviewed URL tarballs.
- Prefer an existing workspace package over introducing a duplicate utility.
- Internal packages must use the `workspace:` protocol.
- Do not add direct dependencies from one app to another app.
- Do not add dependencies to shared packages that point to an application.

## Updating dependencies

1. Update only the intended package(s) with pnpm.
2. Review the manifest and lockfile diff together.
3. Run typecheck, tests, build, architecture checks, and the production dependency audit.
4. Record breaking changes and required migration work in the relevant ADR or technical context.
5. Commit manifest and lockfile changes together.

## CI enforcement

- Frozen lockfile install is mandatory for verification and security audit jobs.
- `pnpm audit --prod --audit-level=high` blocks high and critical production dependency advisories.
- `engine-strict=true` rejects packages whose declared Node.js engine range is incompatible with the pinned runtime.
- Peer dependency auto-install remains enabled and strict peer enforcement remains disabled until the workspace dependency graph is deliberately normalized.

## Prohibited shortcuts

- Never delete or regenerate the lockfile as a routine fix.
- Never bypass frozen-lockfile errors with `--no-frozen-lockfile` in CI.
- Never update all dependencies as part of an unrelated feature change.
- Never merge the rebuild branch into `main` without separate explicit approval.
