---
title: Staff and profile mutations use specific success toasts and API failure toasts
author: Theo
date: 2026-12-04
branch: feature/action-toasts
id: l-3a0e42d7
scope: repo
status: active
src: agent
touches:
  - docs/plans/plan-shared-states.md
  - src/components/account/SessionList.vue
  - src/components/staff/StaffPhotoCropDialog.vue
  - src/components/staff/invitation/StaffInvitationCreateDialog.vue
  - src/components/staff/supplier/StaffSupplierCreateDialog.vue
  - src/components/staff/supplier/StaffSupplierLinkProductsDialog.vue
  - src/components/staff/vat/StaffVatCreateDialog.vue
  - src/components/staff/vat/StaffVatPercentDialog.vue
  - src/components/staff/vat/StaffVatRenameDialog.vue
  - src/lib/toasts.test.ts
---

## Decided
- Staff and account mutations use named `toastSuccess` kinds (not generic "Saved.") and `toastFailure(cause, fallback)` so Sonner shows the API message when present.
- Inline form errors stay; the toast is the shared success/failure signal for the listed staff and profile actions.

## Tried and ruled out
- Keeping every mutation on `toastSuccess('saved')`: the copy did not name the action, and failures were almost never toasted (only restock send).
- A second toast library: Sonner is already the project toaster.

## Watch out
- Homepage, addresses, customer order pay/cancel, VAT activate/deactivate/delete, and category delete success still use generic `saved` or no success toast until confirmed.
- Forms that already show inline errors now also toast the same failure; do not drop the inline field unless the dialog closes.

In the code:
- src/lib/toasts.ts (`toastSuccess`, `toastFailure`)
- staff invitation, product, restock, order, category, supplier, role, VAT dialogs/views
- src/views/account/profile/InformationView.vue
- src/views/staff/profile/StaffProfileView.vue
- src/components/account/SessionList.vue
