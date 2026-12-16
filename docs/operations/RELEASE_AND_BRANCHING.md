# Release and Branching

## Branch model

- main is the protected integration/release branch.
- Work happens in short-lived feature, fix, docs or chore branches.
- Merge through pull requests once required checks are configured.
- Avoid long-running branches and direct production hotfixes without follow-up integration.

## Versioning

Use independent app/package versions only if deployment or consumption requires them. Otherwise coordinate releases under one product release identifier and record the deployed commit SHA for each environment.

## Release checklist

- Relevant tests, type checks, linting and builds pass.
- Database migrations are reviewed and have a recovery plan.
- API contract changes are compatible or explicitly versioned.
- Payment and financial workflows have regression coverage.
- Feature flags/configuration are checked for the target environment.
- Monitoring, backups and rollback/incident procedures are ready.
- Release notes and operator-facing changes are documented.

## CI status

A stack-specific CI workflow is deferred until language, package manager and test commands are approved. Add mandatory pull-request checks before production development accelerates.
