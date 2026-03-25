"use client";

import Link from "next/link";
import { useGetDashboardQuery } from "~/generated/graphql";
import { DEFAULT_USER_ID } from "~/lib/constants";

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

function pct(n: number) {
  return `${n.toFixed(1)}%`;
}

export default function ExpenseDashboard() {
  const { data, loading, error, refetch } = useGetDashboardQuery({
    variables: { userId: DEFAULT_USER_ID },
  });

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center bg-slate-50">
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-4 text-sm font-medium text-slate-700 shadow-sm">
          Loading dashboard...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[calc(100vh-3.5rem)] bg-gradient-to-b from-slate-50 to-slate-100 px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <div className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-rose-800">
            <p className="font-medium">Could not load dashboard</p>
            <p className="mt-1 text-sm">{error.message}</p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-3 rounded-lg bg-rose-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-rose-800"
            >
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const dashboard = data?.dashboard;
  if (!dashboard) {
    return null;
  }

  const alertRows = dashboard.rows.filter(
    (r) => r.alertTriggered || r.overBudget,
  );

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-gradient-to-b from-slate-50 to-slate-100 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600">
            Overview
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">Dashboard</h1>
          <p className="mt-2 text-slate-600">
            Spending vs budgets and alerts when you approach or exceed limits.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">Total spent</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {money.format(dashboard.totalSpent)}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">Total budgeted</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {money.format(dashboard.totalBudgeted)}
            </p>
          </div>
        </div>

        {alertRows.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-slate-900">
              Budget alerts
            </h2>
            {alertRows.map((row) => (
              <div
                key={row.budget.id}
                className={`rounded-2xl border p-5 shadow-sm ${
                  row.overBudget
                    ? "border-rose-400 bg-rose-50"
                    : "border-amber-400 bg-amber-50"
                }`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                      {row.overBudget ? "Over budget" : "Threshold reached"}
                    </p>
                    <p className="mt-1 text-lg font-semibold text-slate-900">
                      {row.budget.category}
                    </p>
                    <p className="mt-1 text-sm text-slate-700">
                      {row.overBudget ? (
                        <>
                          You&apos;ve spent {money.format(row.spent)} on a{" "}
                          {money.format(row.budget.amount)} budget (
                          {pct(row.usagePercent)} used).
                        </>
                      ) : (
                        <>
                          Spending is {pct(row.usagePercent)} of this budget
                          (alert at {pct(row.budget.thresholdPercent)}).
                        </>
                      )}
                    </p>
                  </div>
                  <div className="flex flex-shrink-0 flex-wrap gap-2">
                    <Link
                      href="/expenses"
                      className="inline-flex rounded-lg bg-white px-3 py-2 text-sm font-medium text-indigo-700 ring-1 ring-inset ring-indigo-200 hover:bg-indigo-50"
                    >
                      Review expenses
                    </Link>
                    <Link
                      href="/budgets"
                      className="inline-flex rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                    >
                      Adjust budget
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">
            Budgets at a glance
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Per-category spend vs limit and alert threshold.
          </p>
          {dashboard.rows.length === 0 ? (
            <p className="mt-6 rounded-xl border border-dashed border-slate-300 py-10 text-center text-slate-500">
              No budgets yet.{" "}
              <Link
                href="/budgets"
                className="font-medium text-indigo-600 hover:text-indigo-700"
              >
                Add a budget
              </Link>
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-200">
              {dashboard.rows.map((row) => (
                <li
                  key={row.budget.id}
                  className="flex flex-col gap-2 py-4 first:pt-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-medium text-slate-900">
                      {row.budget.category}
                    </p>
                    <p className="text-sm text-slate-500">
                      Spent {money.format(row.spent)} of{" "}
                      {money.format(row.budget.amount)} · Alert ≥{" "}
                      {pct(row.budget.thresholdPercent)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        row.overBudget
                          ? "bg-rose-100 text-rose-800"
                          : row.alertTriggered
                            ? "bg-amber-100 text-amber-900"
                            : "bg-emerald-50 text-emerald-800"
                      }`}
                    >
                      {row.overBudget
                        ? "Over limit"
                        : row.alertTriggered
                          ? "Watch"
                          : "OK"}
                    </span>
                    <span className="text-sm font-medium text-slate-700">
                      {pct(row.usagePercent)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
