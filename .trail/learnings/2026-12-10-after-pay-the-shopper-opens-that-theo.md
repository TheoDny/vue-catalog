---
title: After pay the shopper opens that order detail not catalog
author: Theo
date: 2026-12-10
branch: feature/pay-redirect-order-detail
id: l-f5f19a1b
scope: repo
status: active
src: agent
touches:
  - docs/FUNCTIONAL_SPECIFICATION.md
  - docs/plans/plan-checkout.md
  - docs/plans/plan-customer-account.md
  - src/lib/checkout/orderPay.test.ts
  - src/views/account/order/OrderDetailView.vue
  - src/views/checkout/PendingPreorderView.vue
---

## Decided
- After a successful pay, the shopper is sent to that order's detail: Customer `/account/orders/:id`, Guest `/orders/:token` from pay `accessToken`. Catalog is not a pay-success destination.

## Tried and ruled out
- Guest pay falling back to `/catalog` when `accessToken` was missing: the API omitted the field, so every guest pay left the order.

## Watch out
- Guest pay JSON must include `accessToken` (java-spring-catalog). Do not reuse the unpaid token on `/orders/:token`.

In the code:
- src/lib/checkout/paidOrderPath.ts
- PendingPreorderView.vue pay
- OrderDetailView.vue pay
