---
title: Restock draft current stock comes from catalog products not the supplier DTO
author: Theo
date: 2026-12-04
branch: develop
id: l-9d2eb219
scope: repo
status: active
src: agent
touches:
  - src/lib/staff/restock/restockDisplay.test.ts
  - src/lib/staff/restock/restockDisplay.ts
  - src/views/staff/restock/StaffRestockDetailView.vue
---

## Decided
- Restock draft CURRENT STOCK is live on-hand from catalog product rows, not from GET /staff/suppliers/{id} products[].
- Overlay those rows with mergeSupplierProducts + GET /staff/products?supplier= (same as supplier detail). Read stockQuantity, then stock.

## Tried and ruled out
- Reading stockQuantity/currentStock only from the supplier DTO or restock line snapshot: both omit on-hand, so the column stayed 0 even when stock existed.

## Watch out
- Do not import supplier helpers into restockDisplay: staffSupplierDetail already imports staffDateTime from restockDisplay (cycle).

In the code:
- StaffRestockDetailView coverage query + mergeSupplierProducts
- restockProductMeta in restockDisplay
