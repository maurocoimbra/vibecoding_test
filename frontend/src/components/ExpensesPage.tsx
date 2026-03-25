"use client";

import { ApolloError, useMutation, useQuery } from "@apollo/client";
import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import {
  CREATE_EXPENSE,
  DELETE_EXPENSE,
  GET_BUDGETS,
  GET_DASHBOARD,
  GET_EXPENSES,
  UPDATE_EXPENSE,
} from "~/graphql/expense-tracker";
import type {
  ExpenseCreateInput,
  ExpenseUpdateInput,
  GetBudgetsQuery,
  GetExpensesQuery,
} from "~/generated/graphql";
import { DEFAULT_USER_ID } from "~/lib/constants";

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200";

const labelClass = "mb-1 block text-sm font-medium text-slate-700";

export default function ExpensesPage() {
  const [banner, setBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [createName, setCreateName] = useState("");
  const [createCategory, setCreateCategory] = useState("");
  const [createAmount, setCreateAmount] = useState("");
  const [createBudgetId, setCreateBudgetId] = useState("");
  const [createDescription, setCreateDescription] = useState("");

  const [editName, setEditName] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [editBudgetId, setEditBudgetId] = useState("");
  const [editDescription, setEditDescription] = useState("");

  const {
    data: expensesData,
    loading: expensesLoading,
    error: expensesError,
    refetch: refetchExpenses,
  } = useQuery<GetExpensesQuery>(GET_EXPENSES, {
    variables: { userId: DEFAULT_USER_ID },
  });

  const {
    data: budgetsData,
    loading: budgetsLoading,
    error: budgetsError,
    refetch: refetchBudgets,
  } = useQuery<GetBudgetsQuery>(GET_BUDGETS, {
    variables: { userId: DEFAULT_USER_ID },
  });

  const dashboardRefetch = {
    query: GET_DASHBOARD,
    variables: { userId: DEFAULT_USER_ID },
  };
  const [createExpense, { loading: creating }] = useMutation(CREATE_EXPENSE, {
    refetchQueries: [
      { query: GET_EXPENSES, variables: { userId: DEFAULT_USER_ID } },
      { query: GET_BUDGETS, variables: { userId: DEFAULT_USER_ID } },
      dashboardRefetch,
    ],
    awaitRefetchQueries: true,
  });
  const [updateExpense, { loading: updating }] = useMutation(UPDATE_EXPENSE, {
    refetchQueries: [
      { query: GET_EXPENSES, variables: { userId: DEFAULT_USER_ID } },
      { query: GET_BUDGETS, variables: { userId: DEFAULT_USER_ID } },
      dashboardRefetch,
    ],
    awaitRefetchQueries: true,
  });
  const [deleteExpense, { loading: deleting }] = useMutation(DELETE_EXPENSE, {
    refetchQueries: [
      { query: GET_EXPENSES, variables: { userId: DEFAULT_USER_ID } },
      dashboardRefetch,
    ],
    awaitRefetchQueries: true,
  });

  const budgets = budgetsData?.budgets ?? [];
  const expenses = expensesData?.expenses ?? [];

  const budgetOptions = useMemo(
    () =>
      budgets.map((b) => ({
        id: String(b.id),
        label: `${b.category} (${money.format(b.amount)})`,
      })),
    [budgets],
  );

  const startEdit = useCallback(
    (expense: NonNullable<GetExpensesQuery["expenses"]>[number]) => {
      setEditingId(String(expense.id));
      setEditName(expense.name);
      setEditCategory(expense.category);
      setEditAmount(String(expense.amount));
      setEditBudgetId(String(expense.budgetId));
      setEditDescription(expense.description ?? "");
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

  const handleCreate = async () => {
    setBanner(null);
    const amount = parseAmount(createAmount);
    if (!createName.trim() || !createCategory.trim() || !createBudgetId || !amount) {
      setBanner({
        type: "error",
        text: "Name, category, budget, and a positive amount are required.",
      });
      return;
    }
    const input: ExpenseCreateInput = {
      name: createName.trim(),
      category: createCategory.trim(),
      amount,
      budgetId: createBudgetId,
      description: createDescription.trim() || undefined,
    };
    try {
      await createExpense({
        variables: { userId: DEFAULT_USER_ID, input },
      });
      await refetchExpenses();
      await refetchBudgets();
      setCreateName("");
      setCreateCategory("");
      setCreateAmount("");
      setCreateDescription("");
      setCreateBudgetId("");
      setBanner({ type: "success", text: "Expense added." });
    } catch (e) {
      setBanner({
        type: "error",
        text:
          e instanceof ApolloError
            ? e.message
            : "Could not create expense.",
      });
    }
  };

  const handleUpdate = async (expenseId: string) => {
    setBanner(null);
    const amount = parseAmount(editAmount);
    if (!editName.trim() || !editCategory.trim() || !editBudgetId || !amount) {
      setBanner({
        type: "error",
        text: "Name, category, budget, and a positive amount are required.",
      });
      return;
    }
    const input: ExpenseUpdateInput = {
      name: editName.trim(),
      category: editCategory.trim(),
      amount,
      budgetId: editBudgetId,
      description: editDescription.trim() || null,
    };
    try {
      await updateExpense({
        variables: {
          userId: DEFAULT_USER_ID,
          expenseId,
          input,
        },
      });
      await refetchExpenses();
      await refetchBudgets();
      setEditingId(null);
      setBanner({ type: "success", text: "Expense updated." });
    } catch (e) {
      setBanner({
        type: "error",
        text:
          e instanceof ApolloError
            ? e.message
            : "Could not update expense.",
      });
    }
  };

  const handleDelete = async (expenseId: string) => {
    if (!window.confirm("Delete this expense?")) return;
    setBanner(null);
    try {
      await deleteExpense({
        variables: { userId: DEFAULT_USER_ID, expenseId },
      });
      await refetchExpenses();
      await refetchBudgets();
      if (editingId === expenseId) setEditingId(null);
      setBanner({ type: "success", text: "Expense deleted." });
    } catch (e) {
      setBanner({
        type: "error",
        text:
          e instanceof ApolloError
            ? e.message
            : "Could not delete expense.",
      });
    }
  };

  const loading = expensesLoading || budgetsLoading;
  const queryError = expensesError || budgetsError;

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center bg-slate-50">
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-4 text-sm font-medium text-slate-700 shadow-sm">
          Loading expenses...
        </div>
      </div>
    );
  }

  if (queryError) {
    return (
      <div className="min-h-[calc(100vh-3.5rem)] bg-gradient-to-b from-slate-50 to-slate-100 px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <div className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-rose-800">
            {queryError.message}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-gradient-to-b from-slate-50 to-slate-100 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-3xl font-bold text-slate-900">Expenses</h1>
          <p className="mt-2 text-slate-600">
            Add, edit, or remove expenses. Each expense must belong to one of
            your budgets.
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

        {budgets.length === 0 ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-950">
            <p className="font-medium">Create a budget first</p>
            <p className="mt-1 text-sm">
              Expenses must be linked to a budget.{" "}
              <Link
                href="/budgets"
                className="font-semibold text-indigo-700 underline hover:text-indigo-800"
              >
                Go to Budgets
              </Link>
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-900">Add expense</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={labelClass} htmlFor="create-name">
                  Name
                </label>
                <input
                  id="create-name"
                  className={inputClass}
                  value={createName}
                  onChange={(e) => setCreateName(e.target.value)}
                  placeholder="e.g. Groceries"
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="create-category">
                  Category
                </label>
                <input
                  id="create-category"
                  className={inputClass}
                  value={createCategory}
                  onChange={(e) => setCreateCategory(e.target.value)}
                  placeholder="e.g. Food"
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="create-amount">
                  Amount
                </label>
                <input
                  id="create-amount"
                  type="number"
                  min={0}
                  step="0.01"
                  className={inputClass}
                  value={createAmount}
                  onChange={(e) => setCreateAmount(e.target.value)}
                  placeholder="0.00"
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass} htmlFor="create-budget">
                  Budget
                </label>
                <select
                  id="create-budget"
                  className={inputClass}
                  value={createBudgetId}
                  onChange={(e) => setCreateBudgetId(e.target.value)}
                >
                  <option value="">Select a budget</option>
                  {budgetOptions.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass} htmlFor="create-desc">
                  Description (optional)
                </label>
                <input
                  id="create-desc"
                  className={inputClass}
                  value={createDescription}
                  onChange={(e) => setCreateDescription(e.target.value)}
                  placeholder="Notes"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => void handleCreate()}
              disabled={creating}
              className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {creating ? "Saving…" : "Add expense"}
            </button>
          </div>
        )}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">All expenses</h2>
          {expenses.length === 0 ? (
            <p className="mt-6 rounded-xl border border-dashed border-slate-300 py-10 text-center text-slate-500">
              No expenses yet.
            </p>
          ) : (
            <ul className="mt-4 space-y-4">
              {expenses.map((expense) => {
                const id = String(expense.id);
                const isEditing = editingId === id;
                return (
                  <li
                    key={id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                  >
                    {isEditing ? (
                      <div className="space-y-3">
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div className="sm:col-span-2">
                            <label className={labelClass}>Name</label>
                            <input
                              className={inputClass}
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                            />
                          </div>
                          <div>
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
                          <div className="sm:col-span-2">
                            <label className={labelClass}>Budget</label>
                            <select
                              className={inputClass}
                              value={editBudgetId}
                              onChange={(e) => setEditBudgetId(e.target.value)}
                            >
                              {budgetOptions.map((o) => (
                                <option key={o.id} value={o.id}>
                                  {o.label}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="sm:col-span-2">
                            <label className={labelClass}>Description</label>
                            <input
                              className={inputClass}
                              value={editDescription}
                              onChange={(e) =>
                                setEditDescription(e.target.value)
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
                            {expense.name}
                          </p>
                          <p className="text-sm text-slate-600">
                            {expense.category} · {money.format(expense.amount)}
                          </p>
                          {expense.description ? (
                            <p className="mt-1 text-sm text-slate-500">
                              {expense.description}
                            </p>
                          ) : null}
                          <p className="mt-1 text-xs text-slate-400">
                            Budget:{" "}
                            {budgets.find(
                              (b) => String(b.id) === String(expense.budgetId),
                            )?.category ?? "—"}
                          </p>
                        </div>
                        <div className="flex flex-shrink-0 gap-2">
                          <button
                            type="button"
                            onClick={() => startEdit(expense)}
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
