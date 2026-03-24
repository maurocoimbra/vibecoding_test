"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

import {
  ExpenseStatus,
  useGetExpensesQuery,
  useReviewExpenseMutation,
} from "~/generated/graphql";
import { defaultManagerId } from "~/lib/seed-ids";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function ManagerView() {
  const search = useSearchParams();
  const managerId = useMemo(() => {
    const q = search.get("managerId");
    if (q && UUID_RE.test(q)) return q;
    return defaultManagerId();
  }, [search]);

  const validParam =
    !search.get("managerId") || UUID_RE.test(search.get("managerId") ?? "");

  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const { data, loading, error, refetch } = useGetExpensesQuery({
    variables: { limit: 100 },
  });

  const [reviewExpense] = useReviewExpenseMutation();

  const setNote = (id: string, value: string) => {
    setNotes((prev) => ({ ...prev, [id]: value }));
  };

  const handleReview = async (expenseId: string, status: ExpenseStatus) => {
    setBanner(null);
    const decisionNote = (notes[expenseId] ?? "").trim();
    if (!decisionNote) {
      setBanner({ kind: "err", text: "A decision note is required for every action." });
      return;
    }
    setBusyId(expenseId);
    try {
      await reviewExpense({
        variables: {
          input: {
            expenseId,
            managerId,
            status,
            decisionNote,
          },
        },
      });
      setBanner({ kind: "ok", text: "Decision recorded." });
      setNotes((prev) => {
        const next = { ...prev };
        delete next[expenseId];
        return next;
      });
      await refetch();
    } catch (err) {
      setBanner({
        kind: "err",
        text: err instanceof Error ? err.message : "Review failed.",
      });
    } finally {
      setBusyId(null);
    }
  };

  const expenses = data?.expenses ?? [];

  return (
    <div className="min-h-screen bg-[var(--color-paper)] px-4 py-10 text-[var(--color-ink)] sm:px-6">
      <div className="mx-auto max-w-5xl space-y-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-accent)]">
              Manager
            </p>
            <h1 className="font-display mt-1 text-3xl">Expense inbox</h1>
            <p className="mt-2 text-sm text-[var(--color-muted)]">
              Acting as manager <span className="font-mono text-xs">{managerId}</span>
            </p>
          </div>
          <Link
            href="/"
            className="text-sm font-medium text-[var(--color-accent)] underline-offset-4 transition hover:underline"
          >
            ← Home
          </Link>
        </div>

        {!validParam && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
            Invalid <code>managerId</code> query param; using the default seed manager instead.
          </div>
        )}

        {banner && (
          <div
            className={`rounded-xl px-4 py-3 text-sm ${
              banner.kind === "ok"
                ? "border border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border border-rose-200 bg-rose-50 text-rose-900"
            }`}
          >
            {banner.text}
          </div>
        )}

        {loading && (
          <p className="rounded-xl border border-dashed border-black/15 py-12 text-center text-[var(--color-muted)]">
            Loading queue…
          </p>
        )}

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-900">
            {error.message}
          </div>
        )}

        {!loading && !error && (
          <div className="overflow-x-auto rounded-2xl border border-black/10 bg-[var(--color-surface)] shadow-sm">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-black/10 bg-black/[0.03] text-xs uppercase tracking-wide text-[var(--color-muted)]">
                  <th className="px-4 py-3 font-semibold">When</th>
                  <th className="px-4 py-3 font-semibold">Employee</th>
                  <th className="px-4 py-3 font-semibold">Detail</th>
                  <th className="px-4 py-3 font-semibold">Amount</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Decision</th>
                </tr>
              </thead>
              <tbody>
                {expenses.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-[var(--color-muted)]">
                      No expenses in the system.
                    </td>
                  </tr>
                ) : (
                  expenses.map((row, i) =>
                    row ? (
                      <tr
                        key={row.id}
                        className="rise-in border-b border-black/5 transition hover:bg-black/[0.02]"
                        style={{ animationDelay: `${i * 45}ms` }}
                      >
                        <td className="whitespace-nowrap px-4 py-3 text-[var(--color-muted)]">
                          {row.createdAt
                            ? new Date(row.createdAt).toLocaleDateString()
                            : "—"}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs">{row.userId}</td>
                        <td className="max-w-xs px-4 py-3">
                          <span className="line-clamp-2">{row.description}</span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-medium">${row.amount}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${
                              row.status === ExpenseStatus.Approved
                                ? "bg-emerald-100 text-emerald-900"
                                : row.status === ExpenseStatus.Rejected
                                  ? "bg-rose-100 text-rose-900"
                                  : "bg-amber-100 text-amber-950"
                            }`}
                          >
                            {row.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 align-top">
                          {row.status === ExpenseStatus.Pending ? (
                            <div className="flex min-w-[200px] flex-col gap-2">
                              <textarea
                                value={notes[String(row.id)] ?? ""}
                                onChange={(e) => setNote(String(row.id), e.target.value)}
                                rows={2}
                                disabled={busyId === String(row.id)}
                                placeholder="Required note for audit"
                                className="w-full resize-y rounded-lg border border-black/15 bg-white px-2 py-1.5 text-xs outline-none ring-[var(--color-accent)] focus:ring-2"
                              />
                              <div className="flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  disabled={busyId === String(row.id)}
                                  onClick={() =>
                                    void handleReview(String(row.id), ExpenseStatus.Approved)
                                  }
                                  className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-50"
                                >
                                  Approve
                                </button>
                                <button
                                  type="button"
                                  disabled={busyId === String(row.id)}
                                  onClick={() =>
                                    void handleReview(String(row.id), ExpenseStatus.Rejected)
                                  }
                                  className="rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-800 disabled:opacity-50"
                                >
                                  Reject
                                </button>
                              </div>
                            </div>
                          ) : (
                            <span className="text-xs text-[var(--color-muted)]">
                              {row.decisionNote ?? "—"}
                            </span>
                          )}
                        </td>
                      </tr>
                    ) : null,
                  )
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
