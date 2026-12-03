---
title: Screen dialogs live in domain components not views
author: Theo
date: 2026-12-03
branch: develop
id: l-28e1396d
scope: repo
status: active
src: agent
touches:
  - docs/plans/plan-checkout.md
  - docs/plans/plan-customer-account.md
  - docs/plans/plan-global.md
  - docs/plans/plan-invitations-roles-vat.md
  - docs/plans/plan-suppliers-categories.md
  - src/views/account/address/AddressesView.vue
  - src/views/checkout/CheckoutPreviewView.vue
  - src/views/staff/invitation/StaffInvitationsView.vue
  - src/views/staff/supplier/StaffSupplierDetailView.vue
  - src/views/staff/supplier/StaffSuppliersView.vue
---

## Decided
- Screen Dialog markup lives in its own Vue file next to the domain (`src/components/staff/<domain>/`, plus account/checkout). The view only toggles open and refetches on `saved`, so list pages stay smaller.

## Tried and ruled out
- Leaving Dialog JSX in the staff views: those files were already large (invitations, VAT, suppliers) and mixed list UI with form submit.
- One generic form-dialog wrapper: copy, fields, and mutations differ per screen; dedicated components stay closer to StaffPhotoCropDialog.

## Watch out
- ConfirmActionDialog stays the shared confirm host; do not extract those into per-screen files.
- Checkout add-address is a separate dialog from account AddressEditDialog (add-only, no default checkbox).

In the code:
- StaffInvitationCreateDialog, StaffVatCreate/Rename/PercentDialog, StaffSupplierCreateDialog, StaffSupplierLinkProductsDialog, AddressEditDialog, CheckoutAddAddressDialog
