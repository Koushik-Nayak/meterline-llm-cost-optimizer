
import Link from "next/link";
import { FileSearch } from "lucide-react";

export default function ReportNotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <FileSearch
          size={48}
          className="mx-auto text-slate-400"
          aria-hidden="true"
        />

        <h1 className="mt-5 text-2xl font-bold text-slate-900">
          Report not found
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-600">
          This report does not exist or the link is invalid.
          You can create a new optimization report using
          TokenPilot.
        </p>

        <Link
          href="/#optimizer"
          className="mt-6 inline-flex rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Create a new report
        </Link>
      </div>
    </main>
  );
}
