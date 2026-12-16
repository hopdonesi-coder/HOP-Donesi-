# Environments and Secrets

## Environments

- Local: developer workstation; synthetic data only.
- Staging: production-like integration environment; test credentials and non-production data.
- Production: real customer and partner operations; tightly restricted access.

Do not share production secrets with local or staging environments.

## Configuration

- Commit safe variable names and empty/example values only.
- Keep environment-specific values outside source control.
- Use the cloud provider's secret manager for production credentials.
- Rotate credentials after exposure or access changes.
- Document required variables in the app or integration that consumes them.

## Data handling

Use synthetic or anonymized data outside production. Never export customer addresses, phone numbers, payment records or partner statements into test fixtures.

## Backups

Define backup frequency, retention, encryption, restore objectives and restore testing before launch. A backup is not reliable until a restore has been tested.
