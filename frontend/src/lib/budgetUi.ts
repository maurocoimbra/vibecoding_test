/** Tailwind classes for budget spend bar fill (green → amber → red). */
export function budgetProgressFillClass(pct: number): string {
  if (pct >= 90) {
    return "bg-gradient-to-r from-orange-600 to-brand-red shadow-[0_0_12px_-2px_rgba(212,67,51,0.45)]";
  }
  if (pct >= 70) {
    return "bg-gradient-to-r from-amber-500 to-brand-amber shadow-[0_0_10px_-2px_rgba(229,161,0,0.35)]";
  }
  return "bg-gradient-to-r from-teal-600 to-brand-green shadow-[0_0_10px_-2px_rgba(13,166,120,0.35)]";
}
