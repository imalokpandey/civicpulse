import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireRole, AuthError } from "@/lib/session";
import { updateStatusSchema } from "@/lib/validations";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  let session;
  try {
    // Server-side RBAC check — the middleware also gates the authority dashboard UI,
    // but this route can be called directly, so it re-verifies role here.
    session = await requireRole("AUTHORITY");
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }

  const body = await req.json().catch(() => null);
  const parsed = updateStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const existing = await prisma.report.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Report not found" }, { status: 404 });

  const [report] = await prisma.$transaction([
    prisma.report.update({ where: { id }, data: { status: parsed.data.status } }),
    prisma.statusHistory.create({
      data: {
        reportId: id,
        fromStatus: existing.status,
        toStatus: parsed.data.status,
        note: parsed.data.note,
        updatedById: session.sub,
      },
    }),
  ]);

  return NextResponse.json({ report });
}
