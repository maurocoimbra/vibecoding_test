"use client";

import { useMutation, useQuery } from "@apollo/client";
import { useState } from "react";
import { CREATE_EXPENSE, GET_LATEST_EXPENSES } from "~/graphql/queries";
import type {
  CreateExpenseMutation,
  GetLatestExpensesQuery,
} from "~/generated/graphql";

export default function ExpensesDashboard() {
  const [isCreatingExpense, setIsCreatingExpense] = useState(false);
  const [expenseName, setExpenseName] = useState("");
  const [expenseValue, setExpenseValue] = useState("");
  const [expenseUserId, setExpenseUserId] = useState("");
  const [expenseFeedback, setExpenseFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const {
    data: expensesData,
    loading: expensesLoading,
    error: expensesError,
    refetch: refetchExpenses,
  } = useQuery<GetLatestExpensesQuery>(GET_LATEST_EXPENSES, {
    variables: { limit: 10 },
  });
  const [createExpense] = useMutation<CreateExpenseMutation>(CREATE_EXPENSE);

  const handleCreateExpense = async () => {
    const trimmedName = expenseName.trim();
    const parsedValue = Number(expenseValue);
    const trimmedUserId = expenseUserId.trim();

    if (!trimmedName || !trimmedUserId) {
      setExpenseFeedback({
        type: "error",
        text: "Please provide expense name and user ID.",
      });
      return;
    }
    if (!Number.isFinite(parsedValue) || parsedValue <= 0) {
      setExpenseFeedback({
        type: "error",
        text: "Expense value must be a positive number.",
      });
      return;
    }

    setIsCreatingExpense(true);
    setExpenseFeedback(null);

    try {
      const result = await createExpense({
        variables: {
          input: {
            name: trimmedName,
            value: parsedValue,
            userId: trimmedUserId,
          },
        },
      });
      if (result.data?.createExpense) {
        setExpenseFeedback({
          type: "success",
          text: "Expense created successfully!",
        });
        setExpenseName("");
        setExpenseValue("");
        refetchExpenses();
      }
    } catch (error) {
      setExpenseFeedback({
        type: "error",
        text:
          error instanceof Error ? error.message : "Failed to create expense",
      });
    } finally {
      setIsCreatingExpense(false);
    }
  };

  if (expensesLoading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-medium text-slate-700">
          Loading expenses...
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-xl font-semibold text-slate-900">
          Create Expense
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <input
            type="text"
            value={expenseName}
            onChange={(event) => setExpenseName(event.target.value)}
            placeholder="Expense name"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            disabled={isCreatingExpense}
          />
          <input
            type="number"
            value={expenseValue}
            onChange={(event) => setExpenseValue(event.target.value)}
            placeholder="Value"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            disabled={isCreatingExpense}
            min="0"
            step="0.01"
          />
          <input
            type="text"
            value={expenseUserId}
            onChange={(event) => setExpenseUserId(event.target.value)}
            placeholder="User ID (UUID)"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            disabled={isCreatingExpense}
          />
        </div>
        <button
          onClick={handleCreateExpense}
          disabled={
            isCreatingExpense ||
            !expenseName.trim() ||
            !expenseValue.trim() ||
            !expenseUserId.trim()
          }
          className="mt-3 rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {isCreatingExpense ? "Creating..." : "Create Expense"}
        </button>
      </div>

      {expenseFeedback && (
        <div
          className={`rounded-xl p-4 ${
            expenseFeedback.type === "success"
              ? "border border-emerald-300 bg-emerald-50 text-emerald-800"
              : "border border-rose-300 bg-rose-50 text-rose-800"
          }`}
        >
          {expenseFeedback.text}
        </div>
      )}

      {expensesError && (
        <div className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-rose-800">
          Failed to load GraphQL data: {expensesError.message}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-1 text-lg font-semibold text-slate-900">
          Recent Expenses
        </h3>
        <p className="mb-4 text-sm text-slate-500">
          Latest expenses created through GraphQL
        </p>

        {!expensesData?.latestExpenses?.length ? (
          <p className="rounded-xl border border-dashed border-slate-300 py-10 text-center text-slate-500">
            No expenses yet
          </p>
        ) : (
          <div className="space-y-3">
            {expensesData.latestExpenses.map(
              (item) =>
                item && (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                  >
                    <div className="flex-1">
                      <p className="font-medium text-slate-900">
                        {item.name} - ${item.value}
                      </p>
                      <p className="text-sm text-slate-500">
                        User: {item.userId}
                      </p>
                    </div>
                    <p className="text-sm text-slate-500">
                      {item.createdAt &&
                        new Date(item.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                ),
            )}
          </div>
        )}
      </div>
    </>
  );
}
