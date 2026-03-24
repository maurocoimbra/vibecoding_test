"use client";

import { useState } from "react";
import { useCurrentUser } from "~/hooks/useCurrentUser";
import {
  useGetLatestExpensesQuery,
  useCreateExpenseMutation,
} from "~/generated/graphql";
import { GET_LATEST_EXPENSES, GET_DASHBOARD_SUMMARY } from "~/graphql/queries";
import { SkeletonLine } from "~/components/ui/Skeleton";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(value);
}

const CATEGORIES = ["Food", "Transport", "Software", "Office", "Entertainment", "Health", "Other"];

export default function ExpensesPage() {
  const { userId, loading: userLoading } = useCurrentUser();
  const [filterCategory, setFilterCategory] = useState<string>("");
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [value, setValue] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const { data, loading } = useGetLatestExpensesQuery({
    variables: {
      userId: userId!,
      category: filterCategory || undefined,
      limit: 50,
    },
    skip: !userId,
  });

  const [createExpense, { loading: creating }] = useCreateExpenseMutation({
    refetchQueries: [
      { query: GET_LATEST_EXPENSES, variables: { userId, limit: 50 } },
      { query: GET_DASHBOARD_SUMMARY, variables: { userId } },
    ],
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    setFeedback(null);
    try {
      await createExpense({
        variables: {
          input: {
            name: name.trim(),
            value: parseFloat(value),
            category,
            userId,
          },
        },
      });
      setName("");
      setValue("");
      setShowForm(false);
      setFeedback({ type: "success", text: "Expense created" });
      setTimeout(() => setFeedback(null), 3000);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to create expense",
      });
    }
  };

  if (userLoading || loading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <SkeletonLine className="h-8 w-40" />
            <SkeletonLine className="h-4 w-56 max-w-full" />
          </div>
          <SkeletonLine className="h-10 w-36 shrink-0 rounded-lg" />
        </div>
        <div className="flex gap-2 overflow-hidden">
          {[...Array(5)].map((_, i) => (
            <SkeletonLine key={i} className="h-8 w-16 shrink-0 rounded-lg" />
          ))}
        </div>
        <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="flex items-center justify-between border-b border-slate-50 px-6 py-4 last:border-0"
            >
              <div className="flex items-center gap-4">
                <SkeletonLine className="h-10 w-10 shrink-0 rounded-lg" />
                <div className="space-y-2">
                  <SkeletonLine className="h-4 w-32" />
                  <SkeletonLine className="h-3 w-24" />
                </div>
              </div>
              <SkeletonLine className="h-4 w-20" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const expenses = data?.latestExpenses ?? [];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Expenses
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track and manage your spending
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="shrink-0 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:bg-navy-800 hover:shadow-md active:scale-[0.98]"
        >
          {showForm ? "Cancel" : "+ New Expense"}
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
            New Expense
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">
                Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Team lunch"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-shadow duration-200 focus:border-navy-900 focus:outline-none focus:ring-2 focus:ring-navy-900/20"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">
                Amount
              </label>
              <input
                type="number"
                required
                min="0.01"
                step="0.01"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="0.00"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-shadow duration-200 focus:border-navy-900 focus:outline-none focus:ring-2 focus:ring-navy-900/20"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 transition-shadow duration-200 focus:border-navy-900 focus:outline-none focus:ring-2 focus:ring-navy-900/20"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="mt-4 flex justify-end">
            <button
              type="submit"
              disabled={creating || !name.trim() || !value}
              className="rounded-lg bg-brand-green px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:bg-brand-green/90 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
            >
              {creating ? "Creating..." : "Create Expense"}
            </button>
          </div>
        </form>
      )}

      <div className="-mx-1 flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
        <button
          type="button"
          onClick={() => setFilterCategory("")}
          className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-200 ${
            !filterCategory
              ? "bg-navy-900 text-white shadow-sm"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          All
        </button>
        {CATEGORIES.map((c) => (
          <button
            type="button"
            key={c}
            onClick={() => setFilterCategory(c)}
            className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-200 ${
              filterCategory === c
                ? "bg-navy-900 text-white shadow-sm"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200/80 bg-white shadow-sm transition-shadow duration-300 hover:shadow-md">
        {expenses.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-sm text-slate-400">No expenses found</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {expenses.map((exp) => (
              <div
                key={exp.id}
                className="group flex items-center justify-between px-6 py-4 transition-colors duration-200 hover:bg-slate-50/80"
              >
                <div className="flex min-w-0 flex-1 items-center gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface-50 text-sm font-semibold text-slate-500 transition-transform duration-200 group-hover:scale-105">
                    {exp.category.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-800">
                      {exp.name}
                    </p>
                    <p className="text-xs text-slate-400">
                      {exp.category} &middot;{" "}
                      {new Date(exp.date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                  </div>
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
