import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { processDataset } from "../../src/domain/process-dataset";

describe("processDataset with supplied filings", () => {
  it("produces audited values, selections and evidence without modifying input", () => {
    const raw = readFileSync("input/filings.json", "utf8");
    const input: unknown = JSON.parse(raw);
    const before = JSON.stringify(input);
    const result = processDataset(input);
    expect(JSON.stringify(input)).toBe(before);
    expect(readFileSync("input/filings.json", "utf8")).toBe(raw);
    expect(result.validRoot).toBe(true);
    expect(result.sources).toHaveLength(19);
    expect(result.unique).toHaveLength(18);
    expect(result.primaryAccounts.map((r) => [
      r.filing.id, r.accounts?.revenue.normalizedInr, r.accounts?.profit.normalizedInr,
    ])).toEqual([
      ["S1014", 1840000, -310000], ["S1042", 9640000, 410000],
      ["S1081", 21470000, 1820000], ["S1129", 19830000, -2260000],
      ["S1171", 41290000, 2980000], ["S1204", 63800000, 5400000],
      ["S1239", 891000, 77000], ["S1266", 112460000, 10230000],
    ]);
    expect(result.revisionHistory[0]).toMatchObject({
      selected: { filingId: "S1171" }, superseded: [{ filingId: "S1166" }],
    });
    expect(result.issues.map((i) => i.id)).toEqual(expect.arrayContaining([
      "duplicate:S1081", "revision:2021-22", "missing-accounts:2020-21",
      "revenue-movement:2023-24", "revenue-movement:2024-25", "loan-chronology:14:8",
    ]));
    for (const issue of result.issues) {
      expect(issue.description.length).toBeGreaterThan(0);
      expect(issue.recommendedTreatment.length).toBeGreaterThan(0);
      expect(typeof issue.affectsFinancialCalculations).toBe("boolean");
      expect(issue.sourceIndices.every((index) => result.sources[index] !== undefined)).toBe(true);
    }
  });

  it("returns a structured error for an invalid dataset", () => {
    const result = processDataset(null);
    expect(result.validRoot).toBe(false);
    expect(result.primaryAccounts).toEqual([]);
    expect(result.issues[0].severity).toBe("error");
  });

  it("reports a non-ISO duplicate even when the ISO occurrence comes first", () => {
    const result = processDataset({ company: "Test", filings: [
      { id: "A1", form: "Accounts", filed: "2019-10-29", financial_year: "2018-19",
        unit: "lakhs", revenue: 10, profit: 1 },
      { id: "A1", form: "Accounts", filed: "29/10/2019", financial_year: "2018-19",
        unit: "lakhs", revenue: 10, profit: 1 },
    ] });
    expect(result.issues.map((i) => i.id)).toContain("date-format:1");
  });
});
