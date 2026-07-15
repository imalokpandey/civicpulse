"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/form";
import { StatusBadge, SeverityBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";

const NEXT_STATUSES = ["OPEN", "ACKNOWLEDGED", "IN_PROGRESS", "RESOLVED", "REJECTED"] as const;

interface Report {
  id: string;
  title: string;
  aiSummary: string | null;
  category: string;
  severity: string;
  status: string;
  ward: string | null;
  priorityScore: number;
  reportedBy: { name: string };
  _count: { supports: number; duplicates: number };
}

export function TriageRow({ report }: { report: Report }) {
  const router = useRouter();
  const [status, setStatus] = useState(report.status);
  const [saving, setSaving] = useState(false);

  async function updateStatus(next: string) {
    setSaving(true);
    const res = await fetch(`/api/reports/${report.id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    setSaving(false);
    if (res.ok) {
      setStatus(next);
      router.refresh();
    }
  }

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wide text-ink/40">
            {report.category.replace(/_/g, " ")} {report.ward ? `· ${report.ward}` : ""} · by{" "}
            {report.reportedBy.name}
          </p>
          <Link href={`/reports/${report.id}`} className="mt-1 block font-display text-lg font-semibold text-ink hover:underline">
            {report.title}
          </Link>
          {report.aiSummary && <p className="mt-1 text-sm text-ink/60">{report.aiSummary}</p>}
        </div>
        <span className="whitespace-nowrap font-mono text-xs text-ink/40">
          score {report.priorityScore.toFixed(1)}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <StatusBadge status={status} />
        <SeverityBadge severity={report.severity} />
        <span className="font-mono text-xs text-ink/40">
          {report._count.supports} supports
          {report._count.duplicates > 0 ? ` · ${report._count.duplicates} merged` : ""}
        </span>

        <div className="ml-auto flex gap-1.5">
          {NEXT_STATUSES.filter((s) => s !== status).map((s) => (
            <Button key={s} size="sm" variant="secondary" disabled={saving} onClick={() => updateStatus(s)}>
              {s.replace("_", " ")}
            </Button>
          ))}
        </div>
      </div>
    </Card>
  );
}
