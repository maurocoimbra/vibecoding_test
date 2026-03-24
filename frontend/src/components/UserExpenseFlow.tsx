"use client";

import { useCallback, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ExpenseStatus,
  useCreateExpenseMutation,
  useGetExpensesForUserQuery,
} from "~/generated/graphql";
import WorkflowNav from "~/components/WorkflowNav";

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

function statusStyles(status: ExpenseStatus): string {
  switch (status) {
    case ExpenseStatus.Pending:
      return "bg-amber-50 text-amber-900 ring-amber-200";
    case ExpenseStatus.Accepted:
      return "bg-emerald-50 text-emerald-900 ring-emerald-200";
    case ExpenseStatus.Rejected:
      return "bg-rose-50 text-rose-900 ring-rose-200";
    default:
      return "bg-slate-100 text-slate-700 ring-slate-200";
  }
}

export default function UserExpenseFlow() {
  const searchParams = useSearchParams();
  const userId = searchParams.get("userId")?.trim() || null;

  const { data, loading, error, refetch } = useGetExpensesForUserQuery({
    variables: { userId: userId ?? "" },
    skip: !userId,
  });

  const [createExpense, { loading: creating }] = useCreateExpenseMutation();

  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [banner, setBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const expenses = useMemo(
    () => data?.expensesForUser ?? [],
    [data?.expensesForUser],
  );

  const resetForm = useCallback(() => {
    setName("");
    setAmount("");
    setDescription("");
  }, []);

  const handleSubmit = async () => {
    if (!userId) return;
    const trimmedName = name.trim();
    const n = Number.parseFloat(amount);
    if (!trimmedName) {
      setBanner({ type: "error", text: "Enter an expense name." });
      return;
    }
    if (!Number.isFinite(n) || n <= 0) {
      setBanner({ type: "error", text: "Enter a valid amount greater than zero." });
      return;
    }
    setBanner(null);
    try {
      await createExpense({
        variables: {
          input: {
            userId,
            name: trimmedName,
            amount: n,
            description: description.trim(),
          },
        },
      });
      setBanner({ type: "success", text: "Expense submitted." });
      resetForm();
      await refetch();
    } catch (e) {
      setBanner({
        type: "error",
        text: e instanceof Error ? e.message : "Could not create expense.",
      });
    }
  };

  if (!userId) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-3xl">
          <WorkflowNav />
          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <h1 className="text-xl font-semibold text-slate-900">
              Select a user
            </h1>
            <p className="mt-2 text-slate-600">
              Add{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-sm">
                ?userId=
              </code>{" "}
              to the URL, or go home and pick someone from the list.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <WorkflowNav />

        <header className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600">
            User
          </p>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            Your expenses
          </h1>
          <p className="mt-1 font-mono text-xs text-slate-500">{userId}</p>
        </header>

        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">
            New expense
          </h2>
          <div className="mt-4 flex flex-col gap-3">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Name"
              disabled={creating}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
            <input
              type="number"
              min="0"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Amount (USD)"
              disabled={creating}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description"
              rows={3}
              disabled={creating}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
            <button
              type="button"
              onClick={() => void handleSubmit()}
              disabled={creating}
              className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {creating ? "Submitting…" : "Submit expense"}
            </button>
          </div>
        </div>

        {banner ? (
          <div
            className={`mb-6 rounded-xl border p-4 text-sm ${
              banner.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border-rose-200 bg-rose-50 text-rose-900"
            }`}
          >
            {banner.text}
          </div>
        ) : null}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">History</h2>
          {loading ? (
            <p className="mt-4 text-sm text-slate-500">Loading expenses…</p>
          ) : error ? (
            <p className="mt-4 text-sm text-rose-600">{error.message}</p>
          ) : expenses.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-slate-200 py-10 text-center text-sm text-slate-500">
              No expenses yet.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {expenses.map((ex) => (
                <li
                  key={ex.id}
                  className="rounded-xl border border-slate-100 bg-slate-50/70 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-medium text-slate-900">{ex.name}</p>
                      <p className="mt-1 text-sm text-slate-600">
                        {ex.description || "—"}
                      </p>
                      <p className="mt-2 text-lg font-semibold tabular-nums text-slate-900">
                        {money.format(ex.amount)}
                      </p>
                      {ex.managerNotes ? (
                        <p className="mt-2 text-xs text-slate-500">
                          Manager note: {ex.managerNotes}
                        </p>
                      ) : null}
                    </div>
                    <span
                      className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ring-1 ring-inset ${statusStyles(
                        ex.status,
                      )}`}
                    >
                      {ex.status}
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
