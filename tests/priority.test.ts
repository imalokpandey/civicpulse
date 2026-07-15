import { describe, it, expect } from "vitest";
import { computePriorityScore } from "@/lib/priority";

describe("computePriorityScore", () => {
  const now = new Date("2026-01-15T00:00:00Z");

  it("ranks CRITICAL above HIGH even with far fewer supports", () => {
    const critical = computePriorityScore({ severity: "CRITICAL", supportCount: 1, createdAt: now, now });
    const high = computePriorityScore({ severity: "HIGH", supportCount: 40, createdAt: now, now });
    expect(critical).toBeGreaterThan(high);
  });

  it("gives diminishing returns to additional supports", () => {
    const base = { severity: "MEDIUM" as const, createdAt: now, now };
    const first10 = computePriorityScore({ ...base, supportCount: 10 }) - computePriorityScore({ ...base, supportCount: 0 });
    const next10 = computePriorityScore({ ...base, supportCount: 20 }) - computePriorityScore({ ...base, supportCount: 10 });
    expect(next10).toBeLessThan(first10);
  });

  it("applies gentle upward pressure as a report ages", () => {
    const fresh = computePriorityScore({ severity: "LOW", supportCount: 0, createdAt: now, now });
    const tenDaysOld = computePriorityScore({
      severity: "LOW",
      supportCount: 0,
      createdAt: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000),
      now,
    });
    expect(tenDaysOld).toBeGreaterThan(fresh);
  });

  it("caps age pressure so an old LOW severity report never outranks a fresh CRITICAL one", () => {
    const ancientLow = computePriorityScore({
      severity: "LOW",
      supportCount: 5,
      createdAt: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000),
      now,
    });
    const freshCritical = computePriorityScore({ severity: "CRITICAL", supportCount: 0, createdAt: now, now });
    expect(freshCritical).toBeGreaterThan(ancientLow);
  });
});
