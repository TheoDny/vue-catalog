---
title: Staff profile and logout sit in the top-right header like the storefront
author: Theo
date: 2026-12-03
branch: develop
id: l-7ce6a801
scope: repo
status: active
src: agent
touches:
  - docs/plans/plan-staff-workspace.md
  - src/components/storefront/DeptNav.vue
  - src/layouts/StaffLayout.vue
  - src/layouts/StorefrontChrome.vue
  - src/lib/staff/profile/staffProfile.ts
---

## Decided
- Staff identity and Log out live in the top-right content header, matching the storefront (avatar + first name, icon Log out). Avatar links to /staff/profile.

## Tried and ruled out
- Keeping avatar, name, role, and Log out in the sidebar footer as the mockup specified: the user asked for the storefront header pattern instead.
- An account dropdown in the header: the shared menu is translucent and unreadable over staff chrome.

## Watch out
- Copy that still says "sidebar Log out" (sessions, profile) is about ending the current session, not the control's location.

In the code:
- src/layouts/StaffLayout.vue header
- src/layouts/StorefrontChrome.vue (same avatar + logout control)
