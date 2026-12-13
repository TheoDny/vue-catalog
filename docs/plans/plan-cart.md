# Implementation plan: cart page and add-to-cart

Guest: Pinia + persist. Customer/Employee+: server cart. Backend: [plan-cart.md](../../../java-spring-catalog/docs/plans/plan-cart.md). Prefer **shadcn-vue** (`src/components/ui/`) for buttons, inputs, and tables — see [plan-global.md](plan-global.md) Visual rules.

---

## Traceability

| Kind | Location |
| --- | --- |
| Git | [git-workflow.md](../git-workflow.md) |
| Spec | §3.5, §6.8, §8, §19, §21, §22.4, §23.6 |
| API | `POST /cart/validate`, `GET/POST/PATCH/DELETE /cart…`, `POST /cart/merge` |
| Visuals | `public-cart-desktop.html`, `public-cart-mobile.html`, `states-loading-empty-desktop.html`, `states-confirmations-feedback-desktop.html` |

SPA route: `/cart`.

---

## Git branches

Work in **vue-catalog**. Follow [git-workflow.md](../git-workflow.md): update `develop`, create one `feature/<short-name>` branch per change, Conventional Commits on that branch only, merge `--no-ff` into `develop`, then delete the feature branch. Do not start from `master`/`main` and do not reuse a branch for a different change.

| Sub-feature | Branch to create from `develop` |
| --- | --- |
| A — Open cart (revalidate) | `feature/cart-page-revalidate` |
| B — Empty cart | `feature/cart-empty-state` |
| C — Line rows | `feature/cart-line-rows` |
| D — Totals and checkout CTA | `feature/cart-checkout-cta` |
| E — Header badge | `feature/cart-header-badge` |
| F — Login merge support | `feature/cart-login-merge-ui` |

Create with `git checkout -b <branch> develop` after `git checkout develop && git pull`.

## Tests (this plan)

Write tests on the **same feature branch** as the UI. Use **Vitest** and **Vue Test Utils** for components; unit-test Pinia stores, composables, and cart helpers. Mock `fetch` / Vue Query. **Do not** add Playwright, Cypress, or other browser E2E.

---

## Sub-feature A — Open cart (revalidate)

**Spec:** §8.2

### Steps

1. Guest: wait until the session store is loaded, then `POST /api/v1/cart/validate` `{ lines: [{ productId, quantity }] }` (skip the call when local lines are empty). Replace local quantities with returned caps; drop removed products. A failed validate must not look like an empty cart.
2. Session: `GET /api/v1/cart` (server already persisted sanitization). Only after `session.loaded` — before that `isGuest` is false and `GET /cart` is 401.
3. For every `adjustments[]` item, Sonner:
   - `REMOVED_HIDDEN` / `REMOVED_UNAVAILABLE` — product removed, explained.
   - `CAPPED` — requested vs resulting quantity.
4. Prices shown are **current** TTC, not stored.

### Tests

1. Guest open: `POST /cart/validate` replaces local quantities and drops removed products.
2. Session open: uses `GET /cart`.
3. Each `adjustments[]` type produces the matching toast payload (`REMOVED_HIDDEN`, `REMOVED_UNAVAILABLE`, `CAPPED`).

---

## Sub-feature B — Empty cart

**Spec:** §8.1, §21  
**Visual:** empty pattern + **route to catalog**.

Do not show checkout.

### Tests

1. Empty lines render the empty copy and a catalog CTA.
2. Checkout CTA is not rendered when the cart has no lines.

---

## Sub-feature C — Line rows

**Visuals:** cart mockups

Use shadcn-vue `Checkbox`, `Card`, `Badge`, `Separator`, and `Button` for rows and the summary. Do not use a native `<input type="checkbox">`.

Per line:

1. Image, brand, name (link to product), unit TTC, stock message (0–5 / omit).
2. Editable quantity (≥ 1). Guest: update Pinia then validate. Session: `PATCH /cart/lines/{productId}` `{ quantity }`.
3. Remove: Guest local delete; session `DELETE /cart/lines/{productId}`.
4. Checkbox for checkout selection. **Select all** checks all selectable lines; unchecking it clears selection (§8.1).
5. `selectable: false` (out of stock): cannot be selected; must be removed before checkout; show explanation.

### Tests

1. Quantity ≥ 1; Guest updates Pinia then validate; session PATCHes the line.
2. Remove: Guest deletes locally; session DELETEs.
3. Select-all checks only selectable lines; `selectable: false` cannot be checked.

---

## Sub-feature D — Totals and checkout CTA

1. Estimated TTC = sum of **selected** lines’ current TTC × qty.
2. Checkout enabled only if ≥1 **valid** selected line.
3. Immediately before navigation: revalidate again (§8.2). If adjustments, stay on cart and explain; do not open preview until selected lines are valid.
4. Unselected lines remain in the cart (not sent to preview).
5. Employee+: checkout navigation to preview is allowed; confirm will be disabled there.

### Tests

1. Estimated TTC sums **selected** lines only.
2. Checkout is disabled with zero valid selected lines.
3. If revalidate returns adjustments, stay on cart (do not navigate).

---

## Sub-feature E — Header badge

Any successful add (Home, catalog, detail) updates **Cart · N**. Guest N = sum of local Pinia quantities. Session: write the `POST /cart/lines` `CartResponse` onto Vue Query `['cart']` (`setSessionCartQueryData`) so `StorefrontLayout` does not wait for a remount. Use API `itemCount` / sum of line quantities consistently with backend `itemCount`.

### Tests

1. Badge uses the same `itemCount` rule as the API / Guest store.

---

## Sub-feature F — Login merge (support)

On login/register ([plan-auth.md](plan-auth.md)) merge is server-side. This plan owns:

1. Persisted Guest cart shape `{ productId, quantity }[]` only.
2. Clearing it after login `200`, register `201`, or `POST /cart/merge` `200`.
3. Toasts for merge `adjustments` (§23.6). Login/register send `guestCart`; `POST /cart/merge` sends `{ lines: [{ productId, quantity }] }`.

### Tests

1. Guest cart persistence shape is `{ productId, quantity }[]` only.
2. After login `200`, register `201`, or merge `200`, local Guest cart is cleared and merge adjustments toast.

---

## Done when

- Opening cart always revalidates.
- Checkout blocked until selected lines are valid.
- Staff can view/edit cart; they are not blocked until confirm.
- Vitest coverage for each sub-feature above passes (no Playwright).
