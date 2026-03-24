import { Suspense } from "react";
import ManagerExpenseFlow from "~/components/ManagerExpenseFlow";

function ManagerFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <div className="rounded-xl border border-slate-200 bg-white px-6 py-4 text-sm font-medium text-slate-700 shadow-sm">
        Loading…
      </div>
    </div>
  );
}

export default function ManagerPage() {
  return (
    <Suspense fallback={<ManagerFallback />}>
      <ManagerExpenseFlow />
    </Suspense>
  );
}
