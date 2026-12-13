---
title: Order snapshot reads nested address not staffStr on the object
author: Theo
date: 2026-12-10
branch: feature/order-snapshot-address
id: l-546f4afe
scope: repo
status: active
src: agent
touches:
  - src/components/account/OrderSnapshot.vue
  - src/lib/checkout/pendingContact.test.ts
  - src/lib/checkout/pendingContact.ts
  - src/views/checkout/OrderAccessView.vue
---

## Decided
- Shopper order detail (account and `/orders/:token`) reads frozen address and delivery status from nested `address` / `delivery` objects via `pendingContact` and `shopperDeliveryStatus`.

## Tried and ruled out
- Printing `staffStr(row, 'address')` on OrderSnapshot: `address` is an object, so the page showed `[object Object]` after pay.

## Watch out
- Do not stringify nested JSON fields with `staffStr`. Guest pay detail and Customer order detail share OrderSnapshot.

In the code:
- src/components/account/OrderSnapshot.vue
- src/lib/checkout/pendingContact.ts (`pendingContact`, `shopperDeliveryStatus`)
