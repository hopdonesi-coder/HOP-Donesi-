# Integration Adapters

Isolate external services behind provider adapters. Initial integration candidates include AirCash, maps/routing, notification delivery and monitoring.

Each adapter must define authentication, timeouts, retries, idempotency, error mapping, observability, sandbox/test strategy and provider-specific data handling. Do not let provider SDK types leak into product domain contracts.
