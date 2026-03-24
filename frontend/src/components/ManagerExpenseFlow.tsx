"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ExpenseDecisionStatusGql,
  ExpenseStatus,
  useDecideExpenseMutation,
  useGetExpensesForManagerQuery,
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

export default function ManagerExpenseFlow() {
  const searchParams = useSearchParams();
  const managerId = searchParams.get("managerId")?.trim() || null;

  const { data, loading, error, refetch } = useGetExpensesForManagerQuery({
    variables: { managerId: managerId ?? "" },
    skip: !managerId,
  });

  const [decideExpense, { loading: deciding }] = useDecideExpenseMutation();

  const [notesByExpense, setNotesByExpense] = useState<Record<string, string>>(
    {},
  );
  const [actionError, setActionError] = useState<string | null>(null);

  const expenses = useMemo(
    () => data?.expensesForManager ?? [],
    [data?.expensesForManager],
  );

  const setNote = (id: string, value: string) => {
    setNotesByExpense((prev) => ({ ...prev, [id]: value }));
  };

  const handleDecide = async (
    expenseId: string,
    status: ExpenseDecisionStatusGql,
  ) => {
    if (!managerId) return;
    setActionError(null);
    const notes = (notesByExpense[expenseId] ?? "").trim();
    try {
      await decideExpense({
        variables: {
          expenseId,
          input: {
            managerId,
            status,
            managerNotes: notes || null,
          },
        },
      });
      await refetch();
    } catch (e) {
      setActionError(
        e instanceof Error ? e.message : "Could not update expense.",
      );
    }
  };

  if (!managerId) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-3xl">
          <WorkflowNav />
          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <h1 className="text-xl font-semibold text-slate-900">
              Select a manager
            </h1>
            <p className="mt-2 text-slate-600">
              Add{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-sm">
                ?managerId=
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
            Manager
          </p>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            Team expenses
          </h1>
          <p className="mt-1 font-mono text-xs text-slate-500">{managerId}</p>
        </header>

        {actionError ? (
          <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
            {actionError}
          </div>
        ) : null}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          {loading ? (
            <p className="text-sm text-slate-500">Loading queue…</p>
          ) : error ? (
            <p className="text-sm text-rose-600">{error.message}</p>
          ) : expenses.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-sm text-slate-500">
              No expenses for this team.
            </p>
          ) : (
            <ul className="space-y-6">
              {expenses.map((ex) => (
                <li
                  key={ex.id}
                  className="rounded-xl border border-slate-100 bg-slate-50/70 p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-slate-900">{ex.name}</p>
                      <p className="mt-1 text-sm text-slate-600">
                        {ex.description || "—"}
                      </p>
                      <p className="mt-2 text-lg font-semibold tabular-nums text-slate-900">
                        {money.format(ex.amount)}
                      </p>
                      <p className="mt-1 font-mono text-[11px] text-slate-400">
                        Submitter {ex.userId}
                      </p>
                    </div>
                    <span
                      className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ring-1 ring-inset ${statusStyles(
                        ex.status,
                      )}`}
                    >
                      {ex.status}
                    </span>
                  </div>

                  {ex.status === ExpenseStatus.Pending ? (
                    <div className="mt-4 space-y-3 border-t border-slate-200/80 pt-4">
                      <textarea
                        value={notesByExpense[ex.id] ?? ""}
                        onChange={(e) => setNote(ex.id, e.target.value)}
                        placeholder="Optional note to submitter"
                        rows={2}
                        disabled={deciding}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                      />
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={deciding}
                          onClick={() =>
                            void handleDecide(
                              ex.id,
                              ExpenseDecisionStatusGql.Accepted,
                            )
                          }
                          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-400"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          disabled={deciding}
                          onClick={() =>
                            void handleDecide(
                              ex.id,
                              ExpenseDecisionStatusGql.Rejected,
                            )
                          }
                          className="rounded-lg border border-rose-300 bg-white px-4 py-2 text-sm font-semibold text-rose-800 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ) : ex.managerNotes ? (
                    <p className="mt-4 border-t border-slate-200/80 pt-4 text-xs text-slate-500">
                      Your note: {ex.managerNotes}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
