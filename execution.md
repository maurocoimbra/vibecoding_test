# Expense Tracker MVP — Execution Record & Reproduction Guide

This document summarizes what was built on top of the Brex interview boilerplate (FastAPI + Strawberry + Next.js + Apollo) and gives **copy-paste prompts** you can use to reproduce the same outcome in a similar repo.

---

## 1. Goal

Ship a **coherent MVP**: Expense Tracker with **Budget Alerts**, **no Team entity**, following existing project patterns (one model file + one schema file per entity, REST + GraphQL, Apollo + codegen).

**Design intent:** Lean, Brex-adjacent UI (navy sidebar, whitespace, subtle motion), responsive (desktop sidebar + mobile bottom nav), trustworthy (no fake marketing copy).

---

## 2. Prerequisites

| Layer | Requirement |
|--------|----------------|
| Backend | Python 3.12+, `uv` or Poetry, PostgreSQL (see `.env` / `backend/src/app/config.py`) |
| Frontend | Node 18+, `npm install` in `frontend/` |
| Ports | Backend default **8000** (`fastapi dev`), Frontend **3000**, GraphQL at `http://localhost:8000/graphql` for codegen |

**Run backend**

```bash
cd backend
uv sync   # or poetry install
uv run fastapi dev   # or uvicorn
```

**Run frontend**

```bash
cd frontend
npm install
npm run dev
```

**Regenerate GraphQL types** (backend must be up)

```bash
cd frontend
npm run codegen
```

---

## 3. Data Model (Final)

**Entities (4)** — all use UUID PKs; `created_at` / `updated_at` from SQLAlchemy `Base`.

| Model | Table | Fields / notes |
|--------|--------|----------------|
| `User` | `users` | `name`, `email` (unique) |
| `Expense` | `expenses` | `name`, `value`, `category`, `date`, `user_id` FK |
| `Budget` | `budgets` | `category`, `amount`, `alert_threshold` (default **0.8**), `user_id` FK |
| `BudgetAlert` | `budget_alerts` | `budget_id` FK, `status` **enum**: `active`, `inactive`, `dismissed` |

**Relationships:** `User` → many `Expense`, `User` → many `Budget`; `Budget` → many `BudgetAlert`.

**Alert rule:** After creating an expense, sum expenses for that **user + category**; for each matching budget, if `sum >= amount * alert_threshold`, create an **active** alert if none exists for that budget.

---

## 4. Backend — What Was Implemented

### 4.1 Files added or materially changed

| Area | Paths |
|------|--------|
| Models | `backend/src/app/models/user.py`, `expense.py`, `budget.py`, `budget_alert.py` (`AlertStatus` enum on ORM) |
| Schemas | `backend/src/app/schemas/user.py`, `expense.py`, `budget.py`, `budget_alert.py` (Pydantic; `BudgetAlertResponse` uses `AlertStatus`) |
| DB bootstrap | `backend/src/app/database/session.py` — import all models so `create_all` registers tables |
| Seed | `backend/src/app/database/seed.py` — demo user, expenses across categories, budgets (incl. Office), one seeded active alert |
| REST | `backend/src/app/api/rest/users.py`, `expenses.py`, `budgets.py`, `budget_alerts.py` |
| App | `backend/src/app/main.py` — register routers under `/api`, **CORS** for `http://localhost:3000` |
| GraphQL | `backend/src/app/api/graphql/schema.py` — types, queries, mutations, `dashboardSummary`, alert helper mirroring REST |

### 4.2 REST surface (prefix `/api`)

| Router | Highlights |
|--------|------------|
| `/api/users` | `GET /`, `GET /{id}`, `POST /`, `PATCH /{id}`; email conflict → 409 |
| `/api/expenses` | `GET /` (`user_id`, `category`), `GET /{id}`, `POST /` (triggers alerts), `DELETE /{id}` |
| `/api/budgets` | `GET /` (`user_id`), `GET /{id}`, `POST /`, `PATCH /{id}` |
| `/api/budget-alerts` | `GET /` (`user_id`, `status` enum), `PATCH /{id}` → dismiss → `dismissed` |

### 4.3 GraphQL surface (Strawberry)

- **Enum on wire:** `AlertStatusGQL` (`active` | `inactive` | `dismissed`).
- **Queries:** `users`, `user`, `latestExpenses`, `budgets`, `budgetAlerts`, `dashboardSummary`, plus existing `latestMessages`.
- **Mutations:** `createUser`, `createExpense`, `createBudget`, `dismissAlert`, plus `createMessage`.
- **Aggregate:** `dashboardSummary(userId)` — totals, counts, `categoryBreakdown` with optional budget and %.

---

## 5. Frontend — What Was Implemented

### 5.1 GraphQL documents & codegen

- `frontend/src/graphql/queries.ts` — all operations above; `codegen.ts` points schema at `http://localhost:8000/graphql`.
- `frontend/src/generated/graphql.ts` — generated hooks and types (run `npm run codegen` after schema changes).

### 5.2 App Router & layout

- `frontend/src/app/page.tsx` → Dashboard
- `frontend/src/app/expenses/page.tsx`, `budgets/page.tsx`, `profile/page.tsx`
- `frontend/src/app/layout.tsx` — `Nav`, main content with `pb-safe-nav` + `md:pl-56`
- Apollo: `frontend/src/app/providers.tsx` + `frontend/src/lib/apollo-client.ts` (proxied `/api/graphql` in dev)

### 5.3 Components & UX

| Piece | Role |
|--------|------|
| `components/Nav.tsx` | Desktop navy sidebar; mobile bottom bar; safe-area padding |
| `hooks/useCurrentUser.ts` | Uses first `users` row as “current user” for MVP |
| `dashboard/DashboardPage.tsx` | Summary, category bars, recent expenses, alert banner |
| `expenses/ExpensesPage.tsx` | List, filters, create expense |
| `budgets/BudgetsPage.tsx` | Budget cards, progress vs spend, dismiss alert |
| `profile/ProfilePage.tsx` | User + account summary |
| `components/ui/Skeleton.tsx` | Shimmer loading placeholders |
| `lib/budgetUi.ts` | Gradient classes for budget bars by % |
| `tailwind.config.js` + `styles/globals.css` | Brex-like palette, animations, skeleton shimmer, safe-area utilities |

### 5.4 Legacy / unused in main flow

The repo may still contain `HelloWorldDashboard`, `MessagesDashboard`, `ExpensesDashboard` — the **primary UX** is the new routes + `Nav`. You can remove or wire messages separately if desired.

---

## 6. Verification Checklist

1. Backend starts; `GET /api/users/` returns seeded user.
2. `GET /api/expenses/`, `/api/budgets/`, `/api/budget-alerts/?status=active` return data.
3. `POST /api/expenses/` with category that crosses threshold creates a new row in `budget_alerts` when appropriate.
4. Frontend loads `/` without GraphQL errors; dashboard shows numbers and categories.
5. `npm run codegen` completes against running backend.

---

## 7. Prompts to Reproduce (for an AI assistant)

Use these **in order** in a codebase that matches the boilerplate (FastAPI, SQLAlchemy `Base` with timestamps, Pydantic, Strawberry, Next App Router, Apollo, Tailwind). Replace paths if your backend folder is named differently.

### Master prompt (one shot)

```text
In this monorepo (FastAPI + SQLAlchemy + Pydantic + Strawberry GraphQL + Next.js App Router + Apollo Client + GraphQL codegen), build an Expense Tracker MVP with Budget Alerts.

Constraints:
- No Team entity. Four entities only: User (name, email), Expense (name, value, category, date, user_id FK), Budget (category, amount, alert_threshold default 0.8, user_id FK), BudgetAlert (budget_id FK, status enum: active, inactive, dismissed).
- Follow existing patterns: one SQLAlchemy model file per entity extending project Base; one Pydantic schema file per entity with Create/Update/Response as appropriate; REST routers under /api; Strawberry schema with queries and mutations; register models in session/bootstrap so metadata.create_all sees all tables.
- After POST expense: sum expenses for that user+category; for each matching budget, if sum >= amount * alert_threshold, create BudgetAlert with status active if no active alert exists for that budget.
- REST: full CRUD where specified in plan; budget-alerts list filtered by user via budgets, PATCH to dismiss.
- GraphQL: expose same domain (users, expenses, budgets, alerts, dashboardSummary aggregate), createExpense with same alert logic, dismissAlert.
- Frontend: replace single-page demo with routes /, /expenses, /budgets, /profile; sidebar + mobile bottom nav; use Apollo hooks from codegen; Brex-like navy/green palette, whitespace, skeleton loaders, gradient budget progress by utilization, subtle animations.
- Add CORS for localhost:3000 on the API. Seed realistic demo data including one active alert.

Implement end-to-end and ensure npm run codegen works against http://localhost:8000/graphql.
```

### Step 1 — Models & schemas

```text
Add SQLAlchemy models and Pydantic schemas for User, Expense, Budget, and BudgetAlert (no Team). Use UUID PKs and existing Base timestamps. Budget.alert_threshold defaults to 0.8. BudgetAlert.status is a Python enum persisted with SQLAlchemy Enum: active, inactive, dismissed. Wire SQLAlchemy relationships with back_populates and sensible cascades. Add Pydantic BudgetAlertResponse using the same enum type. Update database seed to create one user, multiple expenses across categories, several budgets (including an Office category if useful), and one active BudgetAlert. Ensure all models are imported wherever Base.metadata.create_all runs.
```

### Step 2 — REST API

```text
Add FastAPI routers: /api/users (list, get, create, patch with email uniqueness), /api/expenses (list with optional user_id and category filters, get, post with alert evaluation after commit, delete), /api/budgets (list with user_id filter, get, post, patch), /api/budget-alerts (list with optional user_id by joining through budgets, optional status filter; patch to set status dismissed). Register routers in main.py. Add CORSMiddleware allow_origins http://localhost:3000.
```

### Step 3 — GraphQL

```text
Extend Strawberry schema: GraphQL enum for alert status, types for User, Expense, Budget, BudgetAlert, DashboardSummary and CategorySpend. Queries: users, user, latestExpenses, budgets, budgetAlerts, dashboardSummary. Mutations: createUser, createExpense (reuse alert helper), createBudget, dismissAlert. Keep existing Message query/mutation if present. Ensure field names work with Apollo (camelCase on wire).
```

### Step 4 — Frontend codegen

```text
Update frontend/src/graphql/queries.ts with documents for dashboard summary, users, expenses, budgets, budget alerts, and mutations create expense/budget/user and dismiss alert. Run graphql-codegen against http://localhost:8000/graphql and fix any document/schema mismatches.
```

### Step 5 — Pages & navigation

```text
Implement Next.js App Router pages: home dashboard, /expenses, /budgets, /profile. Add a client Nav with desktop fixed sidebar (navy) and mobile bottom navigation. Use useGetUsersQuery to pick the first user as current user (MVP). Dashboard: summary cards, category breakdown, recent expenses, active alerts banner with link-style CTA to budgets. Expenses: filters, list, create form with refetchQueries for dashboard and list. Budgets: cards with spend vs budget, gradient progress by %, inline dismiss for active alerts. Profile: user details and summary stats.
```

### Step 6 — Polish

```text
Polish UI: extend Tailwind with Brex-like navy/brand green/amber/red and surface neutrals; add keyframes fade-in, slide-in, pulse-ring, shimmer; safe-area padding for mobile nav; shared SkeletonLine/SkeletonCard; shared budgetProgressFillClass for green→amber→red gradients; card hover elevation; form and toast slide-in; focus rings on inputs; horizontal scroll for category chips on small screens.
```

### Follow-up prompt (enum + REST alignment)

```text
Change BudgetAlert.status from a plain string to a proper SQLAlchemy Enum with values active, inactive, and dismissed. Update Pydantic schema, REST filters, GraphQL enum, seed, and any comparisons in alert creation/dismiss logic to use the enum consistently.
```

---

## 8. File map (quick reference)

```
backend/src/app/
  models/          user, expense, budget, budget_alert (+ base, message)
  schemas/         user, expense, budget, budget_alert (+ message)
  api/rest/        users, expenses, budgets, budget_alerts, messages
  api/graphql/     schema.py
  database/        session.py, seed.py
  main.py

frontend/src/
  app/             layout, page, expenses|budgets|profile/page.tsx, providers
  components/      Nav, dashboard/, expenses/, budgets/, profile/, ui/
  graphql/       queries.ts
  generated/       graphql.ts (codegen)
  hooks/           useCurrentUser.ts
  lib/             apollo-client.ts, budgetUi.ts
  styles/          globals.css
```

---

## 9. Notes for forks

- **Tests:** `backend/tests/` may still target only `Message`; add tests for new REST/GraphQL flows if you need CI guarantees.
- **Port mismatch:** If your README uses 8080, align `codegen.ts` and `apollo` proxy env vars with the real backend port.
- **DB reset:** `create_db_and_tables` drops and recreates tables on startup in this template — fine for dev, not for production.

---

*Generated to mirror the execution path documented in `plan.md` and the implemented codebase.*
