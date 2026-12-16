# ADR-0003: Technology Baseline

- Status: Proposed; not yet approved
- Date: 2026-12-16

## Context

A durable repository structure is required now, but programming language, frontend frameworks, backend framework, database platform, cloud services and deployment model must not be silently inferred from folder names.

## Recommended baseline for evaluation

Evaluate a TypeScript-centered stack with:
- a workspace-aware package manager and monorepo task runner;
- web apps sharing typed contracts and design tokens;
- a mobile-capable approach for customer/driver experiences where native device capabilities justify it;
- a modular backend API and background worker;
- PostgreSQL, with PostGIS evaluated for service zones and routing;
- automated unit, integration and end-to-end testing;
- containerized local development and the selected cloud direction documented separately.

This is a recommendation for review, not an implemented or approved technology selection.

## Approval checklist

Compare options against:
1. Solo-developer productivity on Windows 10.
2. Customer and driver mobile requirements.
3. Partner/admin responsive web requirements.
4. AirCash integration feasibility and SDK support.
5. Geospatial coverage and route calculation.
6. Deployment, managed database, backups and operating cost.
7. Testing, security updates and maintainability.

Record final choices and rejected alternatives in this ADR or superseding ADRs. Do not commit framework-specific setup files until the baseline is approved.
