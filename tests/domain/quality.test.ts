import { describe, expect, it } from "vitest";
import { reportDataQuality } from "../../src/domain/quality/report";
import { account, normalized } from "../fixtures/records";

describe("reportDataQuality", () => {
  it("reports missing years and skips comparisons over gaps", () => {
    const records = normalized([
      account(), account({ id: "A2", financial_year: "2022-23", revenue: 1000 }),
    ]);
    const issues = reportDataQuality(records, records);
    expect(issues.map((i) => i.id)).toEqual(["missing-accounts:2021-22"]);
    expect(issues[0].affectedFilingIds).toEqual(["A1", "A2"]);
  });

  it("flags large changes without changing values and skips zero baselines", () => {
    const records = normalized([
      account({ revenue: 10 }),
      account({ id: "A2", financial_year: "2021-22", revenue: 0.1 }),
      account({ id: "A3", financial_year: "2022-23", revenue: 0 }),
      account({ id: "A4", financial_year: "2023-24", revenue: 500 }),
    ]);
    const issues = reportDataQuality(records, records);
    expect(issues.map((i) => i.id)).toEqual([
      "revenue-movement:2021-22", "revenue-movement:2022-23",
    ]);
    expect(records[1].accounts?.revenue.normalizedInr).toBe(10000);
    expect(issues[0].affectsFinancialCalculations).toBe(false);
  });

  it("flags non-ISO dates and possible loan chronology without claiming a match", () => {
    const records = normalized([
      { id: "L1", form: "Loan repaid", filed: "30/06/2019",
        financial_year: null, lender: "Bank", amount_inr: 100 },
      { id: "L2", form: "Loan registered", filed: "2020-01-20",
        financial_year: null, lender: "Bank", amount_inr: 100 },
      { id: "L3", form: "Loan registered", filed: "2020-01-20",
        financial_year: null, lender: "Other", amount_inr: 100 },
    ]);
    const issues = reportDataQuality(records, []);
    expect(issues.map((i) => i.id)).toEqual(["date-format:0", "loan-chronology:0:1"]);
    expect(issues[1].description).toContain("unconfirmed");
  });
});
