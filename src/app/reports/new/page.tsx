import { NewReportForm } from "./new-report-form";

export default function NewReportPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <h1 className="font-display text-3xl font-semibold text-ink">Report an issue</h1>
      <p className="mt-2 text-sm text-ink/60">
        Describe what you&apos;re seeing in plain language — AI handles classifying severity and
        checking whether it&apos;s already been reported nearby.
      </p>
      <NewReportForm />
    </div>
  );
}
