import { Suspense } from "react";

import ManagerView from "./ManagerView";

export default function ManagerPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--color-paper)] text-[var(--color-muted)]">
          Loading…
        </div>
      }
    >
      <ManagerView />
    </Suspense>
  );
}
