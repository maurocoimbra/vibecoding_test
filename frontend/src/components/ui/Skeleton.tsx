export function SkeletonLine({ className = "" }: { className?: string }) {
  return (
    <div
      className={`skeleton-shimmer rounded-md bg-slate-200/80 ${className}`}
      aria-hidden
    />
  );
}

export function SkeletonCard({ className = "" }: { className?: string }) {
  return (
    <div
      className={`rounded-xl border border-slate-100 bg-white p-5 shadow-sm ${className}`}
    >
      <SkeletonLine className="mb-3 h-3 w-24" />
      <SkeletonLine className="h-8 w-32" />
    </div>
  );
}
