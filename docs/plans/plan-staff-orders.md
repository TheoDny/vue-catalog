# Implementation plan: staff sale-order list, detail, fulfilment, cancellations

Backend: [plan-staff-orders.md](../../../java-spring-catalog/docs/plans/plan-staff-orders.md). Confirmations: [plan-shared-states.md](plan-shared-states.md). Shopper views: [plan-customer-account.md](plan-customer-account.md). Prefer **shadcn-vue** (`src/components/ui/`) for tables, buttons, and confirmation dialogs — see [plan-global.md](plan-global.md) Visual rules.

---

## Traceability

| Kind | Location |
| --- | --- |
| Git | [git-workflow.md](../git-workflow.md) |
| Spec | §12.2, §12.4, §12.9–12.10, §13, §18, §19, §23.1, §23.4 |
| API | `GET /staff/orders`, `GET /staff/orders/{id}`, start-preparation, dispatch, mark-delivered, cancel, Admin `POST /staff/preorders/{id}/cancel` |
| Visuals | `staff-orders-desktop.html`, `staff-order-detail-desktop.html`, `states-confirmations-feedback-desktop.html` |

Routes: `/staff/orders`, `/staff/orders/:orderId`.

---

## Git branches

Work in **vue-catalog**. Follow [git-workflow.md](../git-workflow.md): update `develop`, create one `feature/<short-name>` branch per change, Conventional Commits on that branch only, merge `--no-ff` into `develop`, then delete the feature branch. Do not start from `master`/`main` and do not reuse a branch for a different change.

| Sub-feature | Branch to create from `develop` |
| --- | --- |
| A — Order list | `feature/staff-orders-page` |
| B — Detail | `feature/staff-order-detail-page` |
| C — Advance fulfilment | `feature/staff-order-fulfilment-ui` |
| D — Cancel PLACED | `feature/staff-order-cancel-placed-ui` |
| E — Admin cancel PREORDER | `feature/staff-preorder-admin-cancel-ui` |

Create with `git checkout -b <branch> develop` after `git checkout develop && git pull`.

## Tests (this plan)

Write tests on the **same feature branch** as the UI. Use **Vitest** and **Vue Test Utils** for components; unit-test confirmation-checklist helpers and action-button mapping. Mock `fetch` / Vue Query. **Do not** add Playwright, Cypress, or other browser E2E.

---

## Sub-feature A — Order list

**Spec:** §18.1  
**Visual:** `staff-orders-desktop.html`

1. Search: order reference or shopper email (`q`).
2. Filters: sale-order `status` only (`PREORDER`, `PLACED`, …). No `deliveryStatus` or date-range query params.
3. Default newest first, page 50 (`page`).
4. Columns: reference, shopper email, created, sale status, delivery status, item count, TTC (delivery status from the **row payload**, not a list filter).
5. Include `PREORDER` rows. Employee/Manager: open detail **read-only** for those (no pay).

### Tests

1. Query builder: `q`, `status`, `page` (omit delivery/date filters).
2. `PREORDER` rows are listed; no Pay control on the list.

---

## Sub-feature B — Detail (read-only money)

**Spec:** §18.2  
**Visual:** `staff-order-detail-desktop.html`

1. Order + delivery references, statuses, full timelines.
2. Frozen lines and money (same Items and totals visual language). Missing `lineVat` is `(lineTtc or lineTotalTtc) - lineHt`; stored `0` is valid.
3. Shopper email, address snapshot, cancellation motive.
4. Staff actors and timestamps.
5. **Only** buttons in `actions[]`. Never a Pay control.

### Tests

1. Buttons rendered ⊆ `actions[]`; Pay is never present.
2. Frozen money/lines/email/address are read-only.

---

## Sub-feature C — Advance fulfilment

Buttons enabled from `actions`:

| Action | API | Resulting pair |
| --- | --- | --- |
| Start preparation | `POST /staff/orders/{id}/start-preparation` (empty body) | PREPARING / PREPARING |
| Dispatch | `POST /staff/orders/{id}/dispatch` (empty body) | SHIPPED / IN_TRANSIT |
| Mark delivered | `POST /staff/orders/{id}/mark-delivered` (empty body) | DELIVERED / DELIVERED |

Each opens confirmation: current → resulting, email **will** be sent, stock **will not** change, irreversible. No skipping.

### Tests

1. Each action’s confirm checklist: current → resulting, email sent, stock unchanged, irreversible.
2. Buttons missing from `actions[]` are not shown (no skip).

---

## Sub-feature D — Cancel PLACED

Employee+: motive **required** 1–280. `POST /staff/orders/{id}/cancel` `{ motive }`. Confirmation: stock restored, email sent, order retained `CANCELLED`. Disable after PREPARING (`actions` won’t include it).

### Tests

1. Motive Zod 1–280; submit disabled until valid.
2. Confirm copy: stock restored, email sent, order retained.

---

## Sub-feature E — Admin cancel PREORDER

Show only if `CANCEL_PREORDER` in `actions` (Admin).

1. Required motive for the dialog.
2. Copy: order will be **permanently erased**; no email; stock released; lines **not** restored to a cart.
3. `POST /staff/preorders/{id}/cancel` `{ motive }` → navigate to list (`deleted: true`).

### Tests

1. Control present only when `CANCEL_PREORDER` is in `actions`.
2. Copy includes **permanently erased**, no email, no cart restore.
3. Success with `deleted: true` navigates to the list.

---

## Done when

- Employee cannot cancel PREORDER; Admin can with erase copy.
- Guest paid orders are visible here; there is no Guest tracking screen.
- Confirmation checklist matches §18.3.
- Vitest coverage for each sub-feature above passes (no Playwright).
