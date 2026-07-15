import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { StatusBadge, SeverityBadge } from "@/components/status-badge";
import { SupportButton } from "./support-button";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function ReportDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [report, session] = await Promise.all([
    prisma.report.findUnique({
      where: { id },
      include: {
        reportedBy: { select: { name: true } },
        duplicates: { select: { id: true, title: true, createdAt: true } },
        statusHistory: {
          orderBy: { createdAt: "desc" },
          include: { updatedBy: { select: { name: true, role: true } } },
        },
        _count: { select: { supports: true } },
      },
    }),
    getSession(),
  ]);

  if (!report) notFound();

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <p className="font-mono text-xs uppercase tracking-wide text-ink/40">
        {report.category.replace(/_/g, " ")} {report.ward ? `· ${report.ward}` : ""} · reported by{" "}
        {report.reportedBy.name}
      </p>
      <h1 className="mt-2 font-display text-3xl font-semibold text-ink">{report.title}</h1>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <StatusBadge status={report.status} />
        <SeverityBadge severity={report.severity} />
        <span className="font-mono text-xs text-ink/40">priority score {report.priorityScore.toFixed(1)}</span>
      </div>

      {report.aiSummary && (
        <div className="mt-6 rounded-sm border border-teal-100 bg-teal-50 p-4">
          <p className="font-mono text-[11px] uppercase tracking-wide text-teal-700">AI briefing</p>
          <p className="mt-1 text-sm text-ink/80">{report.aiSummary}</p>
        </div>
      )}

      <div className="mt-6">
        <p className="font-display text-sm font-semibold text-ink">Description</p>
        <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-ink/70">{report.description}</p>
      </div>

      <div className="mt-6 flex items-center gap-4">
        <SupportButton reportId={report.id} initialCount={report._count.supports} isAuthenticated={Boolean(session)} />
        <span className="font-mono text-xs text-ink/40">
          {report.latitude.toFixed(5)}, {report.longitude.toFixed(5)}
        </span>
      </div>

      {report.duplicates.length > 0 && (
        <div className="mt-8">
          <p className="font-display text-sm font-semibold text-ink">
            Merged reports ({report.duplicates.length})
          </p>
          <p className="mt-1 text-xs text-ink/50">
            AI matched these as describing the same issue — they&apos;re tracked here instead of splintering
            attention.
          </p>
          <ul className="mt-3 space-y-2">
            {report.duplicates.map((d) => (
              <li key={d.id} className="rounded-sm border border-line px-3 py-2 text-sm text-ink/70">
                {d.title}
              </li>
            ))}
          </ul>
        </div>
      )}

      {report.statusHistory.length > 0 && (
        <div className="mt-8">
          <p className="font-display text-sm font-semibold text-ink">Status history</p>
          <ul className="mt-3 space-y-2 border-l-2 border-line pl-4">
            {report.statusHistory.map((h) => (
              <li key={h.id} className="text-sm text-ink/70">
                <span className="font-mono text-xs text-ink/40">
                  {new Date(h.createdAt).toLocaleDateString()}
                </span>{" "}
                — {h.fromStatus} → <strong>{h.toStatus}</strong> by {h.updatedBy.name}
                {h.note ? <span className="block text-xs text-ink/50">{h.note}</span> : null}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
