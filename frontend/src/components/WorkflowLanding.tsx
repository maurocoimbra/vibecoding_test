"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  useGetManagersQuery,
  useGetTeamsQuery,
  useGetUsersQuery,
} from "~/generated/graphql";

function teamNameById(
  teams: { id: string; name: string }[],
  teamId: string,
): string {
  return teams.find((t) => t.id === teamId)?.name ?? "Team";
}

export default function WorkflowLanding() {
  const { data: teamsData, loading: teamsLoading } = useGetTeamsQuery();
  const { data: usersData, loading: usersLoading, error: usersError } =
    useGetUsersQuery();
  const {
    data: managersData,
    loading: managersLoading,
    error: managersError,
  } = useGetManagersQuery();

  const teams = teamsData?.teams ?? [];
  const users = usersData?.users ?? [];
  const managers = managersData?.managers ?? [];

  const loading = teamsLoading || usersLoading || managersLoading;
  const error = usersError || managersError;

  const sortedUsers = useMemo(
    () => [...users].sort((a, b) => a.name.localeCompare(b.name)),
    [users],
  );
  const sortedManagers = useMemo(
    () => [...managers].sort((a, b) => a.name.localeCompare(b.name)),
    [managers],
  );

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-4 text-sm font-medium text-slate-700 shadow-sm">
          Loading workspace…
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-5xl space-y-8">
        <header className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-indigo-600">
            Expense workflow
          </p>
          <h1 className="mt-3 text-balance text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Submit and approve team expenses
          </h1>
          <p className="mt-3 max-w-2xl text-pretty text-slate-600">
            Choose a persona below. No login — access is via seeded users and
            managers from the API.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:gap-4">
            <Link
              href="/user"
              className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-6 py-3 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              User flow
            </Link>
            <Link
              href="/manager"
              className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-6 py-3 text-center text-sm font-semibold text-slate-800 shadow-sm transition hover:border-slate-400 hover:bg-slate-50"
            >
              Manager flow
            </Link>
          </div>
          <p className="mt-4 text-xs text-slate-500">
            If you open User or Manager without an ID, pick one from the lists
            below.
          </p>
        </header>

        {error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-800">
            {error.message}
          </div>
        ) : null}

        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Users</h2>
            <p className="mt-1 text-sm text-slate-500">
              Submit expenses and track status.
            </p>
            <ul className="mt-5 space-y-3">
              {sortedUsers.map((u) => (
                <li
                  key={u.id}
                  className="flex flex-col gap-2 rounded-xl border border-slate-100 bg-slate-50/80 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-medium text-slate-900">{u.name}</p>
                    <p className="text-xs text-slate-500">{u.email}</p>
                    <p className="mt-1 text-xs text-slate-400">
                      {teamNameById(teams, u.teamId)}
                    </p>
                  </div>
                  <Link
                    href={`/user?userId=${encodeURIComponent(u.id)}`}
                    className="shrink-0 rounded-lg bg-indigo-600 px-3 py-2 text-center text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    Open as user
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Managers</h2>
            <p className="mt-1 text-sm text-slate-500">
              Review expenses for their team.
            </p>
            <ul className="mt-5 space-y-3">
              {sortedManagers.map((m) => (
                <li
                  key={m.id}
                  className="flex flex-col gap-2 rounded-xl border border-slate-100 bg-slate-50/80 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-medium text-slate-900">{m.name}</p>
                    <p className="text-xs text-slate-500">{m.email}</p>
                    <p className="mt-1 text-xs text-slate-400">
                      {teamNameById(teams, m.teamId)}
                    </p>
                  </div>
                  <Link
                    href={`/manager?managerId=${encodeURIComponent(m.id)}`}
                    className="shrink-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-center text-xs font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    Open as manager
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
