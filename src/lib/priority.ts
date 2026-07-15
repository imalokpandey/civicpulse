import type { Severity } from "@prisma/client";

const SEVERITY_WEIGHT: Record<Severity, number> = {
  LOW: 1,
  MEDIUM: 2,
  HIGH: 3,
  CRITICAL: 5,
};

export interface PriorityInput {
  severity: Severity;
  supportCount: number;
  createdAt: Date;
  now?: Date;
}

/**
 * Computes the triage priority score authorities sort their queue by.
 *
 * Weighting rationale:
 * - Severity dominates (weight up to 5) because a single CRITICAL hazard
 *   (e.g. exposed live wiring) must outrank a hundred low-severity complaints.
 * - Community support adds a diminishing-returns boost (log scale) so a report
 *   with 50 upvotes doesn't drown out one with 5 that is objectively more severe.
 * - Age adds gentle upward pressure (SLA aging) so nothing sits forgotten
 *   indefinitely — capped so it never overtakes severity on its own.
 */
export function computePriorityScore({ severity, supportCount, createdAt, now = new Date() }: PriorityInput): number {
  const severityScore = SEVERITY_WEIGHT[severity] * 20; // 20–100
  const supportScore = Math.log2(supportCount + 1) * 6; // diminishing returns
  const ageDays = Math.max(0, (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24));
  const ageScore = Math.min(ageDays * 0.8, 15); // capped aging pressure

  return Math.round((severityScore + supportScore + ageScore) * 100) / 100;
}
