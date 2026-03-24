"use client";

import { useState } from "react";
import { useCurrentUser } from "~/hooks/useCurrentUser";
import {
  useGetBudgetsQuery,
  useGetLatestExpensesQuery,
  useGetBudgetAlertsQuery,
  useCreateBudgetMutation,
  useDismissAlertMutation,
  AlertStatusGql,
} from "~/generated/graphql";
import {
  GET_BUDGETS,
  GET_BUDGET_ALERTS,
  GET_DASHBOARD_SUMMARY,
} from "~/graphql/queries";
import { budgetProgressFillClass } from "~/lib/budgetUi";
import { SkeletonLine } from "~/components/ui/Skeleton";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value);
}

function statusBadge(pct: number) {
  if (pct >= 90) return { label: "Over budget", cls: "bg-brand-red/10 text-brand-red" };
  if (pct >= 70) return { label: "Warning", cls: "bg-brand-amber/10 text-brand-amber" };
  return { label: "Healthy", cls: "bg-brand-green/10 text-brand-green" };
}

const CATEGORIES = ["Food", "Transport", "Software", "Office", "Entertainment", "Health", "Other"];

export default function BudgetsPage() {
  const { userId, loading: userLoading } = useCurrentUser();
  const [showForm, setShowForm] = useState(false);
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [amount, setAmount] = useState("");
  const [threshold, setThreshold] = useState("80");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const { data: budgetsData, loading: budgetsLoading } = useGetBudgetsQuery({
    variables: { userId: userId!, limit: 50 },
    skip: !userId,
  });

  const { data: expensesData } = useGetLatestExpensesQuery({
    variables: { userId: userId!, limit: 200 },
    skip: !userId,
  });

  const { data: alertsData } = useGetBudgetAlertsQuery({
    variables: { userId: userId!, status: AlertStatusGql.Active },
    skip: !userId,
  });

  const [createBudget, { loading: creating }] = useCreateBudgetMutation({
    refetchQueries: [
      { query: GET_BUDGETS, variables: { userId, limit: 50 } },
      { query: GET_DASHBOARD_SUMMARY, variables: { userId } },
    ],
  });

  const [dismissAlert] = useDismissAlertMutation({
    refetchQueries: [
      { query: GET_BUDGET_ALERTS, variables: { userId, status: AlertStatusGql.Active } },
      { query: GET_DASHBOARD_SUMMARY, variables: { userId } },
    ],
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    setFeedback(null);
    try {
      await createBudget({
        variables: {
          input: {
            category,
            amount: parseFloat(amount),
            alertThreshold: parseFloat(threshold) / 100,
            userId,
          },
        },
      });
      setAmount("");
      setThreshold("80");
      setShowForm(false);
      setFeedback({ type: "success", text: "Budget created" });
      setTimeout(() => setFeedback(null), 3000);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to create budget",
      });
    }
  };

  if (userLoading || budgetsLoading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <SkeletonLine className="h-8 w-36" />
            <SkeletonLine className="h-4 w-64 max-w-full" />
          </div>
          <SkeletonLine className="h-10 w-32 shrink-0 rounded-lg" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm"
            >
              <div className="flex justify-between">
                <SkeletonLine className="h-4 w-24" />
                <SkeletonLine className="h-5 w-16 rounded-full" />
              </div>
              <SkeletonLine className="mt-4 h-3 w-20" />
              <SkeletonLine className="mt-2 h-2 w-full rounded-full" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const budgets = budgetsData?.budgets ?? [];
  const expenses = expensesData?.latestExpenses ?? [];
  const activeAlerts = alertsData?.budgetAlerts ?? [];
  const alertBudgetIds = new Set(activeAlerts.map((a) => a.budgetId));

  const spendByCategory: Record<string, number> = {};
  for (const exp of expenses) {
    spendByCategory[exp.category] = (spendByCategory[exp.category] ?? 0) + exp.value;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Budgets
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Set limits and track spending by category
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="shrink-0 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:bg-navy-800 hover:shadow-md active:scale-[0.98]"
        >
          {showForm ? "Cancel" : "+ New Budget"}
        </button>
      </div>

      {feedback && (
        <div
          className={`animate-slide-in rounded-lg px-4 py-3 text-sm font-medium shadow-sm ${
            feedback.type === "success"
              ? "border border-brand-green/25 bg-brand-green/5 text-brand-green"
              : "border border-brand-red/25 bg-brand-red/5 text-brand-red"
          }`}
          role="status"
        >
          {feedback.text}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="animate-slide-in rounded-xl border border-slate-200/80 bg-white p-6 shadow-md transition-shadow duration-300 hover:shadow-lg"
        >
          <h2 className="mb-4 text-base font-semibold text-slate-900">
            New Budget
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-navy-900 focus:outline-none focus:ring-1 focus:ring-navy-900"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">
                Budget Amount
              </label>
              <input
                type="number"
                required
                min="1"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-navy-900 focus:outline-none focus:ring-1 focus:ring-navy-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">
                Alert Threshold (%)
              </label>
              <input
                type="number"
                min="1"
                max="100"
                value={threshold}
                onChange={(e) => setThreshold(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-navy-900 focus:outline-none focus:ring-1 focus:ring-navy-900"
              />
            </div>
          </div>
          <div className="mt-4 flex justify-end">
            <button
              type="submit"
              disabled={creating || !amount}
              className="rounded-lg bg-brand-green px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:bg-brand-green/90 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
            >
              {creating ? "Creating..." : "Create Budget"}
            </button>
          </div>
        </form>
      )}

      {/* Budget grid */}
      {budgets.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <p className="text-sm text-slate-400">No budgets set up yet</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {budgets.map((budget) => {
            const spent = spendByCategory[budget.category] ?? 0;
            const pct = budget.amount > 0 ? (spent / budget.amount) * 100 : 0;
            const badge = statusBadge(pct);
            const hasAlert = alertBudgetIds.has(budget.id);
            const alertForBudget = activeAlerts.find(
              (a) => a.budgetId === budget.id,
            );

            return (
              <div
                key={budget.id}
                className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-250 hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {budget.category}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Alert at {Math.round(budget.alertThreshold * 100)}%
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${badge.cls}`}
                  >
                    {badge.label}
                  </span>
                </div>

                <div className="mt-4">
                  <div className="flex items-baseline justify-between">
                    <span className="tabular-nums text-lg font-semibold text-slate-900">
                      {formatCurrency(spent)}
                    </span>
                    <span className="tabular-nums text-sm text-slate-400">
                      of {formatCurrency(budget.amount)}
                    </span>
                  </div>
                  <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full min-w-0 rounded-full transition-[width] duration-500 ease-out ${budgetProgressFillClass(pct)}`}
                      style={{ width: `${Math.min(pct, 100)}%` }}
                    />
                  </div>
                  <p className="mt-1 text-right text-xs tabular-nums text-slate-400">
                    {pct.toFixed(1)}%
                  </p>
                </div>

                {hasAlert && alertForBudget && (
                  <div className="mt-3 flex items-center justify-between rounded-lg border border-brand-red/25 bg-brand-red/[0.06] px-3 py-2 shadow-sm">
                    <p className="text-xs font-medium text-brand-red">
                      Budget threshold exceeded
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        dismissAlert({
                          variables: { alertId: alertForBudget.id },
                        })
                      }
                      className="text-xs font-medium text-slate-500 transition-colors duration-200 hover:text-slate-800"
                    >
                      Dismiss
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
