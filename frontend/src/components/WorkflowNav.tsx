import Link from "next/link";

export default function WorkflowNav() {
  return (
    <nav className="mb-8 flex flex-wrap items-center gap-4 border-b border-slate-200/80 pb-4 text-sm">
      <Link
        href="/"
        className="font-medium text-slate-600 transition-colors hover:text-indigo-600"
      >
        Home
      </Link>
      <Link
        href="/user"
        className="font-medium text-slate-600 transition-colors hover:text-indigo-600"
      >
        User flow
      </Link>
      <Link
        href="/manager"
        className="font-medium text-slate-600 transition-colors hover:text-indigo-600"
      >
        Manager flow
      </Link>
    </nav>
  );
}
