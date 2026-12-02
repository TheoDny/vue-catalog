# Implementation plan: restock list, draft, send, supplier decision

Backend: [plan-restocks.md](../../../java-spring-catalog/docs/plans/plan-restocks.md). Product without supplier cannot be added — surface that from supplier links. Prefer **shadcn-vue** (`src/components/ui/`) for tables, forms, and confirmation dialogs — see [plan-global.md](plan-global.md) Visual rules.

---

## Traceability

| Kind | Location |
| --- | --- |
| Git | [git-workflow.md](../git-workflow.md) |
| Spec | §17, §20.2, §21, §23.5, §24 |
| API | `/staff/restocks*` |
| Visuals | `staff-restocks-desktop.html`, `staff-restock-draft-desktop.html`, `staff-restock-decision-desktop.html`, `staff-restock-detail-desktop.html` |

Routes: `/staff/restocks`, `/staff/restocks/:id` (draft vs sent vs terminal — same route, different view).

---

## Git branches

Work in **vue-catalog**. Follow [git-workflow.md](../git-workflow.md): update `develop`, create one `feature/<short-name>` branch per change, Conventional Commits on that branch only, merge `--no-ff` into `develop`, then delete the feature branch. Do not start from `master`/`main` and do not reuse a branch for a different change.

| Sub-feature | Branch to create from `develop` |
| --- | --- |
| A — List | `feature/staff-restocks-page` |
| B — Draft editor | `feature/staff-restock-draft-page` |
| C — Sent / decision | `feature/staff-restock-decision-page` |
| D — Terminal detail / history | `feature/staff-restock-detail-page` |

Create with `git checkout -b <branch> develop` after `git checkout develop && git pull`.

## Tests (this plan)

Write tests on the **same feature branch** as the UI. Use **Vitest** and **Vue Test Utils** for components; unit-test quantity/decision helpers. Mock `fetch` / Vue Query. **Do not** add Playwright, Cypress, or other browser E2E.

---

## Sub-feature A — List

**Visual:** `staff-restocks-desktop.html`

1. Filters apply only to **Needs attention**: search, multi-select status (DRAFT/SENT), multi-select supplier (`MultiFilterCombobox`). No date window — every action-needed restock is listed.
2. Columns: reference, supplier name, status, line count, created.
3. **Recently decided** is always the newest 5 terminal restocks, unfiltered. No “View all terminal restocks”.
4. Empty: §21 no restocks + create CTA when the API list is empty. When **Needs attention** has no rows (none exist, or filters match none), show `emptyCopy.restocksAttention` and keep **Recently decided**.
5. Create: pick **one** supplier → `POST /staff/restocks` `{ supplierId }` → draft screen.

### Tests

1. Empty list uses the §21 empty state + create CTA.
2. Create requires a supplier id before POST.

---

## Sub-feature B — Draft editor

**Visual:** `staff-restock-draft-desktop.html`  
**Spec:** §17.3

### Steps

1. Add only products **linked to that supplier**. Duplicate product forbidden in UI.
2. Ordered quantity ≥ 1 per line.
3. Manager+ optional **comment** per line; Employee+ sees comments read-only.
4. Save: `PATCH /staff/restocks/{id}` `{ version, lines: [{ productId, orderedQuantity, comment }] }`.
5. **Send**: confirmation (freezes lines, no stock change) → `POST .../send`. Need ≥1 line.
6. **Delete draft**: `DELETE /staff/restocks/{id}` (empty body), confirm, no stock change, back to list.
7. Drafts are shared — no “mine only” filter unless API adds it (it does not).

### Tests

1. Duplicate product cannot be added; product picker is limited to linked products.
2. Ordered quantity ≥ 1; Employee comment field is read-only.
3. Send is disabled with zero lines.

---

## Sub-feature C — Sent / decision

**Visual:** `staff-restock-decision-desktop.html`  
**Spec:** §17.5

### Steps

1. Lines frozen (SKU snapshots). No line edits.
2. Each accepted field **defaults to ordered quantity**.
3. Integer 0…ordered.
4. One confirm. Dialog: stock will increase by accepted > 0; irreversible; no supplier portal (§24 simulated decision — do not label the storefront; staff UI may say they record the supplier response).
5. `POST .../decision` `{ version, accepted: [{ productId, acceptedQuantity }] }`.

### Tests

1. Accepted fields default to ordered quantity and clamp to 0…ordered.
2. Line edits are not offered on `SENT`.
3. Confirm dialog copy includes stock increase and irreversibility.

---

## Sub-feature D — Terminal detail / history

**Visual:** `staff-restock-detail-desktop.html`  
**Spec:** §17.6

Show created by / sent by / decided by + timestamps, supplier snapshot, ordered vs accepted, comments. No further actions.

### Tests

1. Terminal view has no send/decision/delete actions.
2. Ordered vs accepted and actor timestamps are rendered from the payload.

---

## Done when

- Employee can complete §23.5 steps 4–6 from the UI.
- Decision cannot be opened twice.
- Comments are Manager-write / Employee-read.
- Vitest coverage for each sub-feature above passes (no Playwright).
