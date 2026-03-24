# Transaction Approval Workflow MVP (aligned with this repo)

## Overview

Add Team / User / Manager / Expense domain to the FastAPI + SQLite backend (models, Pydantic schemas, REST routers, seed), then build Next.js App Router pages that match the existing Tailwind + client-component patterns. The landing page is workflow-focused (replacing the message playground on the home route).

## Three structural patterns observed (from the codebase)

1. **SQLAlchemy models** — Each entity inherits [`backend/src/app/models/base.py`](backend/src/app/models/base.py) `Base`, with `__tablename__`, SQLAlchemy 2.x `Mapped[...]` / `mapped_column`, and **UUID primary keys** with `uuid4` default as in [`backend/src/app/models/message.py`](backend/src/app/models/message.py). Shared `Base` declares `created_at` and `updated_at`; new entities avoid duplicating those columns.

2. **REST API shape** — Routers under [`backend/src/app/api/rest/`](backend/src/app/api/rest/) use `APIRouter(prefix="/<resource>")`, mounted in [`backend/src/app/main.py`](backend/src/app/main.py) with `prefix="/api"`, so paths are **`/api/<resource>/...`**. Handlers use **`Depends(get_session)`** from [`backend/src/app/database/session.py`](backend/src/app/database/session.py), Pydantic response models, and **`HTTPException`** where appropriate.

3. **Frontend** — App Router with **`"use client"`** where hooks are needed; visual language from [`frontend/src/components/HelloWorldDashboard.tsx`](frontend/src/components/HelloWorldDashboard.tsx) (slate / indigo, cards, gradients). **Apollo Client** talks to GraphQL via [`frontend/src/app/api/graphql/route.ts`](frontend/src/app/api/graphql/route.ts) (proxied to the backend).

## Data model (logical)

```mermaid
erDiagram
  Team ||--o{ User : has
  Team ||--o{ Manager : has
  User ||--o{ Expense : submits
  Manager ||--o{ Expense : decides
  Team {
    uuid id PK
    string name
  }
  User {
    uuid id PK
    string name
    string email
    uuid team_id FK
  }
  Manager {
    uuid id PK
    string name
    string email
    uuid team_id FK
  }
  Expense {
    uuid id PK
    string name
    numeric amount
    string description
    string status
    uuid user_id FK
    uuid manager_id FK_nullable
    string manager_notes_nullable
  }
```

- **`Expense.status`**: `pending` | `accepted` | `rejected`.
- **`manager_id`**: set on both accept and reject when a decision is recorded.
- **Manager queue**: expenses whose submitter’s **`team_id`** equals the manager’s **`team_id`** (no auth; `managerId` query param identifies the actor).

## REST surface

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/teams/` | List teams |
| GET | `/api/users/` | List users |
| GET | `/api/managers/` | List managers |
| POST | `/api/expenses/` | Create expense (default `pending`) |
| GET | `/api/expenses/` | `?user_id=` or `?manager_id=` (mutually exclusive); `created_at` desc |
| PATCH | `/api/expenses/{expense_id}` | Manager decision (`accepted` \| `rejected`, optional notes); 409/422 when invalid |

## GraphQL surface (Strawberry)

Exposed in [`backend/src/app/api/graphql/schema.py`](backend/src/app/api/graphql/schema.py) alongside existing `Message` operations:

- **Queries**: `teams`, `users`, `managers`, `expensesForUser(userId)`, `expensesForManager(managerId)`, `latestMessages`.
- **Mutations**: `createExpense`, `decideExpense`, `createMessage`.

Frontend documents live in [`frontend/src/graphql/queries.ts`](frontend/src/graphql/queries.ts); run **`npm run codegen`** (backend GraphQL up) to refresh [`frontend/src/generated/graphql.ts`](frontend/src/generated/graphql.ts).

## Seed data

[`backend/src/app/database/seed.py`](backend/src/app/database/seed.py): **2 teams**, **2 users** (one per team), **2 managers** (one per team), **deterministic UUIDs**, **one pending expense per seeded user**, plus the legacy sample **message** row.

## Frontend UX

- **Landing** (`/`): CTAs to user and manager flows; lists users/managers from GraphQL with deep links (`?userId=`, `?managerId=`).
- **`/user`**: `useSearchParams` for `userId`; submit expenses and list personal expenses via GraphQL.
- **`/manager`**: `managerId` query param; team expense queue; approve/reject with optional notes via GraphQL.
- **Navigation** between home, user flow, and manager flow (no dead ends).

## Optional: Next.js REST proxy

[`frontend/src/lib/api.ts`](frontend/src/lib/api.ts) targets **`/api/rest/...`**, proxied by [`frontend/src/app/api/rest/[[...path]]/route.ts`](frontend/src/app/api/rest/[[...path]]/route.ts) using the same backend origin as GraphQL ([`frontend/src/lib/backend-origin.ts`](frontend/src/lib/backend-origin.ts) + `BACKEND_GRAPHQL_URL`). The **workflow UI uses GraphQL only**; REST remains available for tools or future use.

## Execution steps (original estimate ~30 minutes)

1. Backend models (`team`, `user`, `manager`, `expense` + enum); register metadata.
2. Pydantic schemas (create / response / decision).
3. REST routers + `main.py` (and CORS for browser dev if needed).
4. Seed + fixed UUIDs (+ sample expenses).
5. Frontend API helper + proxy wiring (if using REST from the browser).
6. GraphQL schema + codegen for workflow types.
7. Landing page.
8. User page.
9. Manager page.

## Out of scope

- Authentication / login.
- Fixing [`frontend/src/app/api/messages/route.ts`](frontend/src/app/api/messages/route.ts) type/runtime mismatch (unless requested).
