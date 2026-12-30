import { describe, expect, it } from "vitest";
import { processDataset } from "../../src/domain/process-dataset";
import { account, dataset } from "../fixtures/records";

describe("release validation matrix", () => {
  it.each([null, undefined, "", {}, { company: "", filings: [] }, { company: "X" }])(
    "rejects an invalid root %o", (input) => {
      const result = processDataset(input);
      expect(result.validRoot).toBe(false);
      expect(result.financialAnalysis.annual).toEqual([]);
      expect(result.issues[0].severity).toBe("error");
    },
  );

  it("rejects missing fields, unknown forms and units, and impossible dates", () => {
    const input = dataset([
      account({ id: "A1", profit: undefined }),
      account({ id: "A2", form: "Unexpected" }),
      account({ id: "A3", unit: "millions" }),
      account({ id: "A4", filed: "2023-02-29" }),
    ]);
    const before = JSON.stringify(input);
    const result = processDataset(input);
    expect(result.issues.filter((issue) => issue.severity === "error").length).toBeGreaterThanOrEqual(4);
    expect(result.issues.map((issue) => issue.id)).toEqual(expect.arrayContaining([
      "schema:0", "schema:1", "schema:2", "date:3",
    ]));
    expect(result.timeline).toEqual([]);
    expect(result.primaryAccounts).toEqual([]);
    expect(JSON.stringify(input)).toBe(before);
  });

  it("handles an empty filing collection without invented metrics", () => {
    const result = processDataset(dataset([]));
    expect(result.financialAnalysis.highestRevenue).toEqual([]);
    expect(result.financialAnalysis.annual).toEqual([]);
    expect(result.financialObservations).toEqual([]);
    expect(result.timeline).toEqual([]);
  });
});
