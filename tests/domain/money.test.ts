import { describe, expect, it } from "vitest";
import { normalizeMoney } from "../../src/domain/money";
import type { FinancialUnit } from "../../src/domain/types";

describe("normalizeMoney", () => {
  it.each([
    [1840000, "rupees", 1840000], [8.91, "lakhs", 891000],
    [-22.6, "lakhs", -2260000], [6.38, "crores", 63800000],
    [0.54, "crores", 5400000], [0, "lakhs", 0], [1e-7, "crores", 1],
  ] as const)("converts %s %s", (value, unit, inr) => {
    expect(normalizeMoney(value, unit)).toEqual({
      ok: true, value: { originalValue: value, originalUnit: unit, normalizedInr: inr },
    });
  });

  it("rejects non-finite, unsupported, fractional-rupee and unsafe values", () => {
    expect(normalizeMoney(NaN, "rupees").ok).toBe(false);
    expect(normalizeMoney(Infinity, "rupees").ok).toBe(false);
    expect(normalizeMoney(1, "millions" as FinancialUnit).ok).toBe(false);
    expect(normalizeMoney(0.000001, "lakhs").ok).toBe(false);
    expect(normalizeMoney(Number.MAX_SAFE_INTEGER + 1, "rupees").ok).toBe(false);
    expect(normalizeMoney(Number.MAX_SAFE_INTEGER, "rupees").ok).toBe(true);
  });
});
