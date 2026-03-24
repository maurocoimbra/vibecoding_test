# Transaction Approval Workflow — MVP Plan

**Overview:** Add User, Manager, and Expense as SQLAlchemy models extending Base (with ExpenseStatus enum pending/approved/rejected), then Pydantic schemas, then REST + GraphQL like the Message feature, then a three-route Next.js UI (landing, employee, manager) with Apollo—no auth; URL/query defaults for identity. Managers include email (and name); users include name and email.

## Implementation checklist

- [ ] SQLAlchemy models (User, Manager, Expense extend Base), ExpenseStatus enum, FKs; seed default user/manager
- [ ] Pydantic schemas (user, manager, expense) mirroring models + Field validation
- [ ] REST routers (users/managers minimal, expenses CRUD-ish + review); mount in main.py
- [ ] Extend Strawberry schema with expense/user/manager types, queries, mutations
- [ ] GraphQL operations, run codegen, align proxy/codegen port with backend
- [ ] Landing + employee + manager pages with Apollo, responsive custom UI

---

## What the codebase actually does today

- **Backend**: [backend/src/app/main.py](backend/src/app/main.py) mounts REST under `/api` (e.g. messages live at `/api/messages/...` per [backend/src/app/api/rest/messages.py](backend/src/app/api/rest/messages.py)) and GraphQL at `/graphql` via `GraphQLRouter` + [backend/src/app/api/graphql/schema.py](backend/src/app/api/graphql/schema.py). Startup runs `create_db_and_tables()` and `seed_database()` ([backend/src/app/database/session.py](backend/src/app/database/session.py), [backend/src/app/database/seed.py](backend/src/app/database/seed.py)). DB is **SQLite** (`sqlite:///./dummy.db`), not Postgres (`.env` mentions Postgres but is unused in code; no `docker-compose` in repo).
- **Models**: [backend/src/app/models/base.py](backend/src/app/models/base.py) defines shared `created_at` / `updated_at`. [backend/src/app/models/message.py](backend/src/app/models/message.py) uses `Mapped`, `mapped_column`, UUID PKs.
- **Schemas**: [backend/src/app/schemas/message.py](backend/src/app/schemas/message.py) — Pydantic v2, `ConfigDict(from_attributes=True)` on response types, `Field` on create.
- **Frontend**: [frontend/src/app/providers.tsx](frontend/src/app/providers.tsx) wraps the app in `ApolloProvider`. [frontend/src/lib/apollo-client.ts](frontend/src/lib/apollo-client.ts) posts to `NEXT_PUBLIC_GRAPHQL_URL ?? "/api/graphql"`. [frontend/src/app/api/graphql/route.ts](frontend/src/app/api/graphql/route.ts) proxies to `BACKEND_GRAPHQL_URL ?? "http://localhost:8000/graphql"`. [frontend/codegen.ts](frontend/codegen.ts) uses `http://localhost:8000/graphql`. [frontend/src/components/HelloWorldDashboard.tsx](frontend/src/components/HelloWorldDashboard.tsx) is the reference for Apollo `useQuery` / `useMutation` + Tailwind layout.

---

## Three most important rules/patterns (from this repo)

1. **Same feature, two transports**: Implement each resource as Pydantic schemas + SQLAlchemy model, then wire **REST** in `api/rest/<resource>.py` with `APIRouter(prefix="/<resource>")` and `Depends(get_session)`, and **GraphQL** types/queries/mutations in [backend/src/app/api/graphql/schema.py](backend/src/app/api/graphql/schema.py) using `get_context` / `info.context["db"]` (same sync session pattern as messages).
2. **Validation split**: DB layer = SQLAlchemy columns (types, nullability, FKs); API layer = Pydantic `*Create` / `*Update` / `*Response` in `schemas/` with `Field` constraints; GraphQL = Strawberry `input` types + resolver validation where needed (e.g. strip strings, bound numeric args like `latest_messages` does for `limit`).
3. **Frontend GraphQL path**: Document strings in `frontend/src/graphql/`, run **`npm run codegen`** with backend up; consume hooks/types from `~/generated/graphql`. Fix **port drift** during implementation: align `codegen.ts`, `BACKEND_GRAPHQL_URL` default, and local run command to the same port (repo already documents **8080** in [backend/pyproject.toml](backend/pyproject.toml) but hardcodes **8000** in the Next proxy and codegen).

---

## Data model (MVP, no auth)

| Entity | Purpose |
|--------|---------|
| **User** | Employee who submits expenses |
| **Manager** | Distinct person who approves/rejects |
| **Expense** | Submitted by `user_id`; `status` uses enum; `decision_note` + `reviewed_by_manager_id` + `reviewed_at` when decided |

**ORM base class**: **User**, **Manager**, and **Expense** all subclass [backend/src/app/models/base.py](backend/src/app/models/base.py) (`Base`), inheriting `created_at` and `updated_at` on every table—same pattern as [backend/src/app/models/message.py](backend/src/app/models/message.py). Do not duplicate timestamp columns on subclasses.

**Status enum** (single source of truth in Python, mirrored in Pydantic / Strawberry / DB):

- `ExpenseStatus`: **pending**, **approved**, **rejected**
- Store in SQLAlchemy as an `Enum` (or `String` with check) consistent with SQLite; default new expenses to **pending**.

**Suggested columns** (UUID PKs to match `Message`):

- `users`: `id`, `name`, `email` (validated, unique index)
- `managers`: `id`, `name`, **email** (validated, unique index)
- `expenses`: `id`, `user_id` (FK → users), `amount` (`Numeric`/`Decimal`), `description` (length limit), **status** (`ExpenseStatus`), `decision_note` (nullable), `reviewed_by_manager_id` (nullable FK → managers), `reviewed_at` (nullable datetime); timestamps only via **Base**

**Seed** ([backend/src/app/database/seed.py](backend/src/app/database/seed.py)): create exactly **one default User** and **one default Manager** with fixed UUIDs (or deterministic IDs) so the landing page can link to `?userId=...` and `?managerId=...`.

---

## REST API shape (mirror messages router style)

Mount new routers in [backend/src/app/main.py](backend/src/app/main.py) the same way as `messages` (single `prefix="/api"` + router `prefix="/..."`).

Minimal surface:

- `GET /api/users/{user_id}` — sanity check / future use
- `GET /api/managers/{manager_id}` — same
- `POST /api/expenses` — body: submitter `user_id`, `amount`, `description`; default `pending`
- `GET /api/expenses?user_id=` — employee: only that user’s expenses (required for employee view)
- `GET /api/expenses` — manager: all expenses (newest first)
- `PATCH /api/expenses/{expense_id}` — manager: `status` (**approved** or **rejected** only from **pending**), `decision_note` (required), `manager_id` in body (MVP “who acted”)

Use `HTTPException` for 404 / 409 (e.g. approve twice, or wrong transition).

---

## GraphQL (extend existing schema)

In [backend/src/app/api/graphql/schema.py](backend/src/app/api/graphql/schema.py):

- Types: `User`, `Manager`, `Expense` (Strawberry `type`); expense includes **ExpenseStatus** enum: `PENDING`, `APPROVED`, `REJECTED` (or equivalent Strawberry enum matching Python names)
- Inputs: `CreateExpenseInput`, `ReviewExpenseInput` (review input sets status to approved/rejected + note)
- Query: `expenses(userId: UUID | null, limit: int)` — if `userId` set, filter; else return all (manager path). Clamp `limit` like `latest_messages`.
- Mutation: `createExpense`, `reviewExpense`

Register scalar behavior for UUID/datetime consistent with existing `Message` type.

---

## Frontend (Next.js App Router)

**Routes**

- [frontend/src/app/page.tsx](frontend/src/app/page.tsx) — **Landing**: short product copy + two prominent links: **Employee dashboard** and **Manager dashboard**, each pointing to routes with **default query params** from env or constants matching seed IDs (e.g. `/employee?userId=<seed>` and `/manager?managerId=<seed>`).
- `frontend/src/app/employee/page.tsx` — client page: read `userId` from `useSearchParams` with fallback to default; form to create expense; list own expenses with status badges; loading / empty / error states (pattern from [HelloWorldDashboard.tsx](frontend/src/components/HelloWorldDashboard.tsx)).
- `frontend/src/app/manager/page.tsx` — client page: read `managerId`; table or card list of all expenses; per-row approve/reject with required note textarea; optimistic or refetch-after-mutation via Apollo.

**Data**

- Primary: Apollo for list + mutations (matches existing stack).
- Optional: REST via `fetch` to `NEXT_PUBLIC_API_URL` if you want parity with the messages REST example; not required if GraphQL covers all flows.

**Design (non-generic)**

- Extend [frontend/tailwind.config.js](frontend/tailwind.config.js) with a **distinct font** (e.g. `next/font/google` in [layout.tsx](frontend/src/app/layout.tsx)) and a small set of CSS variables in [globals.css](frontend/src/styles/globals.css) for background, ink, accent — avoid “default purple SaaS” as the only accent.
- Use **motion via CSS** (`transition`, subtle `hover`, staggered `animation-delay` on list rows) rather than a heavy component library.
- Responsive: single column on small screens, split panels or wider table on `md+`.

---

## Architecture (high level)

```mermaid
flowchart LR
  subgraph fe [Next.js]
    Landing[Landing]
    Emp[EmployeePage]
    Mgr[ManagerPage]
    Apollo[ApolloClient]
    Proxy["/api/graphql"]
  end
  subgraph be [FastAPI]
    REST["/api/expenses"]
    GQL["/graphql"]
    DB[(SQLite)]
  end
  Landing --> Emp
  Landing --> Mgr
  Emp --> Apollo
  Mgr --> Apollo
  Apollo --> Proxy --> GQL
  REST --> DB
  GQL --> DB
```

---

## Iterative execution (~30 minutes total, confirm between steps)

**Order note**: Pydantic-only Step 1 is **skipped**. Start with **SQLAlchemy models** (including `ExpenseStatus` and seed data), then add **Pydantic schemas** derived from those shapes.

Each step is **independently testable** before moving on. After each step, pause for your confirmation.

| Step | Time | Deliverable | How to verify |
|------|------|-------------|----------------|
| **1** | ~8 min | SQLAlchemy `models/user.py`, `models/manager.py`, `models/expense.py` — all extend **Base**; `ExpenseStatus` enum **pending** / **approved** / **rejected**; FKs; update `seed_database()` with default user/manager (+ optional sample expense) | Run backend; confirm tables and seed rows (SQLite inspect or temporary debug query) |
| **2** | ~5 min | Pydantic `schemas/user.py`, `schemas/manager.py`, `schemas/expense.py` (mirror models: emails, status enum, Create/Update/Response, `Field` validators for amount, description, decision rules) | Invalid payloads raise validation errors (REPL or small test) |
| **3** | ~8 min | `api/rest/users.py` (minimal GET), `managers.py` (minimal GET), `api/rest/expenses.py` (POST, GET list with filter, PATCH review); register in `main.py` | `curl`/HTTP client: create expense, list filtered, approve/reject with note |
| **4** | ~6 min | Strawberry types + queries + mutations in `schema.py`; expose status as enum | GraphQL POST: query expenses, mutate create + review |
| **5** | ~8 min | `frontend/src/graphql/queries.ts` (+ mutations); run `npm run codegen`; landing + employee page wired to Apollo | Browser: submit expense as employee; status shows **pending** |
| **6** | ~5 min | Manager page + polish (typography, spacing, micro-interactions); fix backend/frontend port env defaults | Browser: manager **approves** or **rejects** with explanation; employee view updates after refetch |

*Times are targets for a focused MVP pass; adjust if you hit the port/env alignment or seed-ID wiring.*

---

## Out of scope (explicit)

- Authentication, sessions, RBAC beyond URL/query “who am I”
- Alembic migrations (repo uses `create_all` + `drop_all` on startup like today)
- Postgres wiring (unless you choose to change `session.py` later)

---

## Risks / cleanup to touch during implementation

- **Startup drops all tables**: [create_db_and_tables](backend/src/app/database/session.py) calls `drop_all` then `create_all` — data resets every restart; acceptable for MVP demo; call out if you want seed-only behavior later.
- **Messages REST proxy bug**: [frontend/src/app/api/messages/route.ts](frontend/src/app/api/messages/route.ts) validates the wrong shape vs the real API — unrelated to expenses; optional fix if you still use that route.
