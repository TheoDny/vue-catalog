# Implementation plan: stock list, product form, publication, movements

Workspace chrome: [plan-staff-workspace.md](plan-staff-workspace.md). Backend: [plan-staff-products.md](../../../java-spring-catalog/docs/plans/plan-staff-products.md). Prefer **shadcn-vue** (`src/components/ui/`) for tables, filters, forms, and dialogs — see [plan-global.md](plan-global.md) Visual rules.

---

## Traceability

| Kind | Location |
| --- | --- |
| Git | [git-workflow.md](../git-workflow.md) |
| Spec | §3.1, §16, §20.2, §21, §23.5 |
| API | `/staff/products*`, `/staff/stock/movements`, `GET /staff/vat-rates`, `GET /staff/categories` |
| Visuals | `staff-stock-desktop.html`, `staff-product-form-desktop.html`, `staff-stock-movements-desktop.html` |

Routes: `/staff/stock`, `/staff/products/new`, `/staff/products/:id`, `/staff/stock/movements`.

---

## Git branches

Work in **vue-catalog**. Follow [git-workflow.md](../git-workflow.md): update `develop`, create one `feature/<short-name>` branch per change, Conventional Commits on that branch only, merge `--no-ff` into `develop`, then delete the feature branch. Do not start from `master`/`main` and do not reuse a branch for a different change.

| Sub-feature | Branch to create from `develop` |
| --- | --- |
| A — Stock list | `feature/staff-stock-page` |
| B — Product create / edit | `feature/staff-product-form` |
| C — Publish / unpublish | `feature/staff-product-publish-ui` |
| D — Stock movements registry | `feature/staff-stock-movements-page` |

Create with `git checkout -b <branch> develop` after `git checkout develop && git pull`.

## Tests (this plan)

Write tests on the **same feature branch** as the UI. Use **Vitest** and **Vue Test Utils** for components; unit-test SKU/Zod helpers and filter query builders. Mock `fetch` / Vue Query. **Do not** add Playwright, Cypress, or other browser E2E.

---

## Sub-feature A — Stock list (default landing)

**Spec:** §16.2  
**Visual:** `staff-stock-desktop.html`  
**API:** `GET /api/v1/staff/products`

### Steps

1. Page title **Stock** / subtitle **Exact quantities and catalog publication**.
2. KPI cards if the mockup includes them (total products, low stock 1–5, out of stock, unpublished) — derive from list filters or extra counts if the API list `totalItems` under those query combos.
3. Search SKU/name/brand (`q`). Apply `q` **500ms** after the last keystroke (`useDebouncedSearch`); do not GET on every letter. Show `SearchBusyIcon` from the first letter until that GET finishes. Publication / stock / supplier selects stay immediate.
4. Filters: `category` (UUID or slug, exact match), `published=true|false`, `stock=OUT|LOW`, `supplier=NONE|ANY|{uuid}`.
5. Columns: primary image, SKU, name, brand, category, **exact** stock, publication, TTC + VAT, supplier count, last update.
6. Row actions: edit product, open movements **preselected** for that product (`?productId=`), start restock (if supplier linked).
7. Pagination 50. Empty: useful next action (create product).
8. Employee+ see exact stock always (never the shopper 1–5 hiding).

### Tests

1. Query builder maps `q`, category, published, `stock=OUT|LOW`, supplier `NONE`/`ANY`/id.
2. Exact `stockQuantity` is shown (never 1–5 hiding).
3. Empty list offers create product.

---

## Sub-feature B — Product create / edit

**Visual:** `staff-product-form-desktop.html`  
**API:** `POST` / `GET` / `PATCH /staff/products/{id}`

`POST` body: `{ sku, name, brand, priceTtc, vatRateId, categoryId, descriptionHtml }`.  
`PATCH` body: `{ name, brand, priceTtc, vatRateId, categoryId, descriptionHtml, version }` — do **not** send `sku` (API rejects it).

### Form sections

1. SKU: editable **only on create**; show immutable after. Client regex `^[A-Za-z0-9._-]{1,64}$`, trim; `SKU_TAKEN`.
2. Name, brand, TTC > 0, active VAT select (`GET /staff/vat-rates` — include inactive if current product still uses it, but new assignment active-only).
3. Leaf category only (tree from `GET /staff/categories`).
4. TipTap in `ProductDescriptionEditor` (`@tiptap/vue-3` StarterKit + `@tiptap/extension-text-align`): headings, bold, italic, underline, lists, blockquote, text alignment. No images/embeds/tables/code. Plain-text length 1–1000 after strip.
5. Images: 0–3; crop UI then `POST .../images` multipart `file`; reorder `PUT .../images/order` `{ imageIds }`; delete. JPEG/PNG/WebP.
6. `version` on every save. Publish/unpublish: `POST .../publish` and `.../unpublish` `{ version }`.

Hidden products are clearly marked **hidden** on this staff screen (§7).

Manager+ block: link/unlink suppliers (`PUT/DELETE .../suppliers/{id}`). Employee sees supplier list read-only.

### Tests

1. SKU regex `^[A-Za-z0-9._-]{1,64}$`; SKU input disabled on edit.
2. TTC > 0; leaf category only; TipTap length 1–1000 after strip.
3. Employee: supplier list read-only; Manager+: link/unlink controls present.

---

## Sub-feature C — Publish / unpublish

Buttons on the form.

1. Publish: confirm requirements (image + leaf). `409` `PUBLISH_REQUIREMENTS` inline.
2. Stock may be 0 — do not block.
3. Unpublish: always enabled; copy that storefront hides it and unpaid PREORDER pay will fail until republished.

### Tests

1. Publish maps `409` `PUBLISH_REQUIREMENTS` inline; stock 0 does not disable publish.
2. Unpublish control is always enabled.

---

## Sub-feature D — Stock movements registry

**Spec:** §16.5  
**Visual:** `staff-stock-movements-desktop.html`  
**API:** `GET /staff/stock/movements`

### Steps

1. Newest first, page 50.
2. Filters: `productId`, `reason`, `from`, `to` (ISO dates), `page`.
3. Columns: product name/SKU snapshots, signed delta, resulting qty, reason, sale-order or restock reference (text remains if PREORDER hard-deleted), actor, time.
4. Link to retained order/restock when id still exists; otherwise show reference text only.
5. No edit/delete controls.
6. Empty state §21.

### Tests

1. Filters encode `productId`, `reason`, `from`, `to`, `page`.
2. No edit/delete controls; empty state when the page has no rows.
3. Deleted PREORDER still shows reference text without a live link.

---

## Done when

- Create starts hidden stock 0 and SKU cannot change later.
- TipTap HTML is saved and not shown as raw tags in staff preview.
- Movements are read-only and filterable by product from the stock row.
- Vitest coverage for each sub-feature above passes (no Playwright).
