# Security Policy

HOP Donesi handles accounts, delivery addresses, orders, payments and partner financial data. Security is a product requirement.

## Reporting a vulnerability

Do not publish credentials, customer data, payment details or exploitable vulnerabilities in a public issue. Use GitHub private vulnerability reporting when enabled, or contact the repository owner privately.

## Minimum requirements

- Enforce authentication and authorization server-side on every protected operation.
- Apply role- and resource-based checks for customers, partners, drivers and administrators.
- Prevent one partner from accessing another partner's catalogue, orders or financial records.
- Store secrets in deployment secret management; rotate exposed credentials immediately.
- Verify payment-provider callbacks and make them idempotent.
- Minimize and protect personal data, especially delivery addresses and contact details.
- Audit sensitive administrative and financial actions.
- Never log passwords, tokens, payment credentials or unnecessary personal data.
- Define backup, restore and incident-response procedures before production launch.

Review privacy, consumer, tax and payment compliance requirements for Bosnia and Herzegovina and any other operating jurisdiction before launch.
