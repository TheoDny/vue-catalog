---
title: Staff PATCH version 0 is valid JPA lock
author: Theo
date: 2026-12-12
branch: feature/category-edit-version-zero
id: l-ec2d4d5c
scope: repo
status: active
src: agent
touches:
  - src/components/staff/vat/StaffVatPercentDialog.vue
  - src/components/staff/vat/StaffVatRenameDialog.vue
  - src/lib/staff/_shared/staffRecord.test.ts
  - src/lib/staff/_shared/staffRecord.ts
  - src/views/staff/category/StaffCategoriesView.vue
  - src/views/staff/homepage/StaffHomepageView.vue
  - src/views/staff/product/StaffProductFormView.vue
  - src/views/staff/role/StaffRolesView.vue
  - src/views/staff/supplier/StaffSupplierDetailView.vue
---

## Decided
- Staff optimistic-lock `version` from JPA starts at 0. Treat 0 as a real value and send it on PATCH. Use `staffVersion(row)`, never `staffNum(row, 'version') || 1`.

## Tried and ruled out
- Assuming a missing version should default to 1: `0` is falsy in JS, so every never-updated category (and the same pattern on products, VAT, suppliers, roles, homepage) sent `version: 1` against DB `0` and got `VERSION_CONFLICT` ("This record changed since you opened it").
- Fixing only the Spring `StaffCategoryService.patch` comparison: the backend check is correct; the UI was the one that mutated 0 into 1.

## Watch out
- `staffNum` defaulting to 0 is fine for counts; it is not safe to then `|| 1` for lock versions.
- Restock already defaulted version to 0; keep category/product/staff patches aligned with that.

In the code:
- `src/lib/staff/_shared/staffRecord.ts` `staffVersion`
- `src/views/staff/category/StaffCategoriesView.vue` `selectNode` / PATCH body
- `StaffCategoryService.patch` compares `request.version()` to `category.getVersion()`
