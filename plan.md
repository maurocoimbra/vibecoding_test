---
name: Expense Tracker MVP
overview: "Build an Expense Tracker with Budget Alerts MVP across 6 iterative steps, following the existing boilerplate patterns: SQLAlchemy models with UUID PKs, Pydantic schemas, FastAPI REST + Strawberry GraphQL, Apollo Client frontend with Tailwind UI. Each step is testable before moving to the next."
todos:
  - id: step-1-models-schemas
    content: "Step 1: Create backend models (User, Expense, Budget, BudgetAlert) and Pydantic schemas + seed data"
    status: completed
  - id: step-2-rest-api
    content: "Step 2: Create REST routers for all 4 entities with CRUD + alert trigger logic, register in main.py"
    status: completed
  - id: step-3-graphql
    content: "Step 3: Extend Strawberry GraphQL schema with all types, queries, mutations, and dashboardSummary"
    status: completed
  - id: step-4-codegen
    content: "Step 4: Update frontend GraphQL queries/mutations and run codegen"
    status: completed
  - id: step-5-frontend-pages
    content: "Step 5: Build frontend pages (dashboard, expenses, budgets, profile) with navigation and components"
    status: completed
  - id: step-6-polish
    content: "Step 6: Design polish -- Brex palette, animations, progress bars, responsive layout, loading skeletons"
    status: completed
isProject: false
---

# Expense Tracker with Budget Alerts -- Execution Plan

## Current State

The codebase has one working entity (`Message`) fully wired end-to-end. The frontend has a tab-based dashboard with `MessagesDashboard` and `ExpensesDashboard` (the latter queries a non-existent backend). We will replace this with 4 lean entities.

## Data Model (4 entities, no Team)

```mermaid
erDiagram
    User ||--o{ Expense : "creates"
    User ||--o{ Budget : "sets"
    Budget ||--o{ BudgetAlert : "triggers"

    User {
        UUID id PK
        string name
        string email
        datetime created_at
        datetime updated_at
    }
    Expense {
        UUID id PK
        string name
        float value
        string category
        datetime date
        UUID user_id FK
        datetime created_at
        datetime updated_at
    }
    Budget {
        UUID id PK
        string category
        float amount
        float alert_threshold
        UUID user_id FK
        datetime created_at
        datetime updated_at
    }
    BudgetAlert {
        UUID id PK
        UUID budget_id FK
        string status
        datetime created_at
        datetime updated_at
    }
```

**Relationships:** User 1:N Expenses, User 1:N Budgets, Budget 1:N BudgetAlerts. `alert_threshold` defaults to 0.8 (80%).

## Execution Steps (~30 min, iterative)

### Step 1: Backend Models and Schemas (~5 min)

**Models** -- one file each in [backend/src/app/models/](backend/src/app/models/), extending `Base` from [base.py](backend/src/app/models/base.py):

- `user.py` -- User(id, name, email, created_at, updated_at). Relationships: `expenses`, `budgets`.
- `expense.py` -- Expense(id, name, value, category, date, user_id FK, created_at, updated_at).
- `budget.py` -- Budget(id, category, amount, alert_threshold=0.8, user_id FK, created_at, updated_at). Relationship: `alerts`.
- `budget_alert.py` -- BudgetAlert(id, budget_id FK, status="active", created_at, updated_at). Status: "active" or "dismissed".

**Schemas** -- one file each in [backend/src/app/schemas/](backend/src/app/schemas/), following the existing pattern from [schemas/message.py](backend/src/app/schemas/message.py):

- `user.py` -- UserCreate(name, email), UserUpdate(name?, email?), UserResponse(id, name, email, created_at)
- `expense.py` -- ExpenseCreate(name, value, category, date, user_id), ExpenseResponse(all fields)
- `budget.py` -- BudgetCreate(category, amount, user_id, alert_threshold?), BudgetResponse(all fields)
- `budget_alert.py` -- BudgetAlertResponse(id, budget_id, status, created_at) -- read-only, system-generated

**Seed** -- update [database/seed.py](backend/src/app/database/seed.py) with a sample User, several Expenses across categories, a couple of Budgets, and a pre-triggered alert.

**Test:** Start backend, verify tables created, hit `GET /api/users` to confirm seed data.

---

### Step 2: Backend REST API (~5 min)

One router file per entity in [backend/src/app/api/rest/](backend/src/app/api/rest/), following the pattern from [messages.py](backend/src/app/api/rest/messages.py):

- `users.py` -- `GET /`, `GET /{id}`, `POST /`, `PATCH /{id}` at prefix `/api/users`
- `expenses.py` -- `GET /`, `GET /{id}`, `POST /`, `DELETE /{id}` at prefix `/api/expenses`. Filtering: `?user_id=&category=`
- `budgets.py` -- `GET /`, `GET /{id}`, `POST /`, `PATCH /{id}` at prefix `/api/budgets`. Filtering: `?user_id=`
- `budget_alerts.py` -- `GET /?user_id=`, `PATCH /{id}` (dismiss) at prefix `/api/budget-alerts`

Register all in [main.py](backend/src/app/main.py).

**Alert logic:** On `POST /api/expenses`, after creating the expense, sum all expenses for that user+category. For each matching budget, if `sum >= budget.amount * budget.alert_threshold`, create a BudgetAlert with status="active" (if one doesn't already exist as active for that budget).

**Test:** Swagger UI at `http://localhost:8080/docs` -- create user, add expenses, create budget, verify alert auto-triggers.

---

### Step 3: Backend GraphQL (~5 min)

Extend [schema.py](backend/src/app/api/graphql/schema.py) with Strawberry types for all 4 entities:

- **Types:** `User`, `Expense`, `Budget`, `BudgetAlert`, `DashboardSummary`
- **Queries:** `latestExpenses(userId, limit)`, `users(limit)`, `budgets(userId)`, `budgetAlerts(userId)`, `dashboardSummary(userId)` -- returns total spend, budget count, active alerts count, top category
- **Mutations:** `createUser`, `createExpense` (with alert trigger), `createBudget`, `dismissAlert`

**Test:** GraphQL IDE at `http://localhost:8080/graphql`.

---

### Step 4: Frontend GraphQL Queries and Codegen (~3 min)

Update [frontend/src/graphql/queries.ts](frontend/src/graphql/queries.ts) with:

- Queries: `GET_DASHBOARD_SUMMARY`, `GET_EXPENSES`, `GET_BUDGETS`, `GET_BUDGET_ALERTS`, `GET_USERS`
- Mutations: `CREATE_EXPENSE`, `CREATE_BUDGET`, `CREATE_USER`, `DISMISS_ALERT`

Run `npm run codegen` to regenerate [generated/graphql.ts](frontend/src/generated/graphql.ts).

**Test:** Verify codegen succeeds with no errors.

---

### Step 5: Frontend Pages and Navigation (~8 min)

Restructure [frontend/src/app/](frontend/src/app/) with App Router pages:

- `/` -- Dashboard landing: summary cards (total spend, budget health %, active alerts count), recent expenses list, alert banner
- `/expenses` -- Full expense list with category filter + create expense form
- `/budgets` -- Budget list with progress bars showing spend vs. limit + create budget form + inline alerts
- `/profile` -- User info display/edit (the "client info" page)

Update [layout.tsx](frontend/src/app/layout.tsx) with a persistent sidebar nav (desktop) / bottom nav (mobile).

**Components** in [frontend/src/components/](frontend/src/components/):

- `dashboard/` -- `SummaryCard.tsx`, `RecentExpenses.tsx`, `AlertsBanner.tsx`
- `expenses/` -- `ExpenseList.tsx`, `ExpenseForm.tsx`
- `budgets/` -- `BudgetList.tsx`, `BudgetForm.tsx`, `BudgetProgress.tsx`
- `ui/` -- `Card.tsx`, `Badge.tsx`, `ProgressBar.tsx`, `EmptyState.tsx`, `Nav.tsx`

**Test:** Navigate all pages, create expenses, watch alerts appear.

---

### Step 6: Design Polish and Budget Alert UX (~4 min)

- Extend [tailwind.config.js](frontend/tailwind.config.js) with Brex-inspired palette: navy (#1A1F36), white, green (#0DA678), amber (#E5A100), red (#D44333)
- Subtle transitions on cards and hover states
- Budget progress bars: green -> amber -> red as spend approaches/exceeds threshold
- Alert banner with pulse animation for active alerts
- Responsive: sidebar collapses to top bar on mobile, grid cards stack vertically
- Loading skeletons instead of plain text spinners

**Test:** Visual QA, responsive check, end-to-end alert flow.

---

## Design Direction

**Palette:** Dark navy for sidebar/headers, white for content, green/amber/red for budget health states. Clean, financial-product aesthetic.

**Layout:** Fixed sidebar nav on desktop (icon + label), bottom tab bar on mobile. Content area with card-based sections, generous whitespace, no visual clutter.

**Typography:** System font stack, tight tracking on headings, regular weight body. Numbers in tabular-nums for alignment.
