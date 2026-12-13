---
title: "Staff checkout is blocked by the API, skip a second client guard"
author: Theo
date: 2026-12-03
branch: feature/review-bug-fixes
id: l-060f2ec4
scope: repo
status: active
src: agent
touches:
  - docs/plans/plan-account.md
  - docs/plans/plan-auth.md
  - docs/plans/plan-checkout.md
  - docs/plans/plan-customer-account.md
  - docs/plans/plan-homepage.md
  - docs/plans/plan-staff-orders.md
  - docs/plans/plan-staff-workspace.md
  - docs/plans/plan-storefront.md
  - src/api/client.test.ts
  - src/api/client.ts
---

## Decided
- Do not add a second session.isStaff guard inside confirm() on the confirm PREORDER page. The Spring API already rejects staff with EMAIL_IS_STAFF; the Vue button stays hidden via canConfirmPreorder.

## Tried and ruled out
- Mirroring the pending-pay client check in confirm(): the user asked not to duplicate the API block.

## Watch out
- DevTools can still call createPreorder; that is expected. Verify Spring keeps rejecting staff checkout.

In the code:
- src/views/checkout/ConfirmPreorderView.vue confirm() plus EMAIL_IS_STAFF banner
- canConfirmPreorder in src/lib/staff/_shared/staffCannotConfirm.ts
