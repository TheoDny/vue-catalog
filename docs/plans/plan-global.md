# Frontend global plan

Living index for building the Vue SPA in **vue-catalog**. Sub-feature steps, tests, and Done when criteria live in the domain plans — follow those, not this file, when implementing a branch.

Related: [git-workflow.md](../git-workflow.md), [dependencies.md](../dependencies.md), [FUNCTIONAL_SPECIFICATION.md](../FUNCTIONAL_SPECIFICATION.md), [visuals](../visuals/), [API routes](../../../java-spring-catalog/docs/routes.md).

---

## Current state

The repository starts as specs, domain plans, and HTML mockups. Application code is added on `feature/*` branches merged into `develop`.

## Git loop (every change)

Work only in **vue-catalog**. Stable line: **`master`**. Integration: **`develop`**.

1. `git checkout develop` (and `git pull` if a remote exists).
2. `git checkout -b feature/<short-name> develop`.
3. Conventional Commits on that branch only. Tests on the **same** branch.
4. Merge `develop` into the feature branch if needed, then `git checkout develop` and `git merge --no-ff feature/<short-name>`, then delete the feature branch.

Do not commit on `develop` or `master`. Do not reuse a feature branch. Do not add Playwright or Cypress.

## Visual rules

- Public, auth, customer: implement **desktop and mobile** mockups.
- Staff / manager / admin: **desktop first**; below 768px the same nav opens in a left Sheet so the page stays usable.
- Match English copy and tokens from [`html-mockup.css`](../visuals/html-mockup.css) (`--ink`, `--primary` `#0b6b4f`, `--gold`, `--page`, Inter).
- Gallery: [`visuals/index.html`](../visuals/index.html). Implement against HTML mockups, not missing SVG files.
- Do not add screens that are out of spec (§1.5).
- **shadcn-vue first:** compose every screen from components in `src/components/ui/` (Button, Input, Textarea, Label, Select, Checkbox, Radio, Dialog, AlertDialog, Sheet, Table, Tabs, Pagination, Sidebar, Form, Card, Badge, Skeleton, Sonner, Carousel, …). Restyle those primitives to the mockup tokens; do not rebuild equivalent controls with raw HTML/CSS. If a needed primitive is missing, add it with `bunx --bun shadcn-vue@latest add <name>` — never a second UI kit. Custom Vue is only for domain composition the kit does not cover (page shells, product cards, empty-state copy). See [dependencies.md](../dependencies.md).

## HTTP

Native `fetch`, `credentials: 'include'`. Mutations send `X-Catalog-Request: 1`. Pinia persist is the **Guest cart only**. Session identity comes from `GET /me` and the HTTP-only cookie. Until that call settles (success or Guest `401`), the SPA waits without showing a spinner; after 3 seconds still pending it shows a full-viewport spinner with the copy “En attente de la réponse du serveur”. Transient failures retry so a cold-started API does not abort the first navigation.

## Suggested `src/` layout

`src/api/`, `src/stores/`, `src/composables/`, `src/components/ui/` (shadcn), `src/components/states/`, `src/components/staff/<domain>/` (staff dialogs and widgets), `src/layouts/`, `src/views/`, `src/router/`.

Page `Dialog` markup is not inlined in views: each screen dialog is its own component next to that domain (`StaffInvitationCreateDialog`, VAT/supplier/account/checkout dialogs). The view only toggles `open` and refetches on `saved`. `ConfirmActionDialog` stays the shared confirm host.

---

## Phase 0 — Git + SPA bootstrap

First-time Git from the vue-catalog root: `git init -b master`, initial commit, `git checkout -b develop`.

| Branch | Work | Domain plan |
| --- | --- | --- |
| `feature/spa-bootstrap` | shadcn-vue Vite preset `a32Cvgfo`, Sonner, Carousel, router, Pinia, Vue Query, Zod, vee-validate, VueUse, Vitest, env, fetch/CSRF, theme tokens, README, [Trail-Code](https://github.com/trailhq/Trail-Code) for Cursor, Codex (`agents`), and Claude Code | [dependencies.md](../dependencies.md) |

Trail-Code (after Git exists; do not add `@trailhq/trail-code` to `package.json`):

```bash
npm install -g @trailhq/trail-code
trail init --team --no-global --agents cursor agents claude
```

Commit `.trail/`, agent wiring, and gitignore for `graft/`. Do not commit `graft/` or `.env`.

---

## Phase 1 — Shared states

Plan: [plan-shared-states.md](plan-shared-states.md)

| Order | Branch | Visual |
| --- | --- | --- |
| 1 | `feature/ui-loading-empty` | `states-loading-empty-desktop.html` |
| 2 | `feature/ui-errors-access` | `states-errors-access-desktop.html` |
| 3 | `feature/ui-confirmations` | `states-confirmations-feedback-desktop.html` |
| 4 | `feature/ui-mobile-overlays` | `states-mobile-overlays.html` |

---

## Phase 2 — Auth

Plan: [plan-auth.md](plan-auth.md)

| Order | Branch | Visuals |
| --- | --- | --- |
| 1 | `feature/auth-login-page` | `auth-login-*.html` |
| 2 | `feature/auth-register-page` | `auth-register-*.html` |
| 3 | `feature/auth-forgot-password-page` | `auth-forgot-password-*.html` |
| 4 | `feature/auth-reset-password-page` | `auth-reset-password-*.html` |
| 5 | `feature/auth-invitation-page` | `auth-invitation-*.html` |
| 6 | `feature/auth-logout-ui` | storefront + staff footer logout |

Post-login: Employee+ → `/staff/stock`. Customer with `redirect` → that path. Customer otherwise → catalog.

---

## Phase 3 — Staff shell

Plan: [plan-staff-workspace.md](plan-staff-workspace.md)

| Order | Branch |
| --- | --- |
| 1 | `feature/staff-shell-sidebar` |
| 2 | `feature/staff-shell-guards` |
| 3 | `feature/staff-shell-csrf-session` |
| 4 | `feature/staff-shell-viewport` |

---

## Phase 4 — Storefront + cart

Plans: [plan-storefront.md](plan-storefront.md), [plan-cart.md](plan-cart.md)

| Order | Branch | Visuals |
| --- | --- | --- |
| 1 | `feature/storefront-nav` | topbar + dept-nav on public mockups |
| 2 | `feature/cart-header-badge` | Cart · N |
| 3 | `feature/storefront-home-page` | `public-home-*.html` |
| 4 | `feature/storefront-catalog-page` | `public-catalog-*.html` |
| 5 | `feature/storefront-product-page` | `public-product-detail-*.html` |
| 6 | `feature/cart-page-revalidate` | `public-cart-*.html` |
| 7 | `feature/cart-empty-state` | empty cart + shared empty |
| 8 | `feature/cart-line-rows` | |
| 9 | `feature/cart-checkout-cta` | |
| 10 | `feature/cart-login-merge-ui` | Sonner after `POST /cart/merge` |

Guest cart: Pinia persist (product id + quantity). Session cart: API. Storefront `stockQuantity` only when 0–5.

---

## Phase 5 — Customer account + checkout

Plans: [plan-account.md](plan-account.md), [plan-customer-account.md](plan-customer-account.md), [plan-checkout.md](plan-checkout.md)

Build once: customer account nav, address modal, Items and totals.

| Order | Branch | Visuals |
| --- | --- | --- |
| 1 | `feature/account-dashboard-page` | `customer-dashboard-*.html` |
| 2 | `feature/account-information-page` | `customer-profile-*.html` |
| 3 | `feature/account-sessions-page` | `customer-sessions-*.html` |
| 4 | `feature/account-addresses-page` | `customer-addresses-*.html`, `customer-address-form-*.html` |
| 5 | `feature/checkout-preview-page` | `public-order-preview-*.html` |
| 6 | `feature/checkout-confirm-preorder` | |
| 7 | `feature/checkout-pending-preorder` | `public-preorder-*.html` |
| 8 | `feature/account-orders-page` | `customer-orders-*.html` |
| 9 | `feature/account-order-detail-page` | `customer-order-detail-*.html` |
| 10 | `feature/order-access-page` | `/orders/:token` |

Employee+ cannot confirm PREORDER or pay.

---

## Phase 6 — Staff catalog operations

Plans: [plan-staff-products.md](plan-staff-products.md), [plan-suppliers-categories.md](plan-suppliers-categories.md), [plan-restocks.md](plan-restocks.md), [plan-staff-orders.md](plan-staff-orders.md)

VAT **read** may ship with the product form; Admin VAT CRUD stays on `feature/staff-vat-page`.

| Order | Branch | Visual |
| --- | --- | --- |
| 1 | `feature/staff-stock-page` | `staff-stock-desktop.html` |
| 2 | `feature/staff-categories-page` | `manager-categories-desktop.html` |
| 3 | `feature/staff-vat-page` | `admin-vat-desktop.html` |
| 4 | `feature/staff-suppliers-page` | `manager-suppliers-desktop.html` |
| 5 | `feature/staff-supplier-detail-page` | `manager-supplier-detail-desktop.html` |
| 6 | `feature/staff-product-form` | `staff-product-form-desktop.html` |
| 7 | `feature/staff-product-publish-ui` | |
| 8 | `feature/staff-stock-movements-page` | `staff-stock-movements-desktop.html` |
| 9 | `feature/staff-restocks-page` | `staff-restocks-desktop.html` |
| 10 | `feature/staff-restock-draft-page` | `staff-restock-draft-desktop.html` |
| 11 | `feature/staff-restock-decision-page` | `staff-restock-decision-desktop.html` |
| 12 | `feature/staff-restock-detail-page` | `staff-restock-detail-desktop.html` |
| 13 | `feature/staff-orders-page` | `staff-orders-desktop.html` |
| 14 | `feature/staff-order-detail-page` | `staff-order-detail-desktop.html` |
| 15 | `feature/staff-order-fulfilment-ui` | |
| 16 | `feature/staff-order-cancel-placed-ui` | confirmations visual |
| 17 | `feature/staff-preorder-admin-cancel-ui` | Admin only |

---

## Phase 7 — Homepage, invitations, roles, staff profile

Plans: [plan-homepage.md](plan-homepage.md), [plan-invitations-roles-vat.md](plan-invitations-roles-vat.md), [plan-staff-profile.md](plan-staff-profile.md)

Reuse storefront Home components for the Manager inert preview (max 8 carousel slides, max 8 selections).

| Order | Branch | Visual |
| --- | --- | --- |
| 1 | `feature/staff-homepage-load` | `manager-homepage-desktop.html` |
| 2 | `feature/staff-homepage-carousel` | |
| 3 | `feature/staff-homepage-selections-ui` | |
| 4 | `feature/staff-homepage-preview` | must match `public-home-desktop.html` |
| 5 | `feature/staff-invitations-page` | `manager-invitations-desktop.html` |
| 6 | `feature/staff-roles-page` | `admin-roles-desktop.html` |
| 7 | `feature/staff-profile-identity` | `staff-profile-desktop.html` |
| 8 | `feature/staff-profile-names` | |
| 9 | `feature/staff-profile-photo` | 256×256 crop |
| 10 | `feature/staff-profile-password` | |
| 11 | `feature/staff-profile-sessions` | session rows like customer sessions |

---

## Phase 8 — Visual QA

Walk [`visuals/index.html`](../visuals/index.html) group by group. Storefront/auth/customer at 1440 and ~390 widths. Staff at 1440. Fix drift on dedicated `feature/visual-*` branches. Shared states: [plan-shared-states.md](plan-shared-states.md) and spec §21–22.

---

## How to execute each slice

1. Open the domain plan and follow that sub-feature’s Steps, Tests, and Done when.
2. Open the named HTML mockup(s) beside the Vue view.
3. Implement controls with **shadcn-vue** (`src/components/ui/`) before writing custom markup.
4. Run the git loop; start the next row from updated `develop`.

If an API endpoint is not implemented yet, mock at the `fetch` boundary. Do not invent extra REST shapes.

## Out of scope

- Implementing `java-spring-catalog`.
- E2E browser suites.
- Dependencies beyond [dependencies.md](../dependencies.md) unless a later use case requires asking first.
