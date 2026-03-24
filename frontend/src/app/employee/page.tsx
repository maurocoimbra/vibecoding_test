import { Suspense } from "react";

import EmployeeView from "./EmployeeView";

export default function EmployeePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--color-paper)] text-[var(--color-muted)]">
          Loading…
        </div>
      }
    >
      <EmployeeView />
    </Suspense>
  );
}
