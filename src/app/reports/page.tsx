import { prisma } from "@/lib/db";
import { ReportCard } from "@/components/report-card";

export const dynamic = "force-dynamic";

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; status?: string }>;
}) {
  const params = await searchParams;
  const reports = await prisma.report.findMany({
    where: {
      status: params.status ? (params.status as never) : { not: "DUPLICATE" },
      ...(params.category ? { category: params.category as never } : {}),
    },
    orderBy: { priorityScore: "desc" },
    include: { _count: { select: { supports: true, duplicates: true } } },
    take: 50,
  });

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <div className="mb-8 flex items-end justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold text-ink">Open reports</h1>
          <p className="mt-1 text-sm text-ink/60">Sorted by AI-computed triage priority, highest first.</p>
        </div>
      </div>

      {reports.length === 0 ? (
        <div className="rounded-sm border border-dashed border-line py-16 text-center">
          <p className="font-display text-ink/60">No reports yet — be the first to flag something.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((r) => (
            <ReportCard key={r.id} report={r} />
          ))}
        </div>
      )}
    </div>
  );
}
