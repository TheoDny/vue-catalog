# Implementation plan: Manager homepage selections and preview

Backend: [plan-homepage.md](../../../java-spring-catalog/docs/plans/plan-homepage.md). Shopper Home: [plan-storefront.md](plan-storefront.md). Prefer **shadcn-vue** (`src/components/ui/`), including Carousel — see [plan-global.md](plan-global.md) Visual rules.

---

## Traceability

| Kind | Location |
| --- | --- |
| Git | [git-workflow.md](../git-workflow.md) |
| Spec | §3.10, §5, §20.2, §21, §23.5.9 |
| API | `/staff/homepage*` |
| Visuals | `manager-homepage-desktop.html`, `public-home-desktop.html` (preview target) |

Route: `/staff/homepage`. Manager+ only.

---

## Git branches

Work in **vue-catalog**. Follow [git-workflow.md](../git-workflow.md): update `develop`, create one `feature/<short-name>` branch per change, Conventional Commits on that branch only, merge `--no-ff` into `develop`, then delete the feature branch. Do not start from `master`/`main` and do not reuse a branch for a different change.

| Sub-feature | Branch to create from `develop` |
| --- | --- |
| A — Load configuration | `feature/staff-homepage-load` |
| B — Header carousel | `feature/staff-homepage-carousel` |
| C — Our selections | `feature/staff-homepage-selections-ui` |
| D — Preview | `feature/staff-homepage-preview` |

Create with `git checkout -b <branch> develop` after `git checkout develop && git pull`.

## Tests (this plan)

Write tests on the **same feature branch** as the UI. Use **Vitest** and **Vue Test Utils** for components; unit-test href validators and selection helpers. Mock `fetch` / Vue Query. **Do not** add Playwright, Cypress, or other browser E2E.

---

## Sub-feature A — Load configuration

`GET /staff/homepage` returns `version`, `selectionsDescription`, `hero` (`kicker`, `title`, `ctaLabel`, `ctaHref`), `carousel[]` (`id`, `sortOrder`, `imageUrl`, `href`, `kicker`, `title`, `ctaLabel`), `selections[]` (`productId`, `sortOrder`, `displayable`), and `warnings`. Show `warnings` when a selection product is hidden (§5.3). Keep those products in the configured list so staff can remove or replace them.

### Tests

1. `warnings` are displayed when a selection has `displayable: false` (hidden).
2. Warned products remain in the configured list (not auto-removed).

---

## Sub-feature B — Header carousel

Max **8**.

1. Add image: crop optional; JPEG/PNG/WebP; `POST /staff/homepage/carousel` multipart: part `file` and form field `href`.
2. **Edit link** explicit control — `PATCH /staff/homepage/carousel/{itemId}` `{ href, kicker, title, ctaLabel }` — not implicit click on the image. Overlay fields are optional; blank `ctaLabel` hides the overlay button.
3. Validate href in the form before submit:
   - starts with `/`
   - no `http:`, `//`, fragment-only
   - catalog: `/catalog?category=…` not `/catalog/audio`
4. Reorder: `PUT /staff/homepage/carousel/order` `{ itemIds }`; delete `DELETE .../carousel/{itemId}` (repack server-side).
5. Use the same shadcn Carousel as Home for the live preview strip.

### Tests

1. Href validator: accept `/catalog?category=audio`; reject `http:`, `//`, fragment-only, and `/catalog/audio`.
2. Max 8 slides: add is disabled at the limit.
3. Edit-link uses explicit PATCH, not image click.

---

## Sub-feature C — Our selections

1. Description 0–64 chars plus empty-carousel `hero` copy: `PATCH /staff/homepage` `{ version, selectionsDescription, hero }`.
2. Ordered product picker, max 8: `PUT /staff/homepage/selections` `{ version, productIds }`.
3. Hidden products may remain in the config; preview/storefront skip them.
4. Heading on the storefront is always **Our selections**.

### Tests

1. `selectionsDescription` Zod max 64 characters; PATCH/PUT always send `version`.
2. Product picker refuses more than 8 ids.
3. Heading string is always **Our selections**.

---

## Sub-feature D — Preview

**Spec:** §3.10

Render the **same Home page** component (carousel, categories, selections, Add to cart chrome).

In preview mode:

- carousel, category, product, and **Add to cart** are **inert**
- no navigation
- no cart mutation

### Tests

1. Preview mode marks carousel, category, product, and Add to cart as inert.
2. Preview handlers must not call cart mutations or `router.push`.

---

## Done when

- Invalid `/catalog/:slug` links are refused in the UI and by API errors. Storefront Home also runs `homepageSafeHref` before `RouterLink`. Save validates every carousel and hero href before any PATCH/reorder.
- Preview cannot change any cart.
- A published product appears in Our selections only after it is added here.
- Vitest coverage for each sub-feature above passes (no Playwright).
