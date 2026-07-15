import { z } from "zod";

// Passwords: minimum bar for a public assignment demo. Tighten for production
// (breach-list check, entropy estimate) — see README security notes.
export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name is too short").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(8, "Use at least 8 characters"),
  role: z.enum(["CITIZEN", "AUTHORITY"]).default("CITIZEN"),
  ward: z.string().trim().max(80).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1, "Password is required"),
});

export const reportCategoryEnum = z.enum([
  "ROAD_DAMAGE",
  "STREETLIGHT",
  "GARBAGE",
  "WATER_LEAKAGE",
  "WATERLOGGING",
  "PUBLIC_PROPERTY_DAMAGE",
  "ELECTRICAL_HAZARD",
  "OTHER",
]);

export const createReportSchema = z.object({
  title: z.string().trim().min(5).max(120),
  // Sanitized server-side with a strip-tags pass before persisting; see lib/sanitize.ts
  description: z.string().trim().min(20, "Add more detail so AI triage is accurate").max(2000),
  category: reportCategoryEnum,
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  ward: z.string().trim().max(80).optional(),
  imageUrl: z.string().url().optional().or(z.literal("")),
});

export const updateStatusSchema = z.object({
  status: z.enum(["OPEN", "ACKNOWLEDGED", "IN_PROGRESS", "RESOLVED", "DUPLICATE", "REJECTED"]),
  note: z.string().trim().max(500).optional(),
});

export type CreateReportInput = z.infer<typeof createReportSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
