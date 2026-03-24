# Frontend review checklist

Use this when analyzing AI-generated (or any) frontend output—parallel to how you review backend: schemas, models, APIs, business rules, relationships.

---

## 1. Contract with the API (the “schemas” of the UI)

- **Queries/mutations match reality:** Field names, variables, and types align with the real GraphQL schema (or REST). Mismatches often show up only at runtime or after codegen.
- **Codegen is the source of truth:** If code hand-writes types or ignores generated hooks, you lose the same guarantees you get from Pydantic on the backend.
- **Refetch / cache:** After a mutation, does the UI **show fresh data** (refetch, cache update, or invalidation)? Stale lists after “create expense” are a common bug.

---

## 2. Business rules on the client

- **Client vs server validation:** The UI may block bad input, but **authoritative rules stay on the server**. Check that backend checks were not *replaced* by frontend-only validation.
- **Derived state:** Things like “budget % used” or “alert should show”—is the logic **duplicated** from the backend? If yes, verify both stay in sync or prefer **server-computed** fields (e.g. `dashboardSummary`) to avoid drift.

---

## 3. State machines: loading, empty, error

For every screen, check four states:

| State | What to verify |
|--------|----------------|
| **Loading** | Skeleton/spinner; minimal layout jump; no double-submit on actions |
| **Success with data** | Lists/cards render; numbers and labels correct |
| **Empty** | Clear message; not a blank screen |
| **Error** | User sees something actionable; errors aren’t swallowed |

This is the frontend equivalent of “API returns correct status codes.”

---

## 4. Identity & product assumptions

Example in this repo: **`useCurrentUser` = first user in the list** is an MVP shortcut.

- Is that **documented** and **acceptable** for the demo/product?
- What happens with **zero users** or **multiple users**? (Empty state, wrong user, etc.)

Same discipline as reviewing a backend that assumes a single tenant.

---

## 5. Accessibility & forms

- **Labels** on inputs; **keyboard** navigation; **focus** after submit or on error.
- **Buttons:** `type="button"` vs `type="submit"` where needed (accidental form submits are common in generated code).

---

## 6. Responsive & layout

- **Breakpoints:** Sidebar vs bottom nav (or similar) behaves correctly on small widths.
- **Overflow:** Long text, wide tables, horizontal filter chips—scroll vs clip.
- **Safe areas:** Notches / home indicator on real devices if you target mobile.

---

## 7. Security & hygiene (frontend-specific)

- No **secrets** in client bundles (`NEXT_PUBLIC_*` is public).
- No **`dangerouslySetInnerHTML`** with untrusted content.
- **API URLs** correct for dev vs prod (proxy, CORS).

---

## 8. Consistency & maintainability

- **Design tokens** (e.g. Tailwind theme) vs one-off hex colors everywhere.
- **Duplication:** Same formatting or progress logic in many files—note as tech debt if it grows.
- **Dead code:** Old routes/components still in the repo but unused.

---

## 9. Performance (light touch for MVP)

- **Over-fetching:** GraphQL documents requesting fields you don’t use.
- **Waterfalls:** Sequential queries that could run in parallel where it matters.

---

## 5-minute pass

| Question | Why it matters |
|----------|----------------|
| Does every screen handle loading / empty / error? | Reliability |
| Do mutations update what the user sees? | Correctness |
| Are types from codegen used end-to-end? | Same idea as “schemas match models” |
| Is any business rule **only** on the client? | Drift & trust |
| Are MVP assumptions (e.g. “first user”) explicit? | Product honesty |
| Works at mobile width + with keyboard? | Real usability |

**Tip:** Pick one screen (e.g. Budgets) and walk it with this table—same as tracing one REST resource from model → schema → router, but with **UI states and data flow** instead of FKs.
