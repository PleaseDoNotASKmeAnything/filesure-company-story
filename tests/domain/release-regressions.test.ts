import { describe, expect, it } from "vitest";
import * as processing from "../../src/domain/process-dataset";
import { account, dataset } from "../fixtures/records";

describe("release safety regressions", () => {
  it("does not silently use an original when its explicit revision is invalid", () => {
    const result = processing.processDataset(dataset([
      account(),
      account({ id: "A2", filed: "2022-01-01", note: "Revised", profit: null }),
    ]));
    expect(result.primaryAccounts).toEqual([]);
    expect(result.financialAnalysis.unavailableYears).toEqual(["2020-21"]);
    expect(result.issues.some((issue) => issue.id === "schema:1")).toBe(true);
  });

  it("does not count a valid occurrence when the same ID has an invalid conflicting occurrence", () => {
    const result = processing.processDataset(dataset([
      account(), account({ filed: "not-a-date", revenue: 99 }),
    ]));
    expect(result.primaryAccounts).toEqual([]);
    expect(result.timeline).toEqual([]);
    expect(result.sources).toHaveLength(2);
  });

  it("distinguishes an invalid accounts year from a year with no filing", () => {
    const result = processing.processDataset(dataset([
      account({ financial_year: "2019-20" }),
      account({ id: "A2", financial_year: "2020-21", revenue: null }),
      account({ id: "A3", financial_year: "2021-22" }),
    ]));
    expect(result.financialAnalysis.missingYears).toEqual([]);
    expect(result.financialAnalysis.unavailableYears).toEqual(["2020-21"]);
    expect(result.financialAnalysis.annual[2].comparison).toBeNull();
  });

  it("does not crash when a difference exceeds the safe integer range", () => {
    const result = processing.processDataset(dataset([
      account({ unit: "rupees", profit: -Number.MAX_SAFE_INTEGER }),
      account({ id: "A2", financial_year: "2021-22", unit: "rupees", profit: Number.MAX_SAFE_INTEGER }),
    ]));
    expect(result.financialAnalysis.annual[1].comparison?.profitMovementInr).toBeNull();
    expect(result.issues.some((issue) => issue.id === "financial-range:2021-22")).toBe(true);
  });

  it("returns a structured error for malformed JSON text", () => {
    const result = processing.processDatasetJson('{"company":');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain("JSON");
  });
});
