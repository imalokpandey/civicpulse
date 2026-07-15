import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";
import { TriageRow } from "./triage-row";

export const dynamic = "force-dynamic";

export default async function AuthorityDashboard() {
  const session = await getSession();
  if (!session || (session.role !== "AUTHORITY" && session.role !== "ADMIN")) {
    redirect("/login?next=/dashboard/authority");
  }

  const reports = await prisma.report.findMany({
    where: { status: { notIn: ["DUPLICATE", "REJECTED", "RESOLVED"] } },
    orderBy: { priorityScore: "desc" },
    include: {
      reportedBy: { select: { name: true } },
      _count: { select: { supports: true, duplicates: true } },
    },
    take: 100,
  });

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="font-display text-3xl font-semibold text-ink">Triage console</h1>
      <p className="mt-1 text-sm text-ink/60">
        Queue sorted by priority score (severity + community support + age). Merged duplicates are
        hidden — act on the cluster once.
      </p>

      <div className="mt-8 space-y-3">
        {reports.length === 0 && (
          <div className="rounded-sm border border-dashed border-line py-16 text-center">
            <p className="font-display text-ink/60">Queue is clear.</p>
          </div>
        )}
        {reports.map((r) => (
          <TriageRow key={r.id} report={r} />
        ))}
      </div>
    </div>
  );
}
