import Link from "next/link";
import { Card } from "@/components/ui/form";
import { StatusBadge, SeverityBadge } from "@/components/status-badge";

export interface ReportCardData {
  id: string;
  title: string;
  aiSummary: string | null;
  description: string;
  category: string;
  severity: string;
  status: string;
  ward: string | null;
  priorityScore: number;
  createdAt: string | Date;
  _count?: { supports: number; duplicates: number };
}

export function ReportCard({ report }: { report: ReportCardData }) {
  return (
    <Link href={`/reports/${report.id}`}>
      <Card className="p-5 transition-shadow hover:shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wide text-ink/40">
              {report.category.replace(/_/g, " ")} {report.ward ? `· ${report.ward}` : ""}
            </p>
            <h3 className="mt-1 font-display text-lg font-semibold text-ink">{report.title}</h3>
          </div>
          <span className="whitespace-nowrap font-mono text-xs text-ink/40">
            score {report.priorityScore.toFixed(1)}
          </span>
        </div>
        <p className="mt-2 line-clamp-2 text-sm text-ink/65">{report.aiSummary || report.description}</p>
        <div className="mt-4 flex items-center gap-2">
          <StatusBadge status={report.status} />
          <SeverityBadge severity={report.severity} />
          {report._count ? (
            <span className="ml-auto font-mono text-xs text-ink/40">
              {report._count.supports} support{report._count.supports === 1 ? "" : "s"}
              {report._count.duplicates > 0 ? ` · ${report._count.duplicates} merged` : ""}
            </span>
          ) : null}
        </div>
      </Card>
    </Link>
  );
}
