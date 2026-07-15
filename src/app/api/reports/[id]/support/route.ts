import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireSession, AuthError } from "@/lib/session";
import { computePriorityScore } from "@/lib/priority";

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  let session;
  try {
    session = await requireSession();
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }

  const report = await prisma.report.findUnique({ where: { id } });
  if (!report) return NextResponse.json({ error: "Report not found" }, { status: 404 });

  const already = await prisma.reportSupport.findUnique({
    where: { reportId_userId: { reportId: id, userId: session.sub } },
  });
  if (already) {
    return NextResponse.json({ error: "You already supported this report" }, { status: 409 });
  }

  await prisma.reportSupport.create({ data: { reportId: id, userId: session.sub } });
  const supportCount = await prisma.reportSupport.count({ where: { reportId: id } });

  const priorityScore = computePriorityScore({
    severity: report.severity,
    supportCount,
    createdAt: report.createdAt,
  });
  const updated = await prisma.report.update({ where: { id }, data: { priorityScore } });

  return NextResponse.json({ report: updated, supportCount });
}
