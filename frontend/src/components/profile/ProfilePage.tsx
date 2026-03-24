"use client";

import { useCurrentUser } from "~/hooks/useCurrentUser";
import { useGetDashboardSummaryQuery } from "~/generated/graphql";
import { SkeletonLine } from "~/components/ui/Skeleton";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value);
}

export default function ProfilePage() {
  const { user, userId, loading: userLoading } = useCurrentUser();

  const { data: summary } = useGetDashboardSummaryQuery({
    variables: { userId: userId! },
    skip: !userId,
  });

  if (userLoading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <SkeletonLine className="h-8 w-32" />
          <SkeletonLine className="h-4 w-48" />
        </div>
        <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-5">
            <SkeletonLine className="h-16 w-16 shrink-0 rounded-full" />
            <div className="flex-1 space-y-2">
              <SkeletonLine className="h-5 w-40" />
              <SkeletonLine className="h-4 w-56" />
              <SkeletonLine className="h-3 w-32" />
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
          <SkeletonLine className="mb-4 h-5 w-36" />
          <div className="grid gap-6 sm:grid-cols-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="space-y-2">
                <SkeletonLine className="h-3 w-20" />
                <SkeletonLine className="h-7 w-24" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center">
        <p className="text-sm text-slate-400">No user found</p>
      </div>
    );
  }

  const dash = summary?.dashboardSummary;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Profile
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Your account information
        </p>
      </div>

      <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-sm transition-shadow duration-300 hover:shadow-md">
        <div className="flex items-center gap-5">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-navy-900 text-xl font-semibold text-white shadow-inner ring-4 ring-navy-900/10">
            {user.name
              .split(" ")
              .map((n: string) => n[0])
              .join("")
              .toUpperCase()}
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {user.name}
            </h2>
            <p className="text-sm text-slate-500">{user.email}</p>
            <p className="mt-1 text-xs text-slate-400">
              Member since{" "}
              {new Date(user.createdAt).toLocaleDateString("en-US", {
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>
        </div>
      </div>

      {dash && (
        <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-sm transition-shadow duration-300 hover:shadow-md">
          <h3 className="mb-4 text-base font-semibold text-slate-900">
            Account Summary
          </h3>
          <div className="grid gap-6 sm:grid-cols-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Total Spend
              </p>
              <p className="mt-1 text-xl font-semibold tabular-nums text-slate-900">
                {formatCurrency(dash.totalSpend)}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Total Expenses
              </p>
              <p className="mt-1 text-xl font-semibold tabular-nums text-slate-900">
                {dash.expenseCount}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Active Budgets
              </p>
              <p className="mt-1 text-xl font-semibold tabular-nums text-slate-900">
                {dash.budgetCount}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-sm transition-shadow duration-300 hover:shadow-md">
        <h3 className="mb-4 text-base font-semibold tracking-tight text-slate-900">
          Account Details
        </h3>
        <dl className="space-y-4">
          <div className="flex justify-between border-b border-slate-100 pb-3">
            <dt className="text-sm text-slate-500">User ID</dt>
            <dd className="text-sm font-mono text-slate-700">{user.id}</dd>
          </div>
          <div className="flex justify-between border-b border-slate-100 pb-3">
            <dt className="text-sm text-slate-500">Full Name</dt>
            <dd className="text-sm font-medium text-slate-900">{user.name}</dd>
          </div>
          <div className="flex justify-between border-b border-slate-100 pb-3">
            <dt className="text-sm text-slate-500">Email</dt>
            <dd className="text-sm font-medium text-slate-900">{user.email}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-sm text-slate-500">Created</dt>
            <dd className="text-sm text-slate-700">
              {new Date(user.createdAt).toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
