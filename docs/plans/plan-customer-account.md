# Implementation plan: Customer dashboard, addresses, order list and detail

Profile/sessions: [plan-account.md](plan-account.md). Pending pay UI also: [plan-checkout.md](plan-checkout.md). Order-access token page included here. Prefer **shadcn-vue** (`src/components/ui/`) for nav, dialogs, sheets, tables, and forms — see [plan-global.md](plan-global.md) Visual rules.

Backend: [plan-customer-orders.md](../../../java-spring-catalog/docs/plans/plan-customer-orders.md).

---

## Traceability

| Kind | Location |
| --- | --- |
| Git | [git-workflow.md](../git-workflow.md) |
| Spec | §9.1, §13.6, §14, §20.1, §21 |
| API | `/account/overview`, `/account/addresses*`, `/account/orders*`, `GET /orders/access/{token}` |
| Visuals | `customer-dashboard-*.html`, `customer-addresses-*.html`, `customer-address-form-*.html`, `customer-orders-*.html`, `customer-order-detail-*.html` |

Routes: `/account`, `/account/addresses`, `/account/orders` (`?list=` or tabs), `/account/orders/:orderId`, `/orders/:token`.

---

## Git branches

Work in **vue-catalog**. Follow [git-workflow.md](../git-workflow.md): update `develop`, create one `feature/<short-name>` branch per change, Conventional Commits on that branch only, merge `--no-ff` into `develop`, then delete the feature branch. Do not start from `master`/`main` and do not reuse a branch for a different change.

| Sub-feature | Branch to create from `develop` |
| --- | --- |
| A — Dashboard | `feature/account-dashboard-page` |
| B — Delivery addresses | `feature/account-addresses-page` |
| C — My orders | `feature/account-orders-page` |
| D — Customer order detail | `feature/account-order-detail-page` |
| E — Email order-access page | `feature/order-access-page` |

Create with `git checkout -b <branch> develop` after `git checkout develop && git pull`.

## Tests (this plan)

Write tests on the **same feature branch** as the UI. Use **Vitest** and **Vue Test Utils** for components; unit-test composables and form schemas. Mock `fetch` / Vue Query. **Do not** add Playwright, Cypress, or other browser E2E.

---

## Sub-feature A — Dashboard

**Spec:** §14.1  
**Visuals:** `customer-dashboard-desktop.html`, `customer-dashboard-mobile.html`  
**API:** `GET /api/v1/account/overview`

### Steps

1. Greeting using `firstName`.
2. Current-order banner if `currentOrder`: Placed / Preparing / Shipped / Delivered progress (map `PREORDER` as unpaid current — show as pending payment, not delivery steps). Link to that order.
3. Default address from `defaultAddress` (or `null`) + route to Delivery addresses.
4. Shortcuts: Account information, Active sessions, My orders, Delivery addresses.
5. Recent-order card from `recentOrder` (singular): status, TTC, link to history. `null` if none.
6. **Do not** show coupons, gift cards, saved cards, favorites, refunds, reviews, Help, phone, carrier tracking.

### Tests

1. Greeting uses `firstName`.
2. `currentOrder` with `PREORDER` shows pending payment, not delivery steps.
3. Out-of-scope widgets (coupons, tracking, etc.) are not rendered.

---

## Sub-feature B — Delivery addresses

**Spec:** §9.1, §14.1  
**Visuals:** `customer-addresses-*.html`, `customer-address-form-*.html`

### Steps

1. `GET /account/addresses` `{ items }`. Empty: §21 empty + add CTA. List rows use `default` (boolean), not `defaultAddress`.
2. List: full name, lines, city, postal, **France**, default badge.
3. **Add** / **Edit** opens `AddressEditDialog` (desktop modal) or a sheet (mobile) — **no standalone address-form route**.
4. Create: `POST /account/addresses` `{ fullName, line1, line2, city, postalCode, country: "FR", defaultAddress }`. Edit: `PATCH .../{addressId}` same address fields + `version` (no `defaultAddress` on PATCH). Country label France disabled; send `"FR"`.
5. Set default: `POST /account/addresses/{addressId}/default`.
6. Delete: `DELETE /account/addresses/{addressId}` — block with API `DEFAULT_ADDRESS` / `LAST_ADDRESS` — show why.
7. Optimistic `version` on edit.

Checkout preview reuses this modal ([plan-checkout.md](plan-checkout.md)).

### Tests

1. Empty list uses the §21 empty state + add CTA.
2. Add/Edit opens a modal/sheet, not a standalone route.
3. `DEFAULT_ADDRESS` / `LAST_ADDRESS` delete errors are shown; country is France disabled.

---

## Sub-feature C — My orders (current / past)

**Spec:** §14.2  
**Visuals:** `customer-orders-*.html`  
**API:** `GET /account/orders?list=CURRENT|PAST&page=`

### Steps

1. Two lists/tabs: Current vs Past (statuses per spec table).
2. Page size 20, newest first.
3. Row: reference, creation date, status, TTC, item count, single **View details**.
4. Empty current / empty past: dedicated empty states (§21).
5. Pay, cancel, tracking **only** on detail — not on the list.

### Tests

1. `list=CURRENT` vs `PAST` tabs request the matching query.
2. Empty current and empty past each have a dedicated empty state.
3. List rows have **View details** only (no Pay/cancel/tracking).

---

## Sub-feature D — Customer order detail

**Spec:** §14.3–14.4  
**Visuals:** `customer-order-detail-*.html`

### Layout

1. Reference + status.
2. Order timeline + delivery timeline when paid.
3. Shared **Items and totals**.
4. **Delivery address & Contact** (snapshot + frozen email).
5. Cancellation motive when present.
6. Only actions in `actions[]` (exact code match, same as staff): Pay, Cancel PREORDER, Cancel PLACED.

`PREORDER`: countdown + Pay/Cancel as pending page.  
`PLACED`: Customer cancel without motive.  
After PREPARING: no shopper cancel.

No reorder, no carrier code, no `/track/:token`.

### Tests

1. Only actions present in `actions[]` are rendered.
2. `PREORDER` shows countdown + Pay/Cancel; `PLACED` cancel has no motive field.
3. After PREPARING, no shopper cancel control.

---

## Sub-feature E — Email order-access page

**Spec:** §13.6  
**Route:** `/orders/:token`  
**API:** `GET /api/v1/orders/access/{token}`

### Steps

1. Render the **same** order-detail component (Items and totals, timelines, address & contact). `actions` empty — follow-up only.
2. `404`: not-found (unknown/revoked/unpaid token).
3. Guest after pay is redirected to this page with `accessToken` from POST pay; the emailed link uses the same route.

### Tests

1. The shared order-detail component is used; `actions` is empty.
2. `404` uses the not-found state.

---

## Done when

- Address create/edit is modal-only.
- Current vs past lists match §14.2.
- Token page shares the detail component with account order detail.
- Vitest coverage for each sub-feature above passes (no Playwright).
