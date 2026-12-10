# Implementation plan: loading, empty, errors, confirmations, mobile overlays

Cross-cutting UI used by every frontend plan. Implement as shared Vue components, not one-off copies. Prefer **shadcn-vue** (`src/components/ui/`): Skeleton, Alert, Button, Dialog / AlertDialog, Sheet, Sonner. See [plan-global.md](plan-global.md) Visual rules.

---

## Traceability

| Kind | Location |
| --- | --- |
| Git | [git-workflow.md](../git-workflow.md) |
| Spec | §18.3, §21, §22 |
| Visuals | `states-loading-empty-desktop.html`, `states-errors-access-desktop.html`, `states-confirmations-feedback-desktop.html`, `states-mobile-overlays.html` |
| Toasts | shadcn-vue Sonner ([dependencies.md](../dependencies.md)) |

---

## Git branches

Work in **vue-catalog**. Follow [git-workflow.md](../git-workflow.md): update `develop`, create one `feature/<short-name>` branch per change, Conventional Commits on that branch only, merge `--no-ff` into `develop`, then delete the feature branch. Do not start from `master`/`main` and do not reuse a branch for a different change.

| Sub-feature | Branch to create from `develop` |
| --- | --- |
| A — Loading and empty | `feature/ui-loading-empty` |
| B — Errors and access | `feature/ui-errors-access` |
| C — Confirmations and feedback | `feature/ui-confirmations` |
| D — Mobile overlays | `feature/ui-mobile-overlays` |

Create with `git checkout -b <branch> develop` after `git checkout develop && git pull`.

## Tests (this plan)

Write tests on the **same feature branch** as the UI. Use **Vitest** and **Vue Test Utils** for the shared state components. **Do not** add Playwright, Cypress, or other browser E2E.

---

## Sub-feature A — Loading and empty

**Visual:** `states-loading-empty-desktop.html`

1. List pages: skeleton matching table/card layout, then either data or **specific** empty copy + next action.
2. Required empty cases (§21) and owning screens:

| Case | Screen plan |
| --- | --- |
| Empty catalog result | [plan-storefront.md](plan-storefront.md) |
| Empty cart | [plan-cart.md](plan-cart.md) |
| No Customer addresses | [plan-customer-account.md](plan-customer-account.md) |
| No current / past orders | [plan-customer-account.md](plan-customer-account.md) |
| No stock movements | [plan-staff-products.md](plan-staff-products.md) |
| No restocks | [plan-restocks.md](plan-restocks.md) |
| No linked supplier | [plan-suppliers-categories.md](plan-suppliers-categories.md) |
| No displayable Our selections | [plan-storefront.md](plan-storefront.md) / [plan-homepage.md](plan-homepage.md) |

### LoadingButton

Async actions (checkout confirm, pay, cancel) use `LoadingButton` — shadcn-vue `Button` plus `Spinner` (`data-icon="inline-start"`). `loading` disables the control; do not add `isLoading` to `Button`.

### Tests

1. Skeleton component accepts a layout variant (table vs cards).
2. Empty-state component requires specific copy + a next-action slot (no generic “nothing here”).
3. `LoadingButton` shows `Spinner` and is disabled while `loading` is true; the slot label stays.

---

## Sub-feature B — Errors and access

**Visual:** `states-errors-access-desktop.html`

| State | When | Recovery |
| --- | --- | --- |
| **403 Access denied** | Wrong role | **Go to allowed area** — no protected data |
| **404** | Hidden product, bad token, unknown id that must look unknown | **Return home** / **Open catalog** |
| **Session expired** | `401` | **Go to login** |
| **DATA CHANGED** | `409` `VERSION_CONFLICT` | Reload form |
| Expired invitation | Auth GET invitation | [plan-auth.md](plan-auth.md) |
| Expired password-reset | Reset confirm 404 | [plan-auth.md](plan-auth.md) |
| Expired/unknown Guest PREORDER | Unpaid token 404 | [plan-checkout.md](plan-checkout.md) |
| Forbidden staff action | Staff POST 403/409 | [plan-staff-workspace.md](plan-staff-workspace.md) |

Access denial must not expose private order, account, or staff data (§21).

### Tests

1. 403 / 404 / 401 cards render the mockup recovery CTA only (no extra payload fields).
2. `VERSION_CONFLICT` maps to DATA CHANGED copy.
3. Props never render order/account/staff details on access-denied.

---

## Sub-feature C — Confirmations and feedback

**Visual:** `states-confirmations-feedback-desktop.html`  
**Spec:** §18.3 for staff status changes

### Generic confirmation (`confirm()`)

Use `confirm()` from `@/lib/confirm` for yes/no prompts (like `window.confirm`). `App.vue` mounts `ConfirmDialogHost`. Title defaults to **Are you sure?**; omit `description` to skip that element. Optional `confirmLabel` / `cancelLabel` replace **Confirm** / **Cancel**. Staff status changes still use `ConfirmActionDialog` (five checklist facts).

### Modal confirmations (staff)

Before start-preparation, dispatch, mark-delivered, cancel PLACED, Admin cancel PREORDER:

1. Current state.
2. Resulting state.
3. Whether an email will be sent.
4. Whether stock will change.
5. Whether the action is irreversible.

Admin PREORDER cancel must say the order will be **permanently erased** (§12.4).

### Toasts (`src/lib/toasts.ts`)

Mutations that change data show a Sonner toast (`richColors`, close button, 6 s auto-dismiss). Success copy is a named kind (`toastSuccess`) plus an optional hint. Failures call `toastFailure(cause, fallback)`: the title names the action, the description is `failureCopy` (why it failed, then what to do). Known API codes (`VERSION_CONFLICT`, `INVALID_CREDENTIALS`, `EMAIL_TAKEN`, …) map to recovery lines; otherwise the API `message` is used. Cart merge still uses `toastAdjustments`. `Sonner.vue` must import `vue-sonner/style.css` or the toaster stays `position: static` and the toast collapses.

Staff invitations, products, restocks, sale-order steps, categories, suppliers, roles, VAT create/edit, and staff/customer profile, password, and session revoke use specific kinds instead of generic **Saved.**

### Tests

1. Confirmation dialog requires the five checklist facts as props (current, resulting, email, stock, irreversible).
2. Admin PREORDER cancel variant includes **permanently erased**.
3. Toast helper maps known adjustment/success types to Sonner calls, and `toastFailure` shows reason plus recovery (`VERSION_CONFLICT` → refresh).

---

## Sub-feature D — Mobile overlays

**Visual:** `states-mobile-overlays.html`

Use for catalog filters, department nav, address form sheet, cart selection on small viewports matching public/customer `*-mobile.html` mockups.

### Tests

1. Overlay/sheet component can host filters, nav, address form, and cart selection slots.
2. Open/close emits are unit-tested (no visual regression / Playwright).

---

## Done when

- Every list in §21 has a dedicated empty view.
- 403/404/401 match the error mockup copy.
- Staff irreversible actions always use the confirmation checklist.
- Vitest coverage for each sub-feature above passes (no Playwright).
