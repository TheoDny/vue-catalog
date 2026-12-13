# Frontend dependencies

This is an **anticipated** list for the Vue storefront and staff workspace (`vue-catalog`).
It can change during development: packages may be added, replaced, or dropped when a use
case needs it. It is not a lock-in and does not pin patch versions.

Copy `.env.example` from the repository root to `.env`. Do not commit `.env`.
The frontend env file is **independent** of the backend env file, even when values match.

Stack identity: **Vue 3**, **Vite**, **TypeScript**, package manager **bun**.
The UI language is English only; there is no i18n library.

Related: [Functional specification](FUNCTIONAL_SPECIFICATION.md),
[visual mockups](visuals/),
[frontend env example](../.env.example).

---

## Project bootstrap

Initialize with the agreed shadcn-vue Vite preset (colors and other CSS tokens may change afterwards):

```bash
bunx --bun shadcn-vue@latest init --preset a32Cvgfo --template vite --pointer
```

That command is expected to pull Vue, Vite, TypeScript, Tailwind CSS, Reka UI primitives,
and the shadcn-vue component workflow. After init, add the libraries below as needed.

Add shadcn-vue **Sonner** (toasts) and **Carousel** from that same kit — do not add a
second toast or carousel library:

```bash
bunx --bun shadcn-vue@latest add sonner
bunx --bun shadcn-vue@latest add carousel
```

---

## Application libraries

| Package | Role in this catalog |
| --- | --- |
| `vue-router` | Client routes for the public storefront, customer account, auth (login, register, invitation, password reset), Guest unpaid `PREORDER` token pages, order-access links (`/orders/:token`), and the staff workspace (stock, products, restocks, orders, suppliers, VAT, roles, homepage). One SPA; role gates happen after the session cookie is known. |
| `pinia` | Client state that is not server cache: the signed-in identity shown in headers, staff/customer chrome, and the **Guest cart** (product id + quantity only, per §3.5). Customer and Employee+ carts stay on the API. |
| `pinia-plugin-persistedstate` | Persist the Guest cart on the device so a refresh or later login can merge it into the Customer cart. Do not persist session secrets; authentication is the HTTP-only cookie from the API. |
| `@tanstack/vue-query` | Server state: catalog search/filter/sort/pagination, product detail, stock lists, sale orders, restocks, VAT, invitations, sessions. Handles loading/empty/error screens from the mockups, retries, and invalidation after mutations (add to cart, pay, publish, accept restock). |
| `zod` | Shared TypeScript schemas for forms and for API payloads the client must trust before submit (address, auth, product fields, SKU pattern, TTC price > 0, invitation email). |
| `vee-validate` + `@vee-validate/zod` | Bind those Zod schemas to the mockup forms (login, register, addresses, product edit, VAT, restock quantities, cancellation motive) so field errors match the visual specs. |
| `@tiptap/vue-3` + `@tiptap/starter-kit` + `@tiptap/extension-text-align` | Product description is edited in `ProductDescriptionEditor`: StarterKit plus text alignment. Toolbar: headings, bold, italic, underline, lists, blockquote, align. No images, embeds, tables, or code blocks. Render the stored HTML on product detail; strip tags to plain text for search display. |
| `vue-advanced-cropper` | Staff profile photo: crop to a **256 × 256** square before upload. Also a convenient crop UI for product and homepage carousel images before they are sent to the API (the API still validates and resizes; see backend dependencies). |
| `@vueuse/core` | Small browser helpers used by the mockups: debounced catalog search, media-query breakpoints for desktop vs mobile layouts, clipboard for copying an order reference when needed. |

Native `fetch` is enough together with Vue Query. Do not add Axios unless a later need appears.

---

## UI kit (shadcn-vue)

Use components from the preset rather than extra visual libraries. Every storefront and staff screen should compose **as much as possible** from shadcn-vue primitives in `src/components/ui/`; add missing pieces with `bunx --bun shadcn-vue@latest add <name>` instead of custom equivalents.

| Piece | Role in this catalog |
| --- | --- |
| shadcn-vue / Reka UI (preset) | Buttons, inputs, selects, dialogs, sheets, tables, tabs, pagination, sidebar, and form controls for storefront and staff screens. |
| shadcn-vue **Sonner** (`vue-sonner` as the peer it installs) | Confirmations and feedback: cart merge adjustments, stock caps, save/publish, restock accepted, role change, session revoked. Matches `states-confirmations-feedback-desktop.html`. |
| shadcn-vue **Carousel** (Embla as the peer it installs) | Homepage header carousel: at most **eight** ordered images, each linking to an internal route. Manager homepage preview uses the same carousel. |
| `lucide-vue-next` (typically installed with the preset) | Icons in nav, empty states, and actions. |

---

## Environment variables

Vite only exposes variables prefixed with `VITE_` to the browser. The SPA **must not**
receive Garage secret keys, SMTP credentials, or the database URL.

| Variable | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` | Spring API origin (for example `http://localhost:8080`). All JSON calls and cookie-authenticated `fetch` go here, with credentials included. |
| `VITE_PUBLIC_MEDIA_BASE_URL` | Public Garage website origin for `PUBLIC` media (catalog, product, carousel). Build image `src` as `{VITE_PUBLIC_MEDIA_BASE_URL}/{object_key}` (or the exact public URL shape Garage is configured with). Private objects are not loaded with this base URL. |

See [`.env.example`](../.env.example).

---

## Intentionally not using (for now)

| Package | Why not |
| --- | --- |
| `vue-i18n` | UI language is English only (§ document purpose). |
| Axios / `ofetch` | Vue Query + `fetch` covers the REST API. |
| A second toast or carousel library | Sonner and Carousel come from shadcn-vue. |
| Direct AWS / Garage SDK in the browser | Only the backend holds S3 credentials. |
| Stripe, Mapbox, carrier widgets | Payments, maps, and carriers are out of scope or simulated on the server. |
| Pinia persist for auth tokens | Sessions are server-side cookies, listable and revocable per §2.7. |
