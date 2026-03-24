# Implementation recap — Transaction Approval Workflow MVP

This document summarizes what was built in this repo for the expense approval workflow, backend APIs, seed data, and Next.js UI.

## Backend (FastAPI + SQLAlchemy + SQLite)

### Models ([`backend/src/app/models/`](backend/src/app/models/))

- **`base.py`** — Unchanged shared declarative base with timestamps.
- **`team.py`** — `Team`: `id` (UUID), `name`.
- **`user.py`** — `User`: `id`, `name`, `email` (unique), `team_id` → `teams`.
- **`manager.py`** — `Manager`: `id`, `name`, `email` (unique), `team_id` → `teams`.
- **`expense.py`** — `Expense`: `name`, `amount` (Numeric), `description`, `ExpenseStatus` enum (`pending` / `accepted` / `rejected`), `user_id`, optional `manager_id`, optional `manager_notes`.
- **`__init__.py`** — Imports all model modules so `Base.metadata` includes every table.
- **`message.py`** — Unchanged sample domain.

[`backend/src/app/main.py`](backend/src/app/main.py) imports `models` for side effects before `create_db_and_tables()`.

### Schemas ([`backend/src/app/schemas/`](backend/src/app/schemas/))

- **`team.py`**, **`user.py`**, **`manager.py`** — Response types with `from_attributes=True` and timestamps.
- **`expense.py`** — `Expense` response, `ExpenseCreate`, `ExpenseDecision` (accepted/rejected only for PATCH) with optional `manager_notes`.

### REST ([`backend/src/app/api/rest/`](backend/src/app/api/rest/))

- **`teams.py`** — `GET /api/teams/`
- **`users.py`** — `GET /api/users/`
- **`managers.py`** — `GET /api/managers/`
- **`expenses.py`** — `POST /api/expenses/`, `GET /api/expenses/?user_id=` or `?manager_id=`, `PATCH /api/expenses/{id}` with validation (pending only, manager same team as submitter, etc.)

[`backend/src/app/main.py`](backend/src/app/main.py) registers these routers and adds **`CORSMiddleware`** for `localhost:3000` / `127.0.0.1:3000`.

### GraphQL ([`backend/src/app/api/graphql/schema.py`](backend/src/app/api/graphql/schema.py))

- Strawberry types for **Team**, **User**, **Manager**, **Expense** (amount as `float` in GraphQL), plus existing **Message**.
- Queries: **`teams`**, **`users`**, **`managers`**, **`expensesForUser`**, **`expensesForManager`**, **`latestMessages`**.
- Mutations: **`createExpense`**, **`decideExpense`**, **`createMessage`**.
- Errors for invalid operations use **`graphql.GraphQLError`** with clear messages.

### Seed ([`backend/src/app/database/seed.py`](backend/src/app/database/seed.py))

- **Stable UUID constants** exported for teams, users, managers, and seeded expenses (for docs and deep links).
- **2 teams** (North GTM, South Platform), **2 users**, **2 managers** (aligned to teams).
- **2 expenses** (one per user), both **pending** (e.g. client dinner, conference ticket).
- One **`Message`** row kept for the original GraphQL demo.

Database lifecycle: [`backend/src/app/database/session.py`](backend/src/app/database/session.py) still **`drop_all` + `create_all`** on startup; seed runs on every boot.

---

## Frontend (Next.js App Router + Apollo + Tailwind)

### GraphQL client

- [`frontend/src/lib/apollo-client.ts`](frontend/src/lib/apollo-client.ts) — Default URI **`/api/graphql`** (or `NEXT_PUBLIC_GRAPHQL_URL`).
- [`frontend/src/app/api/graphql/route.ts`](frontend/src/app/api/graphql/route.ts) — Proxies POST to backend GraphQL; uses [`frontend/src/lib/backend-origin.ts`](frontend/src/lib/backend-origin.ts) derived from **`BACKEND_GRAPHQL_URL`** (default `http://localhost:8000/graphql`).

### Operations & codegen

- [`frontend/src/graphql/queries.ts`](frontend/src/graphql/queries.ts) — Documents for workflow queries/mutations and legacy messages.
- [`frontend/src/generated/graphql.ts`](frontend/src/generated/graphql.ts) — Regenerated via **`npm run codegen`** against the running backend schema.

### REST proxy (optional path for non-GraphQL callers)

- [`frontend/src/lib/backend-origin.ts`](frontend/src/lib/backend-origin.ts) — Shared backend **origin** from `BACKEND_GRAPHQL_URL`.
- [`frontend/src/app/api/rest/[[...path]]/route.ts`](frontend/src/app/api/rest/[[...path]]/route.ts) — Proxies to **`{origin}/api/{path}`** for GET/POST/PATCH/PUT/DELETE.
- [`frontend/src/lib/api.ts`](frontend/src/lib/api.ts) — **`apiUrl` / `apiFetch`** targeting **`/api/rest/...`** (not used by the workflow screens).

### Workflow UI (GraphQL-only)

| Area | Files |
|------|--------|
| Landing | [`frontend/src/app/page.tsx`](frontend/src/app/page.tsx), [`frontend/src/components/WorkflowLanding.tsx`](frontend/src/components/WorkflowLanding.tsx) |
| User flow | [`frontend/src/app/user/page.tsx`](frontend/src/app/user/page.tsx) (`Suspense`), [`frontend/src/components/UserExpenseFlow.tsx`](frontend/src/components/UserExpenseFlow.tsx) |
| Manager flow | [`frontend/src/app/manager/page.tsx`](frontend/src/app/manager/page.tsx) (`Suspense`), [`frontend/src/components/ManagerExpenseFlow.tsx`](frontend/src/components/ManagerExpenseFlow.tsx) |
| Nav | [`frontend/src/components/WorkflowNav.tsx`](frontend/src/components/WorkflowNav.tsx) |

**Hooks used:** `useGetTeamsQuery`, `useGetUsersQuery`, `useGetManagersQuery`, `useGetExpensesForUserQuery`, `useCreateExpenseMutation`, `useGetExpensesForManagerQuery`, `useDecideExpenseMutation`.

**Routing:** `?userId=` and `?managerId=` via **`useSearchParams`**; missing params show instructions and links home.

**Styling:** Same general language as `HelloWorldDashboard` (slate neutrals, indigo accent, rounded cards, gradient page background).

### Left in place (not on home)

- [`frontend/src/components/HelloWorldDashboard.tsx`](frontend/src/components/HelloWorldDashboard.tsx) — No longer the default home page; can be wired to another route if desired.

---

## How to run

**Backend** (from repo docs / your setup): e.g. FastAPI on **port 8000** with uvicorn.

**Frontend:** `npm run dev` (typically **3000**). Ensure GraphQL proxy can reach the backend (`BACKEND_GRAPHQL_URL` if not default).

**After schema changes:** `npm run codegen` with the API running.

---

## End-to-end flow (success criteria)

1. Open **`/`** — pick a user or manager from GraphQL-driven lists (or use `/user` / `/manager` and add query params).
2. As **user** — create an expense; it appears in the list with **pending** status.
3. As **manager** on the same team — see the expense; **approve** or **reject** with optional notes; status and `manager_id` / notes update accordingly.

No authentication; identity is implied by the chosen `userId` / `managerId`.
