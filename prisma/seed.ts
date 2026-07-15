import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("Password123!", 12);

  const citizen = await prisma.user.upsert({
    where: { email: "citizen@example.com" },
    update: {},
    create: {
      name: "Priya Sharma",
      email: "citizen@example.com",
      passwordHash,
      role: "CITIZEN",
      ward: "Ward 12 — Dadri",
    },
  });

  await prisma.user.upsert({
    where: { email: "authority@example.com" },
    update: {},
    create: {
      name: "Ward Officer Verma",
      email: "authority@example.com",
      passwordHash,
      role: "AUTHORITY",
      ward: "Ward 12 — Dadri",
    },
  });

  await prisma.report.upsert({
    where: { id: "seed-report-1" },
    update: {},
    create: {
      id: "seed-report-1",
      title: "Large pothole outside Ward 12 community hall",
      description:
        "A deep pothole has formed right at the entrance of the community hall. Two-wheelers have nearly skidded twice this week, and it fills with water when it rains, hiding the depth.",
      category: "ROAD_DAMAGE",
      aiCategory: "ROAD_DAMAGE",
      severity: "HIGH",
      aiSeverity: "HIGH",
      aiSummary: "A deep, water-filled pothole near the Ward 12 community hall entrance poses a fall risk to two-wheeler riders.",
      status: "OPEN",
      latitude: 28.5546,
      longitude: 77.5537,
      ward: "Ward 12 — Dadri",
      priorityScore: 62.4,
      reportedById: citizen.id,
    },
  });

  console.log("Seed complete. Demo logins:");
  console.log("  citizen@example.com / Password123!");
  console.log("  authority@example.com / Password123!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
