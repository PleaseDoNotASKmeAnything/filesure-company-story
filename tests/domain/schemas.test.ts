import { describe, expect, it } from "vitest";
import { validateDataset } from "../../src/domain/schemas";
import { account, dataset } from "../fixtures/records";

describe("validateDataset", () => {
  it("rejects an invalid root", () => {
    const result = validateDataset({ company: "Test", filings: null });
    expect(result.validRoot).toBe(false);
    expect(result.issues[0].id).toBe("schema:root");
  });

  it("retains raw occurrences while validating records independently", () => {
    const input = dataset([account(), account({ id: "A2", profit: null }), null]);
    const result = validateDataset(input);
    expect(result.validRoot).toBe(true);
    expect(result.sources).toHaveLength(3);
    expect(result.records).toHaveLength(1);
    expect(result.issues.map((i) => i.id)).toEqual(["schema:1", "schema:2"]);
    expect(result.issues[0].affectedFilingIds).toEqual(["A2"]);
    expect(result.sources[1].raw).toBe(input.filings[1]);
  });

  it.each([
    { unit: "millions" }, { revenue: "10" }, { revenue: NaN },
    { financial_year: "2020-22" }, { financial_year: null }, { form: "Unknown" },
    { id: " " }, { profit: undefined },
  ])("rejects invalid accounts fields %o", (override) => {
    expect(validateDataset(dataset([account(override)])).issues).toHaveLength(1);
  });

  it("accepts a real zero, negative profit, null non-annual year and extra source fields", () => {
    const result = validateDataset(dataset([
      account({ revenue: 0, extra: "preserved" }),
      { id: "D1", form: "Director joined", filed: "2020-01-01",
        financial_year: null, name: "Person" },
    ]));
    expect(result.issues).toEqual([]);
    expect(result.records[0].filing).toMatchObject({ revenue: 0, profit: -2, extra: "preserved" });
  });
});
