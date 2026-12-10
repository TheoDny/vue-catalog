# Implementation plan: order preview, confirm PREORDER, pending pay/cancel

Backend: [plan-checkout.md](../../../java-spring-catalog/docs/plans/plan-checkout.md), [plan-customer-orders.md](../../../java-spring-catalog/docs/plans/plan-customer-orders.md). Prefer **shadcn-vue** (`src/components/ui/`) for buttons, dialogs, and form controls — see [plan-global.md](plan-global.md) Visual rules.

---

## Traceability

| Kind | Location |
| --- | --- |
| Git | [git-workflow.md](../git-workflow.md) |
| Spec | §9.2, §10, §11, §12.3–12.6, §14.4, §20.1, §21, §23.1–23.3, §24 |
| API | `POST /checkout/preview`, `POST /checkout/preorders`, Guest `GET/POST /preorders/unpaid/{token}` |
| Visuals | `public-order-preview-desktop.html`, `public-order-preview-mobile.html`, `public-preorder-desktop.html`, `public-preorder-mobile.html` |
| Shared | **Items and totals** also used on `customer-order-detail-*.html` |

Routes: `/checkout` (review + create PREORDER), Guest pending `/preorders/:token`, Customer pending `/account/orders/:orderId`. There is no `/checkout/confirm` screen.

---

## Git branches

Work in **vue-catalog**. Follow [git-workflow.md](../git-workflow.md): update `develop`, create one `feature/<short-name>` branch per change, Conventional Commits on that branch only, merge `--no-ff` into `develop`, then delete the feature branch. Do not start from `master`/`main` and do not reuse a branch for a different change.

| Sub-feature | Branch to create from `develop` |
| --- | --- |
| A — Open preview | `feature/checkout-preview-page` |
| B — Confirm | `feature/checkout-confirm-preorder` |
| C — Pending PREORDER page | `feature/checkout-pending-preorder` |

Create with `git checkout -b <branch> develop` after `git checkout develop && git pull`.

## Tests (this plan)

Write tests on the **same feature branch** as the UI. Use **Vitest** and **Vue Test Utils** for components; unit-test composables and form schemas. Mock `fetch` / Vue Query. **Do not** add Playwright, Cypress, or other browser E2E.

---

## Shared component: Items and totals

**Spec:** §10.1, §10.5, §14.3

Left column (stacked on mobile):

- Per line: image, name, unit TTC, quantity, VAT rate, line TTC.
- Subtotal, delivery **€0.00**, VAT included, total TTC.
- Items HT, VAT, and delivery do **not** wait for Guest email/address or Customer `addressId`. Delivery is always €0. HT/VAT are split from live TTC using each line’s `vatPercentage` (from `POST /cart/validate` or `GET /cart`) until `POST /checkout/preview` replaces them.

Reuse on preview, pending `PREORDER`, and paid order detail. Preview uses **current** prices; pending/paid use **frozen** snapshots.

### Tests

1. Line TTC, VAT, subtotal, delivery €0.00, and total TTC match the given lines.
2. The same component accepts current prices (preview) and frozen snapshots (pending/paid).

---

## Sub-feature A — Open preview

**Spec:** §8.3, §10.1  
**API:** `POST /api/v1/checkout/preview`

### Steps

1. Same body shape for preview and confirm (`CheckoutRequest`): `{ lines: [{ productId, quantity }], addressId?, address?, email? }`. Guest: `lines` + `email` + `address` (no `addressId`). Customer: `lines` matching selected cart lines; `addressId` **or** new `address`; omit `email`. Selected lines render from the hydrated cart as soon as the page opens; `POST /checkout/preview` still waits until Guest email+address (or Customer `addressId`) are ready, then replaces prices with live HT/VAT.
2. Opening preview **does not** reserve stock — do not decrement UI stock except from API adjustments.
3. `422` with adjustments: return to cart messaging; do not show a confirmable preview.
4. Right column:
   - Delivery service: **Internal simulated delivery** (`deliveryServiceLabel`).
   - Address block.
   - Shopper email **immediately above** confirm.
   - Button label **Confirm and create PREORDER**.
   - **Back to cart**.
5. Do **not** advertise payment as simulated (§24).

### Customer address

Select existing (`GET /account/addresses`) or create new (`CheckoutAddAddressDialog`; add-only, no default checkbox). Email read-only.

### Guest address

Required full address, country **France** displayed not selectable. Email required editable.

### Employee+

`canConfirm === false` / `blockReason: STAFF_CANNOT_ORDER`: disable confirm; helper **a staff account cannot create a Customer order** (§2.3, §10.1).

### Tests

1. `422` with adjustments does not render a confirmable preview.
2. Guest form requires a Zod-valid email + address; Customer email is read-only.
3. Staff `canConfirm === false` disables confirm and shows the staff-cannot-order helper.

---

## Sub-feature B — Confirm

**API:** `POST /api/v1/checkout/preorders` (`201`; Guest body includes `unpaidToken` once)  
Same `/checkout` review page: revalidate immediately, then create (§10.3). Same `CheckoutRequest` as preview. No separate confirm route.

### Guest errors

| Code | UI |
| --- | --- |
| `EMAIL_IS_CUSTOMER` | Must log in; keep preview |
| `EMAIL_IS_STAFF` | Staff cannot order |
| `STOCK_INSUFFICIENT` / `PRODUCT_HIDDEN` | Explain; no order created |

### Customer errors

`PREORDER_EXISTS`: banner + link to finish or cancel pending order (`details.orderId`, `details.reference`).

### Success

- Customer: go to `/account/orders/{id}` pending view (Pay / cancel).
- Guest: go to `/preorders/{unpaidToken}` (token returned **once** — persist in the URL; losing it loses access, §10.4).
- Remove selected lines from Guest cart locally; server already removed session selected lines. Invalidate Vue Query `cart`, `checkout-cart`, and `cart-page`.

### Tests

1. Map `EMAIL_IS_CUSTOMER`, `EMAIL_IS_STAFF`, `STOCK_INSUFFICIENT` / `PRODUCT_HIDDEN` without creating a local order.
2. `PREORDER_EXISTS` banner links to `details.orderId`.
3. Guest success navigates to `/preorders/{unpaidToken}`; Customer to `/account/orders/{id}`.
4. Selected Guest lines are removed locally after success.

---

## Sub-feature C — Pending PREORDER page

**Spec:** §10.5  
**Visuals:** `public-preorder-*.html`  
**API Guest:** `GET /preorders/unpaid/{token}`  
**API Customer:** `GET /account/orders/{orderId}` with `status: PREORDER`

### Right column

1. Remaining reservation time (`reservationSecondsLeft` / `expiresAt`) — live countdown.
2. Frozen **Delivery address & Contact** including order email.
3. **Pay**.
4. Cancel that returns lines to the cart.

Items and totals = frozen snapshot.

### Pay

Customer: `POST /account/orders/{id}/pay`. Guest: `POST /preorders/unpaid/{token}/pay`.  
Do not label as simulated.

| Error | UI |
| --- | --- |
| `EXPIRED` | Not-found / expired pending (§21); stock already released |
| `PRODUCT_HIDDEN` | Pay refused; keep page; reservation remains |
| Success Guest | Redirect to `/orders/:token` using `accessToken` from POST pay (same paid detail as the emailed link). Do not send the shopper to catalog. |
| Success Customer | Redirect to `/account/orders/:id` order detail (`PLACED`) |

### Cancel PREORDER

Confirm dialog (optional, not required by spec except staff).  
Guest: `POST /preorders/unpaid/{token}/cancel` (empty body) — merge `restoredLines` into local cart (cap). Customer: `POST /account/orders/{id}/cancel` (empty body) — replace cart from `{ deleted, cart }`. Navigate to `/cart`. Show an inline error if cancel fails; do not merge lines or leave. No email. Order disappears.

### Token 404

Expired/unknown Guest token: not-found state (`states-errors-access-desktop.html`). Same for paid token used on unpaid route.

### Tests

1. Countdown uses `reservationSecondsLeft` / `expiresAt`.
2. `EXPIRED` → expired empty state; `PRODUCT_HIDDEN` keeps the page.
3. Guest cancel merges `restoredLines` into local cart; Customer replace uses response cart.
4. Token `404` uses the not-found state.

---

## Done when

- Preview never reserves.
- Staff cannot activate confirm.
- Guest pending URL is the only unpaid access.
- Items and totals component is shared with order detail.
- Vitest coverage for each sub-feature above passes (no Playwright).
