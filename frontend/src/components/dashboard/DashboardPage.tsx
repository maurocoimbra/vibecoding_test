"use client";

import { useCurrentUser } from "~/hooks/useCurrentUser";
import {
  useGetDashboardSummaryQuery,
  useGetLatestExpensesQuery,
  useGetBudgetAlertsQuery,
  AlertStatusGql,
} from "~/generated/graphql";
import { budgetProgressFillClass } from "~/lib/budgetUi";
import { SkeletonCard, SkeletonLine } from "~/components/ui/Skeleton";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value);
}

export default function DashboardPage() {
  const { userId, loading: userLoading } = useCurrentUser();

  const { data: summary, loading: summaryLoading } =
    useGetDashboardSummaryQuery({
      variables: { userId: userId! },
      skip: !userId,
    });

  const { data: expenses } = useGetLatestExpensesQuery({
    variables: { userId: userId!, limit: 5 },
    skip: !userId,
  });

  const { data: alerts } = useGetBudgetAlertsQuery({
    variables: { userId: userId!, status: AlertStatusGql.Active },
    skip: !userId,
  });

  if (userLoading || summaryLoading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <SkeletonLine className="h-8 w-48" />
          <SkeletonLine className="h-4 w-72 max-w-full" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
        <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
          <SkeletonLine className="mb-4 h-5 w-40" />
          {[...Array(4)].map((_, i) => (
            <div key={i} className="mb-4 last:mb-0">
              <SkeletonLine className="mb-2 h-3 w-full max-w-xs" />
              <SkeletonLine className="h-2 w-full rounded-full" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const dash = summary?.dashboardSummary;
  const activeAlerts = alerts?.budgetAlerts ?? [];
  const recentExpenses = expenses?.latestExpenses ?? [];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Overview of your spending and budgets
        </p>
      </div>

      {activeAlerts.length > 0 && (
        <div className="flex items-center gap-3 rounded-xl border border-brand-red/25 bg-brand-red/[0.06] px-4 py-3 shadow-sm transition-shadow duration-300 hover:shadow-md">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-red/15 animate-pulse-ring">
            <svg
              className="h-4 w-4 text-brand-red"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"
              />
            </svg>
          </div>
          <div>
            <p className="text-sm font-medium text-brand-red">
              {activeAlerts.length} active budget{" "}
              {activeAlerts.length === 1 ? "alert" : "alerts"}
            </p>
            <p className="text-xs text-slate-600">
              Some budgets have exceeded their threshold
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          label="Total Spend"
          value={formatCurrency(dash?.totalSpend ?? 0)}
          accent="text-slate-900"
        />
        <SummaryCard
          label="Expenses"
          value={String(dash?.expenseCount ?? 0)}
          accent="text-slate-900"
        />
        <SummaryCard
          label="Budgets"
          value={String(dash?.budgetCount ?? 0)}
          accent="text-slate-900"
        />
        <SummaryCard
          label="Active Alerts"
          value={String(dash?.activeAlertsCount ?? 0)}
          accent={
            (dash?.activeAlertsCount ?? 0) > 0
              ? "text-brand-red"
              : "text-brand-green"
          }
        />
      </div>

      {dash?.categoryBreakdown && dash.categoryBreakdown.length > 0 && (
        <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-sm transition-shadow duration-300 hover:shadow-md">
          <h2 className="text-base font-semibold tracking-tight text-slate-900">
            Spending by Category
          </h2>
          <div className="mt-4 space-y-4">
            {dash.categoryBreakdown.map((cat) => {
              const pct = cat.percentage;
              return (
                <div key={cat.category}>
                  <div className="mb-1.5 flex items-baseline justify-between gap-2">
                    <span className="text-sm font-medium text-slate-700">
                      {cat.category}
                    </span>
                    <span className="tabular-nums text-sm text-slate-500">
                      {formatCurrency(cat.total)}
                      {cat.budgetAmount != null && (
                        <span className="text-slate-400">
                          {" "}
                          / {formatCurrency(cat.budgetAmount)}
                        </span>
                      )}
                    </span>
                  </div>
                  {cat.budgetAmount != null && (
                    <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full min-w-0 rounded-full transition-[width] duration-500 ease-out ${budgetProgressFillClass(pct)}`}
                        style={{
                          width: `${Math.min(pct, 100)}%`,
                        }}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-sm transition-shadow duration-300 hover:shadow-md">
        <h2 className="text-base font-semibold tracking-tight text-slate-900">
          Recent Expenses
        </h2>
        {recentExpenses.length === 0 ? (
          <p className="mt-4 text-center text-sm text-slate-400">
            No expenses yet
          </p>
        ) : (
          <div className="mt-3 divide-y divide-slate-100">
            {recentExpenses.map((exp) => (
              <div
                key={exp.id}
                className="flex items-center justify-between py-3 transition-colors duration-200 hover:bg-slate-50/80"
              >
                <div>
                  <p className="text-sm font-medium text-slate-800">
                    {exp.name}
                  </p>
                  <p className="text-xs text-slate-400">
                    {exp.category} &middot;{" "}
                    {new Date(exp.date).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                </div>
                <span className="tabular-nums text-sm font-semibold text-slate-900">
                  {formatCurrency(exp.value)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-250 hover:-translate-y-0.5 hover:shadow-md">
      <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <p className={`mt-2 text-2xl font-semibold tabular-nums ${accent}`}>
        {value}
      </p>
    </div>
  );
}
