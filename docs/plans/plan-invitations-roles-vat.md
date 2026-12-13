# Implementation plan: invitations, staff roles, VAT admin

Accept-invitation screens: [plan-auth.md](plan-auth.md). VAT **read** also used by [plan-staff-products.md](plan-staff-products.md). Prefer **shadcn-vue** (`src/components/ui/`) for tables, forms, dialogs, and selects — see [plan-global.md](plan-global.md) Visual rules.

Backend: [plan-invitations-roles-vat.md](../../../java-spring-catalog/docs/plans/plan-invitations-roles-vat.md).

---

## Traceability

| Kind | Location |
| --- | --- |
| Git | [git-workflow.md](../git-workflow.md) |
| Spec | §2.4, §2.9, §3.3, §19, §20.2, §21, §22.20 |
| API | `/staff/invitations*`, `/staff/accounts*`, `/staff/vat-rates*` |
| Visuals | `manager-invitations-desktop.html`, `admin-roles-desktop.html`, `admin-vat-desktop.html` |

Routes: `/staff/invitations` (Manager+), `/staff/roles` (Admin), `/staff/vat` (Admin). Nav gates: [plan-staff-workspace.md](plan-staff-workspace.md).

---

## Git branches

Work in **vue-catalog**. Follow [git-workflow.md](../git-workflow.md): update `develop`, create one `feature/<short-name>` branch per change, Conventional Commits on that branch only, merge `--no-ff` into `develop`, then delete the feature branch. Do not start from `master`/`main` and do not reuse a branch for a different change.

| Sub-feature | Branch to create from `develop` |
| --- | --- |
| A — Staff invitations | `feature/staff-invitations-page` |
| B — Staff roles | `feature/staff-roles-page` |
| C — VAT rates | `feature/staff-vat-page` |

Create with `git checkout -b <branch> develop` after `git checkout develop && git pull`.

## Tests (this plan)

Write tests on the **same feature branch** as the UI. Use **Vitest** and **Vue Test Utils** for components; unit-test role-gated form helpers and Zod schemas. Mock `fetch` / Vue Query. **Do not** add Playwright, Cypress, or other browser E2E.

---

## Sub-feature A — Staff invitations

**Visual:** `manager-invitations-desktop.html`  
**API:** `GET/POST /staff/invitations`, `POST .../resend`

### Steps

1. Table: email, target role, status, expiry, invitee/resend. Search by email uses `useDebouncedSearch` (500ms) on the already-loaded list.
2. Create form: `StaffInvitationCreateDialog` (`src/components/staff/invitation/`) — `POST /staff/invitations` `{ email, role }`. Role **Manager** control visible only to Admin; Manager submitting Manager → `403`.
3. `EMAIL_TAKEN` / `PENDING_INVITATION` inline errors.
4. Guest-order-only emails are allowed — do not block just because sale orders exist.
5. **Resend**: confirm that the previous link dies immediately; 7-day expiry restarts.
6. Copy: invitee will set password, names, optional photo on `auth-invitation-*.html`.

No Admin invitation option.

### Tests

1. Manager role option is hidden for a Manager caller; visible for Admin.
2. Map `EMAIL_TAKEN` / `PENDING_INVITATION` inline.
3. No Admin invitation option is offered.

---

## Sub-feature B — Staff roles

**Visual:** `admin-roles-desktop.html`  
**API:** `GET /staff/accounts`, `PATCH .../role`

### Steps

1. Admin-only list of Employee / Manager / Admin.
2. Toggle Employee ↔ Manager: `PATCH /staff/accounts/{accountId}/role` `{ role, version }`. Never send `CUSTOMER` or `ADMIN` even though the OpenAPI enum lists them.
3. Disable control on **self**, on **Admin** rows, and never offer `ADMIN` as a target.
4. Success toast. Demotion: if that user is you on another session, their next Manager page hits 403.
5. Confirmation: change is immediate (§2.4).

### Tests

1. Self row, Admin rows, and `ADMIN` target are not togglable.
2. Toggle only allows Employee ↔ Manager with `version`.

---

## Sub-feature C — VAT rates

**Visual:** `admin-vat-desktop.html`  
**API:** VAT routes in [routes.md](../../../java-spring-catalog/docs/routes.md) **Invitations, roles, VAT**

### Steps

1. Employee+ product form uses `GET /staff/vat-rates` `{ items }` (active + current inactive). Activate/deactivate: `POST .../activate` and `.../deactivate` (empty body).
2. Admin page create dialog (`StaffVatCreateDialog`): `POST /staff/vat-rates` `{ name, percentage }` — name 1–40 unique, percentage 0–100 (2 decimals); starts active.
3. Rename (`StaffVatRenameDialog`): `PATCH /staff/vat-rates/{id}` `{ name, version }` only (percentage is not patchable). Percentage edit (`StaffVatPercentDialog`) is hidden/disabled when `inUse`.
4. Activate / deactivate. Helper: existing products may keep a deactivated rate; new products cannot pick it.
5. Delete disabled when `inUse` (`409` `VAT_IN_USE`).
6. Duplicate name: 409.

### Tests

1. Percentage and delete controls are disabled when `inUse`.
2. Name uniqueness / `409` is shown on create and rename.
3. Product-form VAT select (Employee+) lists active + current inactive only.

---

## Done when

- Manager cannot invite Manager; Admin can.
- UI cannot promote anyone to Admin or change Customer↔staff.
- VAT percentage/delete blocked when products or order snapshots use the rate.
- Vitest coverage for each sub-feature above passes (no Playwright).
