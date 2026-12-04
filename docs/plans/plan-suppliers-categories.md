# Implementation plan: suppliers and category tree (Manager+)

Employee+ may **view** supplier list/detail and assign an existing leaf on the product form. Create/rename/link: Manager+. Prefer **shadcn-vue** (`src/components/ui/`) for tables, trees, forms, and dialogs — see [plan-global.md](plan-global.md) Visual rules.

Backend: [plan-suppliers-categories.md](../../../java-spring-catalog/docs/plans/plan-suppliers-categories.md).

---

## Traceability

| Kind | Location |
| --- | --- |
| Git | [git-workflow.md](../git-workflow.md) |
| Spec | §3.2, §3.4, §19, §20.2, §21 |
| API | `/staff/suppliers*`, `/staff/categories*`, product `PUT/DELETE .../suppliers/{id}` |
| Visuals | `manager-suppliers-desktop.html`, `manager-supplier-detail-desktop.html`, `manager-categories-desktop.html` |

Routes: `/staff/suppliers`, `/staff/suppliers/:id`, `/staff/categories`. Hide write controls for Employee.

---

## Git branches

Work in **vue-catalog**. Follow [git-workflow.md](../git-workflow.md): update `develop`, create one `feature/<short-name>` branch per change, Conventional Commits on that branch only, merge `--no-ff` into `develop`, then delete the feature branch. Do not start from `master`/`main` and do not reuse a branch for a different change.

| Sub-feature | Branch to create from `develop` |
| --- | --- |
| A — Supplier list | `feature/staff-suppliers-page` |
| B — Supplier detail and product links | `feature/staff-supplier-detail-page` |
| C — Category tree | `feature/staff-categories-page` |

Create with `git checkout -b <branch> develop` after `git checkout develop && git pull`.

## Tests (this plan)

Write tests on the **same feature branch** as the UI. Use **Vitest** and **Vue Test Utils** for components; unit-test form schemas and Employee vs Manager control visibility. Mock `fetch` / Vue Query. **Do not** add Playwright, Cypress, or other browser E2E.

---

## Sub-feature A — Supplier list

**Visual:** `manager-suppliers-desktop.html`

1. Search by name, page 50. UI follows `manager-suppliers-desktop.html`: title **Supplier coverage**, `StaffKpiGrid` (suppliers / linked / no-supplier / needs attention), card network, create in a dialog. Linked/unassigned KPI counts come from `GET /staff/products?supplier=ANY|NONE` because the supplier list DTO is `id`, `name`, `updatedAt` only.
2. Create: `StaffSupplierCreateDialog` — `POST /staff/suppliers` `{ name, description }` — unique name + description 1–2000.
3. No delete, no active toggle.
4. Row opens detail (`Manage >`).

### Tests

1. Create form: unique name + description 1–2000.
2. No delete or active-toggle control.
3. Employee: create hidden; Manager+: create visible.

---

## Sub-feature B — Supplier detail and product links

**Visual:** `manager-supplier-detail-desktop.html`

1. Edit name/description (Manager+): `PATCH /staff/suppliers/{id}` `{ name, description, version }`. UI follows `manager-supplier-detail-desktop.html`.
2. Linked products table with thumbnail, SKU, visibility, leaf path, exact stock. Empty: §21 **no products linked** — CTA to link. Rows overlay `GET /staff/products?supplier={id}` onto the thin `products[]` (`id`, `sku`, `name`) so images and stock appear.
3. Link: `StaffProductPickerDialog`, multi-select with thumbnails → one `PUT /staff/products/{productId}/suppliers/{supplierId}` per selected product. The same dialog adds lines on a restock draft (`supplier` query, local lines until save).
4. Unlink allowed even with restock history; show the mock unlink note (history snapshot stays).
5. Restock history remains readable via restock screens (snapshots).

### Tests

1. Empty linked products use the §21 empty state.
2. Unlink warning copy is shown; unlink still allowed.
3. Employee cannot edit name/description.

---

## Sub-feature C — Category tree

**Visual:** `manager-categories-desktop.html`  
**Spec:** §3.2

### Steps

1. Render exactly three levels. Example descriptions: Electronics `Audio, power & accessories`, Audio empty, Coffee & tea `Which team are you?`.
2. Manager+: create child (block 4th level) `POST /staff/categories` `{ parentId, name, description }`; rename/description `PATCH /staff/categories/{id}` `{ name, description, version }` (description 0–32 chars); unique name among siblings.
3. Delete: disabled/error while children or products exist.
4. Employee+: read-only tree on this page (or hide page and only use tree on product form).

### Tests

1. Create child is blocked at level 4.
2. Description Zod 0–32; sibling-name uniqueness error is shown.
3. Delete disabled while children or products exist.
4. Employee tree is read-only.

---

## Done when

- Employee cannot POST/PATCH/DELETE categories or suppliers.
- Leaf-only assignment is enforced in the product form select.
- Unlink does not attempt hard-delete of supplier.
- Vitest coverage for each sub-feature above passes (no Playwright).
