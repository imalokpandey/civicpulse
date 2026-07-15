import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession, requireSession, AuthError } from "@/lib/session";
import { createReportSchema } from "@/lib/validations";
import { sanitizeText } from "@/lib/sanitize";
import { classifyReport, embedReportText, summarizeCluster } from "@/lib/ai";
import { computePriorityScore } from "@/lib/priority";
import { cosineSimilarity, haversineMeters, DUPLICATE_SIMILARITY_THRESHOLD, DUPLICATE_SEARCH_RADIUS_METERS } from "@/lib/similarity";
import type { Category, Status } from "@prisma/client";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status") as Status | null;
  const category = searchParams.get("category") as Category | null;
  const ward = searchParams.get("ward");
  const mine = searchParams.get("mine") === "true";

  const session = await getSession();

  const reports = await prisma.report.findMany({
    where: {
      ...(status ? { status } : { status: { not: "DUPLICATE" } }),
      ...(category ? { category } : {}),
      ...(ward ? { ward } : {}),
      ...(mine && session ? { reportedById: session.sub } : {}),
    },
    orderBy: { priorityScore: "desc" },
    include: {
      _count: { select: { supports: true, duplicates: true } },
      reportedBy: { select: { name: true } },
    },
    take: 100,
  });

  return NextResponse.json({ reports });
}

export async function POST(req: NextRequest) {
  let session;
  try {
    session = await requireSession();
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }

  const body = await req.json().catch(() => null);
  const parsed = createReportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const input = parsed.data;
  const title = sanitizeText(input.title);
  const description = sanitizeText(input.description);

  // 1. AI classification: infer category/severity/summary independent of the citizen's own tag.
  const classification = await classifyReport({ title, description, citizenCategory: input.category });

  // 2. Duplicate detection: embed the new report and compare against open reports of the
  //    same category within a small geographic radius, so we never diff against the whole table.
  const embedding = await embedReportText(`${title}. ${description}`);
  let parentReportId: string | null = null;
  let resultingStatus: Status = "OPEN";

  if (embedding.length > 0) {
    const nearbyCandidates = await prisma.report.findMany({
      where: {
        category: input.category,
        status: { in: ["OPEN", "ACKNOWLEDGED", "IN_PROGRESS"] },
      },
      select: { id: true, title: true, description: true, latitude: true, longitude: true, vectorEmbedding: true },
      take: 200,
    });

    for (const candidate of nearbyCandidates) {
      const distance = haversineMeters(input.latitude, input.longitude, candidate.latitude, candidate.longitude);
      if (distance > DUPLICATE_SEARCH_RADIUS_METERS) continue;
      const candidateVector = candidate.vectorEmbedding as number[] | null;
      if (!candidateVector || candidateVector.length === 0) continue;

      const similarity = cosineSimilarity(embedding, candidateVector);
      if (similarity >= DUPLICATE_SIMILARITY_THRESHOLD) {
        parentReportId = candidate.id;
        resultingStatus = "DUPLICATE";
        break;
      }
    }
  }

  const priorityScore = computePriorityScore({
    severity: classification.severity,
    supportCount: 0,
    createdAt: new Date(),
  });

  const report = await prisma.report.create({
    data: {
      title,
      description,
      category: input.category,
      aiCategory: classification.category,
      severity: classification.severity,
      aiSeverity: classification.severity,
      aiSummary: classification.summary,
      status: resultingStatus,
      latitude: input.latitude,
      longitude: input.longitude,
      ward: input.ward,
      imageUrl: input.imageUrl || null,
      vectorEmbedding: embedding.length > 0 ? embedding : undefined,
      priorityScore,
      parentReportId,
      reportedById: session.sub,
    },
  });

  // 3. If this merged into an existing cluster, refresh the authority-facing briefing
  //    for the whole cluster so it reflects the new report too.
  if (parentReportId) {
    const cluster = await prisma.report.findMany({
      where: { OR: [{ id: parentReportId }, { parentReportId }] },
      select: { title: true, description: true },
    });
    const briefing = await summarizeCluster(cluster);
    await prisma.report.update({ where: { id: parentReportId }, data: { aiSummary: briefing } });
  }

  return NextResponse.json({ report, mergedIntoExisting: Boolean(parentReportId) }, { status: 201 });
}
