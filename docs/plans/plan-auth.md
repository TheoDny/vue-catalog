# Implementation plan: authentication screens

Vue SPA: register, login, logout, forgot/reset password, accept invitation. UI copy English. Prefer **shadcn-vue** (`src/components/ui/`) for forms, buttons, and alerts — see [plan-global.md](plan-global.md) Visual rules.

Backend: [plan-auth.md](../../../java-spring-catalog/docs/plans/plan-auth.md). Stack: [dependencies.md](../dependencies.md) (`vue-router`, `pinia`, `vee-validate` + `zod`, Vue Query).

---

## Traceability

| Kind | Location |
| --- | --- |
| Git | [git-workflow.md](../git-workflow.md) |
| Spec | §2.2, §2.8–2.10, §12.8, §20.1, §21 |
| API | [routes.md](../../../java-spring-catalog/docs/routes.md) **Auth** |
| Visuals | [visuals/index.html](../visuals/index.html) group **Authentication** |
| Mockups | `auth-login-desktop.html` / `auth-login-mobile.html`, `auth-register-*.html`, `auth-forgot-password-*.html`, `auth-reset-password-*.html`, `auth-invitation-*.html` |
| Shared states | `states-errors-access-desktop.html` (session expired, 404), `states-mobile-overlays.html` |

Suggested SPA routes: `/login`, `/register`, `/forgot-password`, `/reset-password/:token`, `/invitations/:token`. Fetch with credentials; mutating calls send `X-Catalog-Request: 1`.

---

## Git branches

Work in **vue-catalog**. Follow [git-workflow.md](../git-workflow.md): update `develop`, create one `feature/<short-name>` branch per change, Conventional Commits on that branch only, merge `--no-ff` into `develop`, then delete the feature branch. Do not start from `master`/`main` and do not reuse a branch for a different change.

| Sub-feature | Branch to create from `develop` |
| --- | --- |
| A — Log in | `feature/auth-login-page` |
| B — Register | `feature/auth-register-page` |
| C — Forgot password | `feature/auth-forgot-password-page` |
| D — Reset password | `feature/auth-reset-password-page` |
| E — Accept invitation | `feature/auth-invitation-page` |
| F — Log out | `feature/auth-logout-ui` |

Create with `git checkout -b <branch> develop` after `git checkout develop && git pull`.

## Tests (this plan)

Write tests on the **same feature branch** as the UI. Use **Vitest** and **Vue Test Utils** for components; unit-test Pinia stores, composables, Zod schemas, and Vue Router guards. Mock `fetch` / Vue Query. **Do not** add Playwright, Cypress, or other browser E2E.

---

## Shared chrome

Match login/register mockups:

1. Storefront top bar: **MyCatalog**, search field (submits to catalog), **Account** / identity, **Cart · N**.
2. Department nav from `GET /categories` `{ items }` (can load after first paint).
3. After session known via `GET /me`: Customer stays in storefront chrome; Employee+ login success **navigates to staff stock** (§2.2).

---

## Sub-feature A — Log in

**Visuals:** `auth-login-desktop.html`, `auth-login-mobile.html`  
**API:** `POST /api/v1/auth/login`

### Steps

1. Zod + vee-validate. Body: `{ email, password, guestCart? }`.
2. On submit, attach persisted Guest cart (`pinia-plugin-persistedstate`) as `guestCart` (`{ productId, quantity }[]`). Do not call `POST /cart/merge` on login.
3. `401` `INVALID_CREDENTIALS`: same field/banner error whether email exists or not.
4. On `200`: store `me` in Pinia; if `adjustments.length`, Sonner toasts per type (`CAPPED`, `REMOVED_HIDDEN`, `REMOVED_UNAVAILABLE`) matching `states-confirmations-feedback-desktop.html`.
5. Clear local Guest cart after successful merge.
6. Redirect:
   - Employee+ → staff stock list.
   - Customer with `redirect` query (protected destination) → that path.
   - Customer otherwise → **catalog** (§2.2), not dashboard.
7. Link **Forgot password** → forgot screen; **Create an account** → register.

### Tests

1. Zod schema: reject empty email/password; accept a valid pair.
2. Submit helper: persisted Guest cart is sent as `guestCart`.
3. `401` `INVALID_CREDENTIALS`: same banner whether the email exists or not.
4. Success: store `me`; emit one Sonner payload per `adjustments` type; clear Guest cart.
5. Redirect helper: Employee+ → stock; Customer with `redirect` → that path; otherwise catalog.

---

## Sub-feature B — Register

**Visuals:** `auth-register-desktop.html`, `auth-register-mobile.html`  
**API:** `POST /api/v1/auth/register`  
**Spec:** §2.8, §12.8

### Steps

1. Body: `{ email, password, passwordConfirmation, firstName, lastName, guestCart? }`.
2. Client-side mismatch before POST; server `400` `VALIDATION` still shown.
3. `409` `EMAIL_TAKEN`: email already an account (do not say staff vs customer).
4. Send `guestCart` like login. Success is `201` (not `200`).
5. If `transferredPreorderId` set, after success route to that order’s pending detail (`/account/orders/:id`) so the Customer can pay.
6. Otherwise same Customer landing as login (catalog or redirect).

### Tests

1. Password confirmation mismatch is caught **before** POST.
2. Map `409` `EMAIL_TAKEN` to the email field without mentioning staff vs Customer.
3. When `transferredPreorderId` is set, navigate to `/account/orders/:id`.
4. Treat register success as HTTP `201`.

---

## Sub-feature C — Forgot password

**Visuals:** `auth-forgot-password-*.html`  
**API:** `POST /api/v1/auth/password-resets`

### Steps

1. Email field only.
2. Always show the same success copy after `204` (no “email not found”).
3. Helper: Guest has no password — do not add a Guest lookup.

### Tests

1. After `204`, always show the same success copy for known and unknown emails.
2. Invalid email format stays client-side (`VALIDATION`) and does not call the API.

---

## Sub-feature D — Reset password

**Visuals:** `auth-reset-password-*.html`  
**API:** `POST /api/v1/auth/password-resets/confirm`

### Steps

1. Read `token` from the route; send it in the JSON body (the path is not `/auth/password-resets/confirm/{token}`).
2. Password + confirmation. Body: `{ token, password, passwordConfirmation }`.
3. `404`: expired or used link — empty/error pattern from §21 and `states-errors-access-desktop.html` (**This page cannot be found** / expired reset). Offer **Go to login**.
4. Success: `204` then navigate to login with a confirmation toast.

### Tests

1. Token is read from the route param and sent as JSON `token`.
2. `404` renders the expired-reset empty state and a **Go to login** action.
3. Success navigates to login and triggers the confirmation toast.

---

## Sub-feature E — Accept invitation

**Visuals:** `auth-invitation-desktop.html`, `auth-invitation-mobile.html`  
**API:** `GET /api/v1/auth/invitations/{token}`, `POST .../accept`

### Steps

1. On load GET token. `404` → expired invitation state (§21).
2. Show returned `email` as read-only; show target `role` (`GET` body is `{ email, role }`).
3. Fields: first name, last name, password, confirmation, optional photo.
4. Photo: `vue-advanced-cropper` to **256×256** square; JPEG/PNG/WebP; send multipart.
5. Success `201`: session cookie set; land on staff stock.
6. `409` `EMAIL_TAKEN`: account appeared since invite.

### Tests

1. GET `404` renders expired invitation, not the form.
2. Preview shows returned `email` read-only and the target `role`.
3. `409` `EMAIL_TAKEN` on accept is shown without leaking other accounts.

---

## Sub-feature F — Log out

Available from storefront account menu, customer nav, and staff sidebar **Log out** (`staff-stock-desktop.html`).

`POST /api/v1/auth/logout` then clear Pinia `me` (even if the POST fails), Guest cart unchanged if they were Guest again, navigate to home or login.

### Tests

1. After logout, Pinia `me` is cleared.
2. A persisted Guest cart is **not** wiped on logout.
3. Navigation goes to home or login as specified.

---

## Done when

- One login page serves Customer and staff.
- Guest cart merge toasts fire on login/register.
- Reset and invitation expiry use 404 empty states without leaking whether an email exists.
- Vitest coverage for each sub-feature above passes (no Playwright).
