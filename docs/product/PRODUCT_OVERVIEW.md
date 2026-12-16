# Product Overview

## Purpose

HOP Donesi is a delivery-only digital platform connecting customers, restaurants, shops and drivers. HOP CLUB is the brand and shared visual system used across the product.

The platform coordinates discovery, ordering, partner preparation, driver delivery, customer subscriptions, payments and partner settlements.

## Product surfaces

### HOP KUPAC
Customer registration, address management, partner discovery, product browsing, multi-partner basket, checkout, subscriptions, payment selection and order tracking.

### HOP PARTNER
One application for restaurants and shops. Partners manage their profile, hours, catalogue, availability and incoming suborders. Capabilities can vary by partner category without creating separate apps.

### HOP DRIVER
Driver queue, order acceptance, collection and delivery workflow, navigation, route suggestions and delivery confirmation. Initial operations assume one driver, while the model must support more drivers later.

### HOP ADMIN
Central operations for customers, partners, driver access, orders, exceptions, subscriptions, configuration, support, payment reconciliation, finance, settlements and reporting.

### HOP WEB
Public-facing website, product information, discovery/entry points and support information. It is not a second admin or partner application.

## Initial operating footprint

Launch coverage is Travnik and surrounding settlements in Biljanska Dolina. Store service areas as configurable geographic coverage and distance rules; do not hardcode a single radius.

## Commercial model

Customers subscribe to START, PLUS or PREMIUM. Package benefits include a defined allowance of eligible deliveries, with additional deliveries charged according to configured package and distance rules. Package quantities, prices, distance bands, renewal rules and tax treatment require explicit approval.

The three-day trial is browsing-only. It does not enable ordering or delivery.

The customer does not pay a partner commission as a separate checkout fee. Partner commission is a separate business-to-business obligation under the partner agreement. Any percentage in examples is illustrative until approved and configured.

## Payment and settlement

Selected order payment methods are cash on delivery and AirCash. Do not assume these order methods also settle subscription charges; subscription billing is a separate decision.

Partner finance must support periodic settlements by agreement and provide an auditable view of amounts owed in both directions.

## Scope discipline

Build shared platform foundations once. Do not duplicate order, subscription, payment or delivery rules in each interface. Defer microservices and speculative complexity until scale or team boundaries demonstrate a need.
