import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";
import { ReportCard } from "@/components/report-card";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function CitizenDashboard() {
  const session = await getSession();
  if (!session) redirect("/login?next=/dashboard/citizen");

  const reports = await prisma.report.findMany({
    where: { reportedById: session.sub },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { supports: true, duplicates: true } } },
  });

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold text-ink">My reports</h1>
          <p className="mt-1 text-sm text-ink/60">Everything you&apos;ve submitted, and what happened to it.</p>
        </div>
        <Link href="/reports/new">
          <Button size="sm">New report</Button>
        </Link>
      </div>

      {reports.length === 0 ? (
        <div className="rounded-sm border border-dashed border-line py-16 text-center">
          <p className="font-display text-ink/60">You haven&apos;t reported anything yet.</p>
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
