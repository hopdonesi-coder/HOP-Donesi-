# HOP API

The API is the authoritative boundary for identity, authorization, business rules, order workflows, subscription entitlements, payment state and financial records.

Implement it as a modular monolith. Organize source by business capability rather than global technical folders.

Expected internal modules: identity-access, customers, partners, catalogue, basket-checkout, orders, subscriptions, payments, delivery-dispatch, routing, finance-settlements, notifications, administration and audit.

The framework and source conventions will be added after ADR-0003 is approved.
