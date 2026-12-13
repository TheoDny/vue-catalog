---
title: Session add must write the cart query cache for the header badge
author: Theo
date: 2026-12-03
branch: feature/cart-header-badge
id: l-28c36ebe
scope: repo
status: active
src: agent
touches:
  - docs/plans/plan-cart.md
  - src/composables/useAddToCart.test.ts
  - src/composables/useAddToCart.ts
  - src/main.ts
---

## Decided
- After a session add, write the returned cart onto Vue Query key `['cart']` so the storefront header badge updates immediately. Guest adds still only touch Pinia `itemCount`, which the layout already reads.

## Tried and ruled out
- Waiting for StorefrontLayout to remount and refetch: catalog add does not remount the wrapping layout, so the badge stayed stale until a later navigation.

## Watch out
- Each storefront page wraps its own StorefrontLayout; the badge is only live if the `['cart']` cache is updated, not if a sibling page already fetched it.
