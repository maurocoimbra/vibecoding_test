"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";

import {
  useCreateExpenseMutation,
  useGetExpensesQuery,
  ExpenseStatus,
} from "~/generated/graphql";
import { defaultUserId } from "~/lib/seed-ids";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function statusStyles(status: ExpenseStatus) {
  switch (status) {
    case ExpenseStatus.Approved:
      return "bg-emerald-100 text-emerald-900 ring-emerald-200";
    case ExpenseStatus.Rejected:
      return "bg-rose-100 text-rose-900 ring-rose-200";
    default:
      return "bg-amber-100 text-amber-950 ring-amber-200";
  }
}

export default function EmployeeView() {
  const search = useSearchParams();
  const userId = useMemo(() => {
    const q = search.get("userId");
    if (q && UUID_RE.test(q)) return q;
    return defaultUserId();
  }, [search]);

  const validParam = !search.get("userId") || UUID_RE.test(search.get("userId") ?? "");

  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [banner, setBanner] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const { data, loading, error, refetch } = useGetExpensesQuery({
    variables: { userId, limit: 100 },
  });

  const [createExpense, { loading: creating }] = useCreateExpenseMutation();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBanner(null);
    const amt = amount.trim();
    const desc = description.trim();
    if (!amt || !desc) {
      setBanner({ kind: "err", text: "Amount and description are required." });
      return;
    }
    try {
      await createExpense({
        variables: {
          input: {
            userId,
            amount: amt,
            description: desc,
          },
        },
      });
      setAmount("");
      setDescription("");
      setBanner({ kind: "ok", text: "Expense submitted." });
      await refetch();
    } catch (err) {
      setBanner({
        kind: "err",
        text: err instanceof Error ? err.message : "Could not create expense.",
      });
    }
  };

  const expenses = data?.expenses ?? [];

  return (
    <div className="min-h-screen bg-[var(--color-paper)] px-4 py-10 text-[var(--color-ink)] sm:px-6">
      <div className="mx-auto max-w-3xl space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-accent)]">
              Employee
            </p>
            <h1 className="font-display mt-1 text-3xl">Your expenses</h1>
            <p className="mt-2 text-sm text-[var(--color-muted)]">
              Acting as user <span className="font-mono text-xs">{userId}</span>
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
            Invalid <code>userId</code> query param; using the default seed user instead.
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="rise-in rounded-2xl border border-black/10 bg-[var(--color-surface)] p-6 shadow-sm"
        >
          <h2 className="text-lg font-semibold">New expense</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="text-[var(--color-muted)]">Amount (e.g. 24.99)</span>
              <input
                type="text"
                inputMode="decimal"
                value={amount}
                onChange={(ev) => setAmount(ev.target.value)}
                disabled={creating}
                className="mt-1 w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-[var(--color-ink)] outline-none ring-[var(--color-accent)] transition focus:ring-2"
                placeholder="0.00"
              />
            </label>
            <label className="block text-sm sm:col-span-2">
              <span className="text-[var(--color-muted)]">Description</span>
              <textarea
                value={description}
                onChange={(ev) => setDescription(ev.target.value)}
                disabled={creating}
                rows={3}
                maxLength={500}
                className="mt-1 w-full resize-y rounded-lg border border-black/15 bg-white px-3 py-2 text-[var(--color-ink)] outline-none ring-[var(--color-accent)] transition focus:ring-2"
                placeholder="What was this for?"
              />
            </label>
          </div>
          <button
            type="submit"
            disabled={creating}
            className="mt-5 rounded-xl bg-[var(--color-accent)] px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-50"
          >
            {creating ? "Submitting…" : "Submit expense"}
          </button>
        </form>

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
            Loading expenses…
          </p>
        )}

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-900">
            {error.message}
          </div>
        )}

        {!loading && !error && (
          <div>
            <h2 className="mb-4 text-lg font-semibold">History</h2>
            {expenses.length === 0 ? (
              <p className="rounded-xl border border-dashed border-black/15 py-12 text-center text-[var(--color-muted)]">
                No expenses yet—submit one above.
              </p>
            ) : (
              <ul className="space-y-3">
                {expenses.map((ex, i) =>
                  ex ? (
                    <li
                      key={ex.id}
                      className="rise-in flex flex-col gap-3 rounded-2xl border border-black/10 bg-[var(--color-surface)] p-4 shadow-sm transition hover:border-black/20 sm:flex-row sm:items-center sm:justify-between"
                      style={{ animationDelay: `${i * 55}ms` }}
                    >
                      <div>
                        <p className="font-medium">{ex.description}</p>
                        <p className="mt-1 text-sm text-[var(--color-muted)]">
                          ${ex.amount} ·{" "}
                          {ex.createdAt
                            ? new Date(ex.createdAt).toLocaleString()
                            : "—"}
                        </p>
                        {ex.decisionNote && (
                          <p className="mt-2 text-sm text-[var(--color-muted)]">
                            Note: {ex.decisionNote}
                          </p>
                        )}
                      </div>
                      <span
                        className={`inline-flex w-fit shrink-0 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide ring-1 ring-inset ${statusStyles(ex.status)}`}
                      >
                        {ex.status}
                      </span>
                    </li>
                  ) : null,
                )}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
