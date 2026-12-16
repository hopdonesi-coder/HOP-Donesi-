# HOP Worker

Background processing application. It may run as a separate deployment while sharing the API's domain/application modules.

Potential job groups: notification delivery, payment reconciliation, scheduled subscription actions, settlement preparation, route recalculation and data-retention tasks.

All jobs must be idempotent, retry-safe, observable and bounded. A job must call the same domain/application services used by synchronous API workflows instead of reimplementing business rules.
