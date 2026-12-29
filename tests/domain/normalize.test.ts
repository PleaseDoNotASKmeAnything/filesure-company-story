import { describe, expect, it } from "vitest";
import { normalizeRecords } from "../../src/domain/normalize";
import { validateDataset } from "../../src/domain/schemas";
import { account, dataset } from "../fixtures/records";

describe("normalizeRecords", () => {
  it("retains source values and normalizes accounts and INR fields", () => {
    const input = dataset([account(), { id: "L1", form: "Loan registered",
      filed: "2020-01-01", financial_year: null, lender: "Bank", amount_inr: 123 }]);
    const before = JSON.stringify(input);
    const result = normalizeRecords(validateDataset(input).records);
    expect(result.issues).toEqual([]);
    expect(result.normalized[0].accounts?.profit.normalizedInr).toBe(-200000);
    expect(result.normalized[1].amounts?.amount_inr).toEqual({
      originalValue: 123, originalUnit: "rupees", normalizedInr: 123,
    });
    expect(JSON.stringify(input)).toBe(before);
  });

  it("excludes invalid dates and unsupported money precision with issues", () => {
    const records = validateDataset(dataset([
      account({ filed: "01/02/2020" }), account({ id: "A2", unit: "rupees", profit: 0.5 }),
    ])).records;
    const result = normalizeRecords(records);
    expect(result.normalized).toHaveLength(0);
    expect(result.issues.map((i) => i.id)).toEqual(["date:0", "money:1"]);
  });
});
