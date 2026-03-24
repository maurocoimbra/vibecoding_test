"use client";

import { useState } from "react";
import ExpensesDashboard from "~/components/dashboard/ExpensesDashboard";
import MessagesDashboard from "~/components/dashboard/MessagesDashboard";

export default function HelloWorldDashboard() {
  const [activeTab, setActiveTab] = useState<"messages" | "expenses">(
    "messages",
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600">
            AI Assisted Coding Interview
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Brex Interview Playground
          </h1>
          <p className="mt-2 text-slate-600">Let&apos;s start hacking!</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab("messages")}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                activeTab === "messages"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              Messages
            </button>
            <button
              onClick={() => setActiveTab("expenses")}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                activeTab === "expenses"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              Expenses
            </button>
          </div>
        </div>

        {activeTab === "messages" && <MessagesDashboard />}

        {activeTab === "expenses" && <ExpensesDashboard />}
      </div>
    </div>
  );
}
