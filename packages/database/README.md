# Database

Owns database schema definitions, migrations, seed strategy and local development fixtures. The database is used by backend processes only; frontends must never depend on this package.

Plan for referential integrity, transaction boundaries, audit history, immutable order snapshots and financial ledger correctness. Use synthetic seed data only.
