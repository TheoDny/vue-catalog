# Implementation plan: staff workspace shell, routing, and role gates

Shared chrome for every staff screen. Individual features have their own plans. Prefer **shadcn-vue** (`src/components/ui/`), especially Sidebar, Button, and Sheet — see [plan-global.md](plan-global.md) Visual rules.

---

## Traceability

| Kind | Location |
| --- | --- |
| Git | [git-workflow.md](../git-workflow.md) |
| Spec | §1.2, §2.2–2.4, §4, §19, §21 |
| API | `GET /me`; 401/403 from any staff route |
| Visuals | Sidebar on `staff-stock-desktop.html` and other `staff-*` / `manager-*` / `admin-*` mockups; `states-errors-access-desktop.html` |

Default landing after Employee+ login: **Stock list** `/staff/stock` (§1.2, §2.2).

Staff (and account) screens keep the `views/` vs `lib/` split, nested by domain: `src/views/staff/<domain>/` for pages (`_shared` for `StaffResourceView.vue`), `src/lib/staff/<domain>/` for helpers and tests (`_shared` for nav, record parsers, viewport). Customer account uses the same pattern under `src/views/account/` and `src/lib/account/`. URLs are unchanged.

List search fields use `useDebouncedSearch` (`src/composables/useDebouncedSearch.ts`): the input updates on each keystroke, and the applied term waits **500ms** after typing stops. Server lists (stock `q`, supplier product picker) put that delayed term in the Vue Query key so a six-letter word is one GET, not six. Client-filtered lists (invitations, orders, restocks, suppliers, roles, VAT) use the same pause so the behaviour matches. Select filters stay immediate. Storefront header and catalog search still submit on Enter.

`isSearching` is true from the **first keystroke** until the delayed term matches (and, on server lists, until `trackFetching` sees the GET finish). Show `SearchBusyIcon` (`RiLoader4Line` + `animate-spin`) in the field; do not swap the page for `PageSkeleton` on a search refetch.

---

## Git branches

Work in **vue-catalog**. Follow [git-workflow.md](../git-workflow.md): update `develop`, create one `feature/<short-name>` branch per change, Conventional Commits on that branch only, merge `--no-ff` into `develop`, then delete the feature branch. Do not start from `master`/`main` and do not reuse a branch for a different change.

| Sub-feature | Branch to create from `develop` |
| --- | --- |
| A — Sidebar information architecture | `feature/staff-shell-sidebar` |
| B — Router guards | `feature/staff-shell-guards` |
| C — CSRF and session expiry | `feature/staff-shell-csrf-session` |
| D — Viewport | `feature/staff-shell-viewport` |

Create with `git checkout -b <branch> develop` after `git checkout develop && git pull`.

## Tests (this plan)

Write tests on the **same feature branch** as the UI. Use **Vitest** and **Vue Test Utils** for the shell; unit-test Vue Router guards, nav visibility by role, and fetch CSRF helpers. Mock `GET /me`. **Do not** add Playwright, Cypress, or other browser E2E.

---

## Sub-feature A — Sidebar information architecture

Match `staff-stock-desktop.html`:

1. **MyCatalog** / **Staff workspace**.
2. **Open storefront ↗** — storefront remains browsable (§4) with cart; confirm PREORDER disabled.
3. **OPERATIONS:** Stock, Restocks, Sale orders.
4. **CATALOG:** Products; Manager+ also Categories, Suppliers, Homepage.
5. **ADMIN** (role-gated): Logs (Manager+), Invitations (Manager+), Staff roles (Admin), VAT (Admin; Employee+ may need VAT read-only on product form only).
6. Top-right header (same pattern as the storefront): avatar, first name → `/staff/profile`, icon **Log out**.

Show/hide items with §19. Manager demoted while a Manager page is open: next mutation/GET `403` → redirect to Stock + access-denied state (§2.4, §21).

### Tests

1. Employee: Operations + Products + profile; no Categories/Suppliers/Homepage/Admin.
2. Manager+: Categories, Suppliers, Homepage, Logs, Invitations; no Staff roles / VAT admin.
3. Admin: full Admin section.

---

## Sub-feature B — Router guards

1. Boot: `GET /me` with cookie. `401` is Guest. Any other failure leaves the session unknown (`loaded` stays false) so chrome must not switch to the Guest cart.
2. Unauthenticated staff URL → login with `redirect` back (then Employee+ still land stock if no redirect? If they requested a protected staff URL, return there after login).
3. Customer hitting `/staff/*` → **You cannot open this area** (`states-errors-access-desktop.html`) + **Go to allowed area** (catalog/account). Do not leak staff data.
4. Employee hitting Manager+/Admin routes → same 403 page, no resource names/ids from the forbidden payload.

### Tests

1. Unauthenticated `/staff/*` → login with `redirect`.
2. Customer `/staff/*` → access-denied; no staff payload fields.
3. Employee on Manager route → 403 page without resource ids.

---

## Sub-feature C — CSRF and session expiry

1. All `POST/PATCH/PUT/DELETE` send `X-Catalog-Request: 1`.
2. `401` mid-session → **Session expired** card → **Go to login**.
3. `409` `VERSION_CONFLICT` → **DATA CHANGED** pattern on `states-errors-access-desktop.html`; reload resource.

### Tests

1. Mutating fetch helper always sets `X-Catalog-Request: 1`.
2. `401` maps to session-expired + login CTA.
3. `409` `VERSION_CONFLICT` maps to DATA CHANGED.

---

## Sub-feature D — Viewport

Staff mockups are **desktop**. Storefront/customer have explicit mobile mockups.

On viewports below **768px** (`staffSidebarStacked`), do not stack the sidebar above the page: it takes the whole screen. Hide the persistent aside, put a hamburger + **MyCatalog** in the content header, and open the **same** nav in a left shadcn **Sheet**. Close the sheet on route change. From 768px the sidebar stays beside content.

Profile and **Log out** stay in the top-right header on every width.

### Tests

1. Shell renders the same nav items in the mobile sheet as in the desktop aside; no extra staff-mobile routes.
2. Narrow chrome exposes **Open navigation**; the aside is `hidden` until `md`.

---

## Done when

- Employee+, Manager+, Admin see the correct nav subset.
- Forbidden routes never display private order/account/staff fields (§21).
- Storefront is reachable without mixing shopper confirm into staff identity.
- Vitest coverage for each sub-feature above passes (no Playwright).
