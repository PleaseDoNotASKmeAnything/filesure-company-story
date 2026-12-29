import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { analyzeFinancials } from "../../src/domain/financials";
import { processDataset } from "../../src/domain/process-dataset";
import { selectRevisedFilings } from "../../src/domain/revisions";
import { account, normalized } from "../fixtures/records";

describe("financial analysis", () => {
  it("matches the audited annual series, margins and movements", () => {
    const input: unknown = JSON.parse(readFileSync("input/filings.json", "utf8"));
    const result = processDataset(input).financialAnalysis;
    const expected = [
      ["2016-17", "S1014", 1840000, -310000, -16.85, null, null],
      ["2017-18", "S1042", 9640000, 410000, 4.25, 423.9, 720000],
      ["2018-19", "S1081", 21470000, 1820000, 8.48, 122.7, 1410000],
      ["2019-20", "S1129", 19830000, -2260000, -11.40, -7.6, -4080000],
      ["2020-21", null, null, null, null, null, null],
      ["2021-22", "S1171", 41290000, 2980000, 7.22, null, null],
      ["2022-23", "S1204", 63800000, 5400000, 8.46, 54.5, 2420000],
      ["2023-24", "S1239", 891000, 77000, 8.64, -98.6, -5323000],
      ["2024-25", "S1266", 112460000, 10230000, 9.10, 12521.8, 10153000],
    ] as const;
    expect(result.annual).toHaveLength(expected.length);
    expected.forEach(([year, id, revenue, profit, margin, growth, movement], i) => {
      const point = result.annual[i];
      expect(point.financialYear).toBe(year);
      expect(point.sources[0]?.filingId ?? null).toBe(id);
      expect(point.revenueInr).toBe(revenue);
      expect(point.profitInr).toBe(profit);
      if (margin === null) expect(point.profitMarginPct).toBeNull();
      else expect(point.profitMarginPct).toBeCloseTo(margin, 2);
      if (growth === null) expect(point.comparison?.revenueGrowthPct ?? null).toBeNull();
      else expect(point.comparison?.revenueGrowthPct).toBeCloseTo(growth, 1);
      expect(point.comparison?.profitMovementInr ?? null).toBe(movement);
    });
    expect(result.highestRevenue).toMatchObject([{ financialYear: "2024-25", valueInr: 112460000, source: { filingId: "S1266" } }]);
    expect(result.lowestRevenue).toMatchObject([{ financialYear: "2023-24", valueInr: 891000, source: { filingId: "S1239" } }]);
    expect(result.mostProfitable).toMatchObject([{ financialYear: "2024-25", valueInr: 10230000, source: { filingId: "S1266" } }]);
    expect(result.lossMakingYears.map((p) => p.financialYear)).toEqual(["2016-17", "2019-20"]);
    expect(result.missingYears).toEqual(["2020-21"]);
    expect(result.annual[4].coverageSources?.map((s) => s.filingId)).toEqual(["S1129", "S1171"]);
    expect(result.annual[5].comparison).toBeNull();
    expect(result.annual[6].comparison?.sources.map((s) => s.filingId)).toEqual(["S1171", "S1204"]);
  });

  it("handles zero revenue and signed profit without dividing by zero", () => {
    const selection = selectRevisedFilings(normalized([
      account({ revenue: 0, profit: -1 }),
      account({ id: "A2", financial_year: "2021-22", revenue: 10, profit: 2 }),
    ]));
    const result = analyzeFinancials(selection);
    expect(result.annual[0].revenueInr).toBe(0);
    expect(result.annual[0].profitMarginPct).toBeNull();
    expect(result.annual[1].comparison?.revenueGrowthPct).toBeNull();
    expect(result.annual[1].comparison?.profitMovementInr).toBe(300000);
  });

  it("retains ties and handles empty input", () => {
    const result = analyzeFinancials(selectRevisedFilings(normalized([
      account(), account({ id: "A2", financial_year: "2021-22" }),
    ])));
    expect(result.highestRevenue).toHaveLength(2);
    expect(result.lowestRevenue).toHaveLength(2);
    expect(result.mostProfitable).toHaveLength(2);
    expect(analyzeFinancials({ primary: [], unresolved: [] }).annual).toEqual([]);
  });

  it("distinguishes unresolved versions from missing years", () => {
    const result = analyzeFinancials(selectRevisedFilings(normalized([
      account({ financial_year: "2019-20" }),
      account({ id: "A2", financial_year: "2021-22" }),
      account({ id: "A3", financial_year: "2021-22" }),
      account({ id: "A4", financial_year: "2022-23" }),
    ])));
    expect(result.missingYears).toEqual(["2020-21"]);
    expect(result.unavailableYears).toEqual(["2021-22"]);
    expect(result.annual[2].sources.map((s) => s.filingId)).toEqual(["A2", "A3"]);
    expect(result.annual[3].comparison).toBeNull();
  });

  it("rejects unselected duplicates and non-accounts inputs", () => {
    const records = normalized([account(), account({ id: "A2" })]);
    expect(() => analyzeFinancials({ primary: records, unresolved: [] })).toThrow("unique selected");
    const nonAccounts = normalized([{ id: "D1", form: "Director joined", filed: "2020-01-01",
      financial_year: null, name: "Person" }]);
    expect(() => analyzeFinancials({ primary: nonAccounts, unresolved: [] })).toThrow("normalized Accounts");
  });
});
