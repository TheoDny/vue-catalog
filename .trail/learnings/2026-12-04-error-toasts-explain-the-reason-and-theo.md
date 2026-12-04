---
title: Error toasts explain the reason and the next step
author: Theo
date: 2026-12-04
branch: feature/action-toasts
id: l-740297f3
scope: repo
status: active
src: agent
touches:
  - docs/plans/plan-shared-states.md
  - src/components/ui/sonner/Sonner.vue
  - src/lib/toasts.test.ts
  - src/lib/toasts.ts
---

## Decided
- Error toasts use a title (the action that failed) plus `failureCopy`: why it failed and what to do next. Known API codes (`VERSION_CONFLICT`, `INVALID_CREDENTIALS`, `EMAIL_TAKEN`, `CURRENT_SESSION`, …) map to recovery lines.
- The toaster uses vue-sonner `richColors`, a close button, 6 s success / 8 s error, and catalog green/red surfaces.

## Tried and ruled out
- Showing only `ApiError.message` as the toast body: it named the cause but not the recovery (refresh, log in, pick another email).

## Watch out
- Keep `toastFailure(cause, fallback)` at call sites; do not duplicate reason copy in each view.

In the code:
- src/lib/toasts.ts (`failureCopy`, `toastFailure`, `toastSuccess` hints)
- src/components/ui/sonner/Sonner.vue (`rich-colors`, `--success-bg`, `--error-bg`)
