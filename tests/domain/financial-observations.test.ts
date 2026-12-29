import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { generateFinancialObservations } from "../../src/domain/financial-observations";
import { analyzeFinancials } from "../../src/domain/financials";
import { processDataset } from "../../src/domain/process-dataset";
import { selectRevisedFilings } from "../../src/domain/revisions";
import { account, normalized } from "../fixtures/records";

describe("generateFinancialObservations", () => {
  it("produces sourced factual observations for the supplied data", () => {
    const input: unknown = JSON.parse(readFileSync("input/filings.json", "utf8"));
    const result = processDataset(input);
    const observations = result.financialObservations;
    expect(observations.filter((o) => o.kind === "loss-making").map((o) => o.financialYear))
      .toEqual(["2016-17", "2019-20"]);
    expect(observations.filter((o) => o.kind === "loss-to-profit").map((o) => o.financialYear))
      .toEqual(["2017-18"]);
    expect(observations).toContainEqual(expect.objectContaining({
      kind: "revenue-contraction", financialYear: "2019-20",
      sources: [expect.objectContaining({ filingId: "S1081" }), expect.objectContaining({ filingId: "S1129" })],
    }));
    expect(observations).toContainEqual(expect.objectContaining({
      kind: "unusual-revenue-movement", financialYear: "2023-24",
      text: expect.stringContaining("fell by 98.6%"),
    }));
    expect(observations).toContainEqual(expect.objectContaining({
      kind: "unusual-revenue-movement", financialYear: "2024-25",
      text: expect.stringContaining("rose by 12521.8%"),
    }));
    expect(observations.every((o) => o.sources.length > 0 &&
      o.sources.every((s) => s.filingId !== null))).toBe(true);
    expect(observations).toEqual(generateFinancialObservations(result.financialAnalysis));
  });

  it("does not infer growth or a transition across a missing year", () => {
    const analysis = analyzeFinancials(selectRevisedFilings(normalized([
      account(), account({ id: "A2", financial_year: "2022-23", profit: 1, revenue: 1000 }),
    ])));
    expect(generateFinancialObservations(analysis).map((o) => o.kind)).toEqual(["loss-making"]);
  });
});
