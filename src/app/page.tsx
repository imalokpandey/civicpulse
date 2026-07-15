import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div>
      <section className="blueprint-bg border-b border-line">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <p className="mb-4 font-mono text-xs uppercase tracking-widest text-teal-600">
            Municipal issue intelligence — v2.0
          </p>
          <h1 className="max-w-3xl font-display text-5xl font-semibold leading-[1.05] tracking-tight text-ink">
            One pothole report shouldn&apos;t need forty duplicates to get fixed.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-ink/70">
            Citizens report what&apos;s broken. AI reads every submission, merges the ones describing
            the same issue, scores real severity, and hands ward officers a queue sorted by what
            actually needs attention first — not by who complained loudest.
          </p>
          <div className="mt-8 flex gap-3">
            <Link href="/reports/new">
              <Button size="lg">Report an issue</Button>
            </Link>
            <Link href="/reports">
              <Button size="lg" variant="secondary">
                Browse open reports
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="grid gap-10 sm:grid-cols-3">
          <Pipeline
            step="01"
            title="Classify"
            body="Every report is read by an AI triage model that assigns category and severity independent of what the citizen selected — catching under- and over-reported hazards."
          />
          <Pipeline
            step="02"
            title="Deduplicate"
            body="New reports are embedded and compared against nearby open reports in the same category. Matches merge into one cluster instead of fragmenting attention."
          />
          <Pipeline
            step="03"
            title="Prioritize"
            body="A transparent scoring function combines AI severity, community support, and report age into one queue authorities can trust and citizens can audit."
          />
        </div>
      </section>
    </div>
  );
}

function Pipeline({ step, title, body }: { step: string; title: string; body: string }) {
  return (
    <div className="border-l-2 border-teal-600 pl-5">
      <span className="font-mono text-xs text-teal-600">{step}</span>
      <h3 className="mt-1 font-display text-xl font-semibold text-ink">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-ink/65">{body}</p>
    </div>
  );
}
