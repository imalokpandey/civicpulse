import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const report = await prisma.report.findUnique({
    where: { id },
    include: {
      reportedBy: { select: { name: true } },
      duplicates: { select: { id: true, title: true, createdAt: true } },
      statusHistory: { orderBy: { createdAt: "desc" }, include: { updatedBy: { select: { name: true, role: true } } } },
      _count: { select: { supports: true } },
    },
  });

  if (!report) return NextResponse.json({ error: "Report not found" }, { status: 404 });
  return NextResponse.json({ report });
}
