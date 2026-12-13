---
title: Send restock 409 happens when lines are only in the UI
author: Theo
date: 2026-12-02
branch: feature/staff-restock-send
id: l-610eb4be
scope: repo
status: active
src: agent
touches:
  - src/lib/staff/restock/restockDisplay.test.ts
  - src/lib/staff/restock/restockDisplay.ts
  - src/views/staff/restock/StaffRestockDetailView.vue
---

## Decided
- POST /staff/restocks/{id}/send returns 409 CANCEL_NOT_ALLOWED when the draft has no persisted lines, or when it is already not DRAFT.
- Send restock in the draft UI must PATCH the current lines first, then POST send. Visible lines in the form are not enough.
- A second send after success is also 409 ("Not a draft"); refetch and treat SENT as success.

## Tried and ruled out
- Treating the 409 as VERSION_CONFLICT on send: send has no version body. Stale version only applies to PATCH/decision.
- Backend send itself is fine when lines are saved; a direct POST /send on a draft with lines returns 200.

## Watch out
- restockVersion must default to 0 (JPA @Version start), not 1.
- Mutating restock endpoints should flush before returning detail so the JSON version matches the DB.

In the code:
- StaffRestockService.send throws conflict "No lines." / "Not a draft."
- StaffRestockDetailView send() now persistDraft (PATCH) then POST /send
