import { describe, it, expect } from "vitest";
import { cosineSimilarity, haversineMeters } from "@/lib/similarity";

describe("cosineSimilarity", () => {
  it("returns 1 for identical vectors", () => {
    expect(cosineSimilarity([1, 2, 3], [1, 2, 3])).toBeCloseTo(1);
  });

  it("returns 0 for orthogonal vectors", () => {
    expect(cosineSimilarity([1, 0], [0, 1])).toBeCloseTo(0);
  });

  it("returns 0 for mismatched or empty vectors instead of throwing", () => {
    expect(cosineSimilarity([1, 2], [1, 2, 3])).toBe(0);
    expect(cosineSimilarity([], [])).toBe(0);
  });
});

describe("haversineMeters", () => {
  it("returns ~0 for the same coordinate", () => {
    expect(haversineMeters(28.6139, 77.209, 28.6139, 77.209)).toBeCloseTo(0, 1);
  });

  it("returns a plausible distance for two nearby points", () => {
    // Roughly 111m apart (0.001 degree latitude difference)
    const distance = haversineMeters(28.6139, 77.209, 28.6149, 77.209);
    expect(distance).toBeGreaterThan(90);
    expect(distance).toBeLessThan(130);
  });
});
