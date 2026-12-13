---
title: Storefront pages wrap StorefrontLayout like staff wraps StaffLayout
author: Theo
date: 2026-12-03
branch: develop
id: l-98e635da
scope: repo
status: active
src: agent
touches:
  - docs/plans/plan-staff-workspace.md
  - docs/plans/plan-storefront.md
  - src/components/storefront/DeptNav.vue
  - src/layouts/AccountLayout.vue
  - src/layouts/StaffLayout.vue
  - src/layouts/StorefrontLayout.vue
  - src/lib/staff/profile/staffProfile.ts
  - src/views/checkout/CheckoutPreviewView.vue
  - src/views/checkout/ConfirmPreorderView.vue
  - src/views/checkout/OrderAccessView.vue
---

## Decided
- Storefront pages wrap StorefrontLayout because StaffLayout is a wrapping component with a default slot, not a header fragment. The user asked the storefront shell to work the same way so views own only page content.

## Tried and ruled out
- Nested Vue Router parent + RouterView: that would remount less, but StaffLayout is not wired that way, so a different pattern would split how layouts work in this repo.

## Watch out
- Staff homepage preview still uses StorefrontLayout with desktop and preview; otherwise the preview would grow to a full min-h-svh page inside the staff frame.

In the code:
- src/layouts/StorefrontLayout.vue
- AccountLayout nests StorefrontLayout
