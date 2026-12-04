---
title: Product picker dialog is shared across supplier and restock
author: Theo
date: 2026-12-04
branch: feature/product-list-identity
id: l-2bacfcb5
scope: repo
status: active
src: agent
touches:
  - docs/plans/plan-suppliers-categories.md
  - src/components/staff/MultiFilterCombobox.test.ts
  - src/components/staff/MultiFilterCombobox.vue
  - src/components/staff/homepage/StaffHomepageSelectionsSection.vue
  - src/components/staff/supplier/StaffSupplierLinkProductsDialog.vue
  - src/lib/staff/product/staffProductIdentity.test.ts
  - src/lib/staff/product/staffProductIdentity.ts
  - src/lib/staff/supplier/staffSupplierDetail.ts
  - src/views/staff/homepage/StaffHomepageView.vue
  - src/views/staff/movement/StaffMovementsView.vue
---

StaffProductPickerDialog is the searchable multi-select catalog picker because supplier link and restock add both need the same thumbnail, brand, and checkbox list. Supplier edit submits PUT links; restock draft filters GET /staff/products?supplier= and appends local lines. Ruled out a second restock-only dialog: the UI is the same list with copy and submit injected, otherwise the two screens would drift. Do not keep StaffSupplierLinkProductsDialog.
