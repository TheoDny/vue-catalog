# Implementation plan: staff profile, photo, password, sessions

Employee+ personal area inside the staff workspace chrome ([plan-staff-workspace.md](plan-staff-workspace.md)). Prefer **shadcn-vue** (`src/components/ui/`) for forms, buttons, and session lists — see [plan-global.md](plan-global.md) Visual rules.

Backend: [plan-account.md](../../../java-spring-catalog/docs/plans/plan-account.md). Customer equivalent: [plan-account.md](plan-account.md).

---

## Traceability

| Kind | Location |
| --- | --- |
| Git | [git-workflow.md](../git-workflow.md) |
| Spec | §2.6–2.7, §20.2 |
| API | `GET/PATCH /me`, `PATCH /me/password`, `PUT/DELETE /me/photo`, `GET/DELETE /me/sessions` |
| Visuals | `staff-profile-desktop.html`, `customer-sessions-*.html` (session row content — reuse pattern) |

Route: `/staff/profile` (sessions can be a section or `/staff/sessions`).

---

## Git branches

Work in **vue-catalog**. Follow [git-workflow.md](../git-workflow.md): update `develop`, create one `feature/<short-name>` branch per change, Conventional Commits on that branch only, merge `--no-ff` into `develop`, then delete the feature branch. Do not start from `master`/`main` and do not reuse a branch for a different change.

| Sub-feature | Branch to create from `develop` |
| --- | --- |
| A — Identity | `feature/staff-profile-identity` |
| B — Names | `feature/staff-profile-names` |
| C — Profile photo | `feature/staff-profile-photo` |
| D — Password | `feature/staff-profile-password` |
| E — Sessions | `feature/staff-profile-sessions` |

Create with `git checkout -b <branch> develop` after `git checkout develop && git pull`.

## Tests (this plan)

Write tests on the **same feature branch** as the UI. Use **Vitest** and **Vue Test Utils** for components; unit-test form schemas. Mock `fetch` / Vue Query. **Do not** add Playwright, Cypress, or other browser E2E.

---

## Sub-feature A — Identity (read-only email and role)

Show email and role from `GET /me`. Staff **cannot** change email after invitation acceptance — do not render an email-edit form.

### Tests

1. Email and role are displayed read-only.
2. No email-edit form or `PATCH /me/email` call is available.

---

## Sub-feature B — Names

`PATCH /me` `{ firstName, lastName, version }`. Toast on success. `VERSION_CONFLICT` reload.

### Tests

1. Submit includes `version`.
2. `VERSION_CONFLICT` triggers a reload of `me`.

---

## Sub-feature C — Profile photo

**Spec:** §2.6

1. Accept JPEG, PNG, WebP only (client + server).
2. `vue-advanced-cropper` square crop **256×256** before `PUT /me/photo` (`multipart/form-data` part `file`, not JSON).
3. Replace or **Remove** (`DELETE /me/photo`).
4. Avatar in sidebar uses `photoUrl` or initials (`staff-stock-desktop.html`).

### Tests

1. Client rejects non JPEG/PNG/WebP before PUT.
2. Remove calls `DELETE /me/photo`.
3. Avatar fallback uses initials when `photoUrl` is null.

---

## Sub-feature D — Password

`PATCH /me/password` `{ currentPassword, password, passwordConfirmation }`.

### Tests

1. Zod: `currentPassword`, `password`, `passwordConfirmation`; mismatch before PATCH.
2. Success `204` does not revoke other sessions in the UI.

---

## Sub-feature E — Sessions

Same field list and revoke rules as Customer sessions. Current session only via **Log out** in the sidebar.

### Tests

1. Reuse the Customer session-row rules: current has no Revoke; `CURRENT_SESSION` handled.

---

## Done when

- No email change control for Employee+.
- Photo crop is 256×256 before upload; API still enforces.
- Vitest coverage for each sub-feature above passes (no Playwright).
