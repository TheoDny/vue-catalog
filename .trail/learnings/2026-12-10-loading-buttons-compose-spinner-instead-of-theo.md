---
title: Loading buttons compose Spinner instead of isLoading on Button
author: Theo
date: 2026-12-10
branch: feature/loading-button
id: l-99f72702
scope: repo
status: active
src: agent
touches:
  - docs/plans/plan-shared-states.md
  - src/components/ui/button/index.ts
---

## Decided
- Async CTAs use a LoadingButton that composes shadcn-vue Button plus Spinner with data-icon="inline-start" and disabled while loading. Button itself stays without isLoading/isPending.

## Tried and ruled out
- Adding isLoading or isPending on Button: shadcn-vue composition forbids it; loading is Spinner plus disabled.

## Watch out
- Import Button from Button.vue inside LoadingButton, not from the barrel, to avoid a circular export.

In the code:
- src/components/ui/spinner/ (shadcn-vue CLI)
- src/components/ui/button/LoadingButton.vue
- src/components/ui/button/index.ts
