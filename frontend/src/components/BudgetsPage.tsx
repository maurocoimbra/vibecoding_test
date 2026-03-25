"use client";

import { ApolloError, useMutation, useQuery } from "@apollo/client";
import { useCallback, useState } from "react";
import {
  CREATE_BUDGET,
  DELETE_BUDGET,
  GET_BUDGETS,
  GET_DASHBOARD,
  UPDATE_BUDGET,
} from "~/graphql/expense-tracker";
import type {
  BudgetCreateInput,
  BudgetUpdateInput,
  GetBudgetsQuery,
} from "~/generated/graphql";
import { DEFAULT_USER_ID } from "~/lib/constants";

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200";

const labelClass = "mb-1 block text-sm font-medium text-slate-700";

function graphqlErrorMessage(e: unknown): string {
  if (e instanceof ApolloError) {
    return e.graphQLErrors[0]?.message ?? e.message;
  }
  if (e instanceof Error) return e.message;
  return "Something went wrong.";
}

export default function BudgetsPage() {
  const [banner, setBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [createCategory, setCreateCategory] = useState("");
  const [createAmount, setCreateAmount] = useState("");
  const [createThreshold, setCreateThreshold] = useState("80");

  const [editCategory, setEditCategory] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [editThreshold, setEditThreshold] = useState("");

  const { data, loading, error, refetch: refetchBudgets } =
    useQuery<GetBudgetsQuery>(GET_BUDGETS, {
      variables: { userId: DEFAULT_USER_ID },
    });

  const dashboardRefetch = {
    query: GET_DASHBOARD,
    variables: { userId: DEFAULT_USER_ID },
  };

  const [createBudget, { loading: creating }] = useMutation(CREATE_BUDGET, {
    refetchQueries: [
      { query: GET_BUDGETS, variables: { userId: DEFAULT_USER_ID } },
      dashboardRefetch,
    ],
    awaitRefetchQueries: true,
  });

  const [updateBudget, { loading: updating }] = useMutation(UPDATE_BUDGET, {
    refetchQueries: [
      { query: GET_BUDGETS, variables: { userId: DEFAULT_USER_ID } },
      dashboardRefetch,
    ],
    awaitRefetchQueries: true,
  });

  const [deleteBudget, { loading: deleting }] = useMutation(DELETE_BUDGET, {
    refetchQueries: [
      { query: GET_BUDGETS, variables: { userId: DEFAULT_USER_ID } },
      dashboardRefetch,
    ],
    awaitRefetchQueries: true,
  });

  const budgets = data?.budgets ?? [];

  const startEdit = useCallback(
    (b: NonNullable<GetBudgetsQuery["budgets"]>[number]) => {
      setEditingId(String(b.id));
      setEditCategory(b.category);
      setEditAmount(String(b.amount));
      setEditThreshold(String(b.thresholdPercent));
      setBanner(null);
    },
    [],
  );

  const cancelEdit = useCallback(() => {
    setEditingId(null);
  }, []);

  const parseAmount = (raw: string): number | null => {
    const n = Number.parseFloat(raw);
    if (Number.isNaN(n) || n <= 0) return null;
    return n;
  };

  const parseThreshold = (raw: string): number | null => {
    const n = Number.parseFloat(raw);
    if (Number.isNaN(n) || n < 0 || n > 100) return null;
    return n;
  };

  const handleCreate = async () => {
    setBanner(null);
    const amount = parseAmount(createAmount);
    const threshold = parseThreshold(createThreshold);
    if (!createCategory.trim() || amount === null || threshold === null) {
      setBanner({
        type: "error",
        text: "Category, a positive amount, and threshold 0–100 are required.",
      });
      return;
    }
    const input: BudgetCreateInput = {
      category: createCategory.trim(),
      amount,
      thresholdPercent: threshold,
    };
    try {
      await createBudget({
        variables: { userId: DEFAULT_USER_ID, input },
      });
      await refetchBudgets();
      setCreateCategory("");
      setCreateAmount("");
      setCreateThreshold("80");
      setBanner({ type: "success", text: "Budget created." });
    } catch (e) {
      setBanner({ type: "error", text: graphqlErrorMessage(e) });
    }
  };

  const handleUpdate = async (budgetId: string) => {
    setBanner(null);
    const amount = parseAmount(editAmount);
    const threshold = parseThreshold(editThreshold);
    if (!editCategory.trim() || amount === null || threshold === null) {
      setBanner({
        type: "error",
        text: "Category, a positive amount, and threshold 0–100 are required.",
      });
      return;
    }
    const input: BudgetUpdateInput = {
      category: editCategory.trim(),
      amount,
      thresholdPercent: threshold,
    };
    try {
      await updateBudget({
        variables: {
          userId: DEFAULT_USER_ID,
          budgetId,
          input,
        },
      });
      await refetchBudgets();
      setEditingId(null);
      setBanner({ type: "success", text: "Budget updated." });
    } catch (e) {
      setBanner({ type: "error", text: graphqlErrorMessage(e) });
    }
  };

  const handleDelete = async (budgetId: string) => {
    if (!window.confirm("Delete this budget?")) return;
    setBanner(null);
    try {
      await deleteBudget({
        variables: { userId: DEFAULT_USER_ID, budgetId },
      });
      await refetchBudgets();
      if (editingId === budgetId) setEditingId(null);
      setBanner({ type: "success", text: "Budget deleted." });
    } catch (e) {
      setBanner({
        type: "error",
        text: graphqlErrorMessage(e),
      });
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center bg-slate-50">
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-4 text-sm font-medium text-slate-700 shadow-sm">
          Loading budgets...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[calc(100vh-3.5rem)] bg-gradient-to-b from-slate-50 to-slate-100 px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <div className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-rose-800">
            {error.message}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-gradient-to-b from-slate-50 to-slate-100 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-3xl font-bold text-slate-900">Budgets</h1>
          <p className="mt-2 text-slate-600">
            Set category limits and alert thresholds. Budgets with expenses
            cannot be deleted until those expenses are removed or moved.
          </p>
        </div>

        {banner && (
          <div
            className={`rounded-xl p-4 ${
              banner.type === "success"
                ? "border border-emerald-300 bg-emerald-50 text-emerald-800"
                : "border border-rose-300 bg-rose-50 text-rose-800"
            }`}
          >
            {banner.text}
          </div>
        )}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">Add budget</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-3">
              <label className={labelClass} htmlFor="b-create-cat">
                Category
              </label>
              <input
                id="b-create-cat"
                className={inputClass}
                value={createCategory}
                onChange={(e) => setCreateCategory(e.target.value)}
                placeholder="e.g. Food"
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="b-create-amt">
                Amount
              </label>
              <input
                id="b-create-amt"
                type="number"
                min={0}
                step="0.01"
                className={inputClass}
                value={createAmount}
                onChange={(e) => setCreateAmount(e.target.value)}
                placeholder="0.00"
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="b-create-th">
                Alert threshold (%)
              </label>
              <input
                id="b-create-th"
                type="number"
                min={0}
                max={100}
                step="0.1"
                className={inputClass}
                value={createThreshold}
                onChange={(e) => setCreateThreshold(e.target.value)}
                placeholder="80"
              />
            </div>
          </div>
          <button
            type="button"
            onClick={() => void handleCreate()}
            disabled={creating}
            className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {creating ? "Saving…" : "Add budget"}
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">Your budgets</h2>
          {budgets.length === 0 ? (
            <p className="mt-6 rounded-xl border border-dashed border-slate-300 py-10 text-center text-slate-500">
              No budgets yet. Add one above.
            </p>
          ) : (
            <ul className="mt-4 space-y-4">
              {budgets.map((b) => {
                const id = String(b.id);
                const isEditing = editingId === id;
                return (
                  <li
                    key={id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                  >
                    {isEditing ? (
                      <div className="space-y-3">
                        <div className="grid gap-3 sm:grid-cols-3">
                          <div className="sm:col-span-3">
                            <label className={labelClass}>Category</label>
                            <input
                              className={inputClass}
                              value={editCategory}
                              onChange={(e) => setEditCategory(e.target.value)}
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Amount</label>
                            <input
                              type="number"
                              min={0}
                              step="0.01"
                              className={inputClass}
                              value={editAmount}
                              onChange={(e) => setEditAmount(e.target.value)}
                            />
                          </div>
                          <div>
                            <label className={labelClass}>
                              Alert threshold (%)
                            </label>
                            <input
                              type="number"
                              min={0}
                              max={100}
                              step="0.1"
                              className={inputClass}
                              value={editThreshold}
                              onChange={(e) =>
                                setEditThreshold(e.target.value)
                              }
                            />
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => void handleUpdate(id)}
                            disabled={updating}
                            className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:bg-slate-400"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={cancelEdit}
                            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <p className="font-medium text-slate-900">
                            {b.category}
                          </p>
                          <p className="text-sm text-slate-600">
                            {money.format(b.amount)} limit · Alert at{" "}
                            {b.thresholdPercent}%
                          </p>
                        </div>
                        <div className="flex flex-shrink-0 gap-2">
                          <button
                            type="button"
                            onClick={() => startEdit(b)}
                            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDelete(id)}
                            disabled={deleting}
                            className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-sm font-medium text-rose-800 hover:bg-rose-100 disabled:opacity-50"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
