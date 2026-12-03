# Implementation plan: storefront home, catalog, product detail, navigation

Public discovery. Cart mutations: [plan-cart.md](plan-cart.md). Homepage **admin**: [plan-homepage.md](plan-homepage.md). Prefer **shadcn-vue** (`src/components/ui/`), including Carousel, Button, and Sheet — see [plan-global.md](plan-global.md) Visual rules.

Backend: [plan-storefront.md](../../../java-spring-catalog/docs/plans/plan-storefront.md).

---

## Traceability

| Kind | Location |
| --- | --- |
| Git | [git-workflow.md](../git-workflow.md) |
| Spec | §4–7, §3.10, §5, §16.7 stock messages, §19, §20.1, §21, §22.3 |
| API | `GET /api/v1/home`, `/categories`, `/catalog/products`, `/catalog/products/{productId}`, `POST /cart/lines` `{ productId, quantity }` or local Guest add |
| Visuals | `public-home-desktop.html`, `public-home-mobile.html`, `public-catalog-*.html`, `public-product-detail-*.html` |
| Mobile overlays | `states-mobile-overlays.html` (filters sheet, nav) |

Suggested routes: `/`, `/catalog`, `/products/:productId`. Catalog query string is the source of truth for `q`, `category`, `brand`, `availability`, `priceMin`, `priceMax`, `sort`, `page`.

---

## Git branches

Work in **vue-catalog**. Follow [git-workflow.md](../git-workflow.md): update `develop`, create one `feature/<short-name>` branch per change, Conventional Commits on that branch only, merge `--no-ff` into `develop`, then delete the feature branch. Do not start from `master`/`main` and do not reuse a branch for a different change.

| Sub-feature | Branch to create from `develop` |
| --- | --- |
| A — Shared storefront navigation | `feature/storefront-nav` |
| B — Home | `feature/storefront-home-page` |
| C — Catalog | `feature/storefront-catalog-page` |
| D — Product detail | `feature/storefront-product-page` |

Create with `git checkout -b <branch> develop` after `git checkout develop && git pull`.

## Tests (this plan)

Write tests on the **same feature branch** as the UI. Use **Vitest** and **Vue Test Utils** for components; unit-test catalog query builders, stock-message helpers, and Pinia Guest add-to-cart. Mock `fetch` / Vue Query. **Do not** add Playwright, Cypress, or other browser E2E.

---

## Sub-feature A — Shared storefront navigation

**Spec:** §4  
**Visuals:** topbar + `dept-nav` on all public mockups  
**Layout:** wrap storefront pages in `StorefrontLayout` (header + default slot), same pattern as `StaffLayout`. Account pages nest `AccountLayout` inside it. Staff homepage preview uses `<StorefrontLayout desktop preview>`.

### Steps

1. Logo **MyCatalog** → `/`.
2. Search placeholder **Search products and brands**; submit → `/catalog?q=…` (and page 1). Debounce optional (`@vueuse/core`).
3. `GET /categories` `{ items }` (three-level tree). Click → `/catalog?category={slug}`.
4. **Browse all** → `/catalog` without category.
5. **Account**: Guest → `/login`; Customer → `/account`; Employee+ may open storefront but header should offer **staff workspace** route (§4).
6. **Cart · N**: item count from Guest Pinia cart or `GET /cart` `itemCount`.
7. Employee+: add-to-cart allowed; later confirm disabled ([plan-checkout.md](plan-checkout.md)).

Mobile: collapse search/nav per `public-*-mobile.html` and `states-mobile-overlays.html`.

### Tests

1. Search submit goes to `/catalog?q=…` with page 1.
2. Category click uses `/catalog?category={slug}`.
3. Account target: Guest `/login`, Customer `/account`, Employee+ staff workspace link present.
4. Cart badge uses Guest store or `itemCount`.

---

## Sub-feature B — Home

**Spec:** §5  
**Visuals:** `public-home-desktop.html`, `public-home-mobile.html`  
**API:** `GET /api/v1/home`

### Render order (content required, layout from mockup)

1. Global nav + search.
2. Direct links to selected top-level categories (`topLevelCategories`).
3. Header **Carousel** (shadcn-vue Carousel / Embla): each slide image + optional overlay copy + click navigates to `href` (internal path only). Empty carousel uses `hero` copy (SPA fallbacks if blank).
4. **Our selections**: heading always that string; description from `selections.description`; up to 8 equal product cards from `selections.products` in API order.
5. Route to complete catalog.

### Product cards (same as catalog, §6.6)

Primary image or placeholder, brand, name, TTC, stock message, **one-item Add to cart** (no qty stepper, no View-only substitute). Name/image → product detail.

### Our selections empty / hidden

If `selections.products` empty: keep heading, CTA to catalog (§5.3, §21). Out of stock: still show card + `Out of stock`.

### Tests

1. Carousel slides navigate to `href` (internal path).
2. Empty `selections.products` keeps **Our selections** heading + catalog CTA.
3. Out-of-stock published cards still render with `Out of stock`.
4. Product card Add to cart is one-item (no qty stepper).

---

## Sub-feature C — Catalog

**Spec:** §6  
**Visuals:** `public-catalog-desktop.html`, `public-catalog-mobile.html`  
**API:** `GET /api/v1/catalog/products`

### Steps

1. Title **Catalog**; subtitle per mockup.
2. In-catalog search + **Sort** control: Name A-Z (default `NAME_ASC`), Name Z-A, Price ascending, Price descending. No relevance.
3. Sidebar (desktop) / overlay (mobile):
   - Category tree from `GET /categories`; **All products**. Query `category={slug}` includes descendants of that node. Repeatable; OR across selected categories.
   - Brand: repeatable query `brand` (OR). Checkbox options come from `facets.brands` on `GET /catalog/products` (all matching products, not only the current page). The facet list ignores the `brand` query so other brands stay available.
   - Availability: single **In stock** (`availability=IN_STOCK`). Helper: out-of-stock stay listed unless this filter is on.
   - Price Min € / Max € inclusive. Invalid range: show validation, do not send.
4. Applied filters as removable chips; **Clear all filters** keeps `q`.
5. Any change of search/category/filter/sort resets `page` to 1.
6. Grid of `ProductSummary` cards (spec default 27 per page from the API).
7. Pagination: previous, next, first, last, visible page numbers. Keep query params. “Showing X–Y” uses `catalogShowingRange` from the page payload, not a hardcoded client size.
8. Empty: §21 empty catalog — explain no match, offer clear search/filters (`states-loading-empty-desktop.html`).
9. Loading skeletons from the same states mockup.

### Stock on cards

| Payload | Copy | Buyable |
| --- | --- | --- |
| `stockQuantity === 0` | `Out of stock` | disable add |
| `1..5` | `Only N left` | add 1, cap later |
| field absent | no message | add |

Nobody shows exact stock in filter counts.

### Tests

1. Query builder: default `sort=NAME_ASC`; `category` is a repeatable slug; `brand` is repeatable; filter/sort/search reset `page` to 1; `Clear all` keeps `q`. Brand checkboxes use `facets.brands`.
2. Invalid price range is rejected client-side and not sent.
3. Stock helper: 0 → `Out of stock` + disabled add; 1–5 → `Only N left`; omitted → no message.
4. Empty result uses the catalog empty state.

---

## Sub-feature D — Product detail

**Spec:** §7  
**Visuals:** `public-product-detail-desktop.html`, `public-product-detail-mobile.html`  
**API:** `GET /api/v1/catalog/products/{productId}`

### Steps

1. `404` (unknown or hidden) → not-found storefront state; **Return home** / **Open catalog** (`states-errors-access-desktop.html`). Do not reveal that a hidden SKU exists.
2. Gallery in `sortOrder`; brand, name, TTC.
3. Render `descriptionHtml` as HTML for the staff editor schema (paragraphs, headings, bold, italic, underline, lists, blockquote, text alignment, links). **Not** escaped plain text.
4. Category path breadcrumbs → catalog with that slug.
5. Stock message same table as cards.
6. Quantity selector + Add to cart **only when buyable**. If stock hits 0 while open, next add fails and refresh detail.
7. No reviews, favorites, related, variants.

Employee+ opening a **hidden** product must use staff product form, not this page.

### Tests

1. `404` uses storefront not-found (no “hidden SKU” copy).
2. `descriptionHtml` is rendered as HTML, not escaped plain text.
3. Quantity + Add to cart hidden when not buyable.

---

## Add to cart from Home/Catalog

Guest: increment local Pinia `{ productId, quantity }`, cap after `POST /cart/validate` or optimistic then validate. Session: `POST /api/v1/cart/lines` `{ productId, quantity: 1 }`. Toast if `CAPPED`. Update cart badge.

### Tests

1. Guest add increments Pinia `{ productId, quantity }`.
2. Session add posts `{ productId, quantity: 1 }`; `CAPPED` toasts and badge updates.

---

## Done when

- Default sort is Name A-Z including search.
- Home Add to cart is the same one-item action as catalog.
- Hidden product URLs look like unknown products.
- Vitest coverage for each sub-feature above passes (no Playwright).
