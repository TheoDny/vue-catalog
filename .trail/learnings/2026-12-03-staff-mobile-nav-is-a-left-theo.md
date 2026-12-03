---
title: Staff mobile nav is a left sheet not a stacked sidebar
author: Theo
date: 2026-12-03
branch: feature/staff-mobile-nav
id: l-ab96b189
scope: repo
status: active
src: agent
touches:
  - docs/plans/plan-global.md
  - docs/plans/plan-staff-workspace.md
  - src/layouts/StaffLayout.vue
  - src/lib/staff/_shared/staffViewport.test.ts
  - src/lib/staff/_shared/staffViewport.ts
---

## Decided
- Below 768px, staff chrome hides the persistent aside and opens the same nav in a left Sheet from a header hamburger. The page (stock, restocks, profile, …) stays on screen.
- Profile and Log out stay in the top-right header on every width.

## Tried and ruled out
- Stacking the full sidebar above content (`flex-col` + full-width aside): the user said it was unusable because navigation filled the screen.
- Rewriting StaffLayout onto shadcn SidebarProvider: desktop chrome already matched the mockup; only the narrow viewport needed a drawer.

## Watch out
- Do not add staff-only mobile routes. Sheet links are the same `visibleNav` items as the desktop aside.

In the code:
- src/layouts/StaffLayout.vue
- src/components/staff/StaffWorkspaceNav.vue
- src/lib/staff/_shared/staffViewport.ts (md = 768)
