import Link from "next/link";

import { defaultManagerId, defaultUserId } from "~/lib/seed-ids";

export default function HomePage() {
  const employeeHref = `/employee?userId=${defaultUserId()}`;
  const managerHref = `/manager?managerId=${defaultManagerId()}`;

  return (
    <div className="min-h-screen bg-[var(--color-paper)] text-[var(--color-ink)]">
      <div className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-6 py-16 md:px-10">
        <p className="font-display text-4xl leading-tight md:text-5xl">
          Submit expenses in seconds.
          <span className="text-[var(--color-accent)]"> Managers decide with context.</span>
        </p>
        <p className="mt-6 max-w-xl text-lg text-[var(--color-muted)]">
          A tiny approval flow for teams: employees file line items; managers approve or reject
          with a required note—no logins in this demo, just stable URL defaults.
        </p>
        <div className="mt-12 flex flex-col gap-4 sm:flex-row sm:items-center">
          <Link
            href={employeeHref}
            className="inline-flex items-center justify-center rounded-xl bg-[var(--color-accent)] px-8 py-3.5 text-center text-sm font-semibold text-white shadow-md transition hover:brightness-110 hover:shadow-lg active:scale-[0.98]"
          >
            Employee dashboard
          </Link>
          <Link
            href={managerHref}
            className="inline-flex items-center justify-center rounded-xl border-2 border-[var(--color-ink)] bg-[var(--color-surface)] px-8 py-3.5 text-center text-sm font-semibold text-[var(--color-ink)] transition hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] active:scale-[0.98]"
          >
            Manager dashboard
          </Link>
        </div>
        <p className="mt-10 text-xs text-[var(--color-muted)]">
          Demo IDs are baked into the links; override with{" "}
          <code className="rounded bg-black/5 px-1 py-0.5">?userId=</code> or{" "}
          <code className="rounded bg-black/5 px-1 py-0.5">?managerId=</code> query params.
        </p>
      </div>
    </div>
  );
}
