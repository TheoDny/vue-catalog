# Implementation plan: Customer account information and sessions

Personal information + password on **one** page. Sessions list. Dashboard, addresses, orders: [plan-customer-account.md](plan-customer-account.md). Staff photo: [plan-staff-profile.md](plan-staff-profile.md). Prefer **shadcn-vue** (`src/components/ui/`) for forms, buttons, and lists — see [plan-global.md](plan-global.md) Visual rules.

Backend: [plan-account.md](../../../java-spring-catalog/docs/plans/plan-account.md).

---

## Traceability

| Kind | Location |
| --- | --- |
| Git | [git-workflow.md](../git-workflow.md) |
| Spec | §2.5, §2.7, §14.1, §20.1 |
| API | `GET/PATCH /me`, `PATCH /me/email`, `PATCH /me/password`, `GET/DELETE /me/sessions` |
| Visuals | `customer-profile-desktop.html`, `customer-profile-mobile.html`, `customer-sessions-desktop.html`, `customer-sessions-mobile.html` |

Routes: `/account/profile`, `/account/sessions`. Guard: Customer only (Employee+ uses staff profile).

---

## Git branches

Work in **vue-catalog**. Follow [git-workflow.md](../git-workflow.md): update `develop`, create one `feature/<short-name>` branch per change, Conventional Commits on that branch only, merge `--no-ff` into `develop`, then delete the feature branch. Do not start from `master`/`main` and do not reuse a branch for a different change.

| Sub-feature | Branch to create from `develop` |
| --- | --- |
| A — Account information | `feature/account-information-page` |
| B — Active sessions | `feature/account-sessions-page` |

Create with `git checkout -b <branch> develop` after `git checkout develop && git pull`.

## Tests (this plan)

Write tests on the **same feature branch** as the UI. Use **Vitest** and **Vue Test Utils** for components; unit-test Pinia stores, composables, Zod schemas, and Vue Router guards. Mock `fetch` / Vue Query. **Do not** add Playwright, Cypress, or other browser E2E.

---

## Persistent Customer nav

**Spec:** §14.1 — on every account mockup:

Overview, Account information, Delivery addresses, Active sessions, My orders, Log out, signed-in identity.

Mobile: same destinations, stacked per `customer-*-mobile.html`.

---

## Sub-feature A — Account information

**Visuals:** `customer-profile-*.html`  
**Spec:** two sections of one page, not separate screens.

### Personal information

1. Load `GET /me`.
2. First name, last name — `PATCH /me` `{ firstName, lastName, version }`.
3. Email change: new email + **current password** + `version` — `PATCH /me/email` `{ email, currentPassword, version }`.
4. Map errors: `INVALID_CREDENTIALS`, `EMAIL_TAKEN`, `GUEST_PREORDER_EMAIL`, `VERSION_CONFLICT` (reload `me` on both name and email saves).
5. Success toast (`states-confirmations-feedback-desktop.html`).
6. No profile photo, no phone (§2.5).

### Password

Same page second section: `PATCH /me/password` `{ currentPassword, password, passwordConfirmation }`. `204` + toast.

### Tests

1. Personal-information form submits `PATCH /me` with `version`.
2. Email change sends `{ email, currentPassword, version }`; map `INVALID_CREDENTIALS`, `EMAIL_TAKEN`, `GUEST_PREORDER_EMAIL`, `VERSION_CONFLICT`.
3. Password section PATCHes `{ currentPassword, password, passwordConfirmation }`; `204` triggers a toast.
4. No photo or phone fields are rendered.

---

## Sub-feature B — Active sessions

**Visuals:** `customer-sessions-*.html`  
**API:** `GET /me/sessions`, `DELETE /me/sessions/{sessionId}`

### Steps

1. `GET /me/sessions` returns `{ items: [...] }`. Render every `SessionItem` field: `id`, `deviceType`, `browserName`, `browserVersion`, `operatingSystem`, `userAgentLabel`, `ipAddress`, `startedAt`, `lastSeenAt`, `current`, `acceptLanguage`, `timeZone`.
2. Current session: no revoke control; copy that it ends via **Log out**.
3. Other sessions: **Revoke** → `DELETE`. `409` `CURRENT_SESSION` if mis-clicked.
4. Immediate removal from the list; toast.

Do not display raw session secrets or maps.

### Tests

1. Each API session field is rendered; raw secret is never shown.
2. Current session has no Revoke control.
3. Revoke on another session calls `DELETE` and removes the row; `409` `CURRENT_SESSION` is handled.

---

## Done when

- Email change requires current password and shows Guest-preorder collision clearly.
- Session table matches §2.7 field list.
- Vitest coverage for each sub-feature above passes (no Playwright).
