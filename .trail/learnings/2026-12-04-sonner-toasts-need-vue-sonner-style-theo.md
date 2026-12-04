---
title: Sonner toasts need vue-sonner style.css or they collapse
author: Theo
date: 2026-12-04
branch: feature/action-toasts
id: l-74bf5543
scope: repo
status: active
src: agent
touches:
  - docs/plans/plan-shared-states.md
  - src/components/ui/sonner/Sonner.vue
---

## Decided
- Import `vue-sonner/style.css` in `Sonner.vue`. Without it the toaster stays `position: static` and height 0, so success toasts show as a thin green sliver instead of a card.

## Tried and ruled out
- Treating missing copy as the display bug: `toast.success` was firing; only the default Sonner layout CSS was absent.

## Watch out
- A Vue SFC that wraps `Toaster` still needs the CSS import. HMR of the wrapper is enough; no second toast library.

In the code:
- src/components/ui/sonner/Sonner.vue (`import 'vue-sonner/style.css'`)
- vue-sonner README Usage for Vue 3
