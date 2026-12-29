import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { processDataset } from "../../src/domain/process-dataset";
import { account, dataset } from "../fixtures/records";

describe("anomaly engine", () => {
  it("explains every supplied-data finding with source evidence and handling", () => {
    const input: unknown = JSON.parse(readFileSync("input/filings.json", "utf8"));
    const result = processDataset(input);
    const findings = result.anomalies;
    expect(findings.map((a) => a.id).sort()).toEqual([
      "duplicate:S1081", "revision:2021-22", "date-format:6", "missing-accounts:2020-21",
      "revenue-movement:2017-18", "revenue-movement:2018-19",
      "revenue-movement:2023-24", "revenue-movement:2024-25",
      "profit-movement:2018-19", "profit-movement:2023-24", "profit-movement:2024-25",
      "loan-chronology:14:8", "mixed-units:accounts",
    ].sort());
    for (const finding of findings) {
      expect(finding.description.length).toBeGreaterThan(0);
      expect(finding.whyItMatters.length).toBeGreaterThan(0);
      expect(finding.handling.length).toBeGreaterThan(0);
      expect(finding.recommendedTreatment.length).toBeGreaterThan(0);
      expect(finding.affectedFilingIds.length).toBeGreaterThan(0);
      expect(finding.sourceIndices.every((i) => result.sources[i]?.ref.filingId &&
        finding.affectedFilingIds.includes(result.sources[i].ref.filingId!))).toBe(true);
    }
    expect(findings.find((a) => a.id === "duplicate:S1081")).toMatchObject({
      classification: "confirmed", affectedFilingIds: ["S1081"], sourceIndices: [6, 7],
    });
    expect(findings.find((a) => a.id === "revision:2021-22")).toMatchObject({
      classification: "informational", affectedFilingIds: ["S1166", "S1171"],
    });
    expect(findings.find((a) => a.id === "loan-chronology:14:8")).toMatchObject({
      classification: "unusual", affectedFilingIds: ["S1190", "S1102"],
      description: expect.stringContaining("unconfirmed"),
    });
    expect(findings.find((a) => a.id === "mixed-units:accounts")).toMatchObject({
      classification: "informational", severity: "info",
    });
    expect(findings.find((a) => a.id === "revenue-movement:2023-24")).toMatchObject({
      classification: "unusual", affectedFilingIds: ["S1204", "S1239"],
    });
  });

  it("reports invalid dates and missing financial fields without fabricating values", () => {
    const result = processDataset(dataset([
      account({ filed: "01/02/2020" }),
      account({ id: "A2", profit: null }),
      account({ id: "A3", filed: null, revenue: undefined }),
      account({ id: "A4", filed: "2021-02-29" }),
    ]));
    expect(result.anomalies.map((a) => a.id)).toEqual(expect.arrayContaining([
      "date:0", "missing-financial:1", "missing-financial:2", "date:2", "date:3",
    ]));
    expect(result.anomalies.every((a) => a.classification === "confirmed")).toBe(true);
    expect(result.primaryAccounts).toEqual([]);
    expect(result.timeline).toEqual([]);
    expect(result.sources).toHaveLength(4);
  });

  it("distinguishes conflicting IDs and ambiguous versions from unusual movements", () => {
    const result = processDataset(dataset([
      account(), account({ revenue: 20 }),
      account({ id: "B1", financial_year: "2021-22" }),
      account({ id: "B2", financial_year: "2021-22" }),
    ]));
    expect(result.anomalies.find((a) => a.id === "id-conflict:A1")).toMatchObject({
      classification: "confirmed", severity: "error",
    });
    expect(result.anomalies.find((a) => a.id === "version-conflict:2021-22")).toMatchObject({
      classification: "confirmed", severity: "error",
    });
    expect(result.primaryAccounts).toEqual([]);
  });

  it("does not flag a single unit, zero baselines or a sign change as percentage fluctuations", () => {
    const result = processDataset(dataset([
      account({ revenue: 0, profit: -1 }),
      account({ id: "A2", financial_year: "2021-22", revenue: 10, profit: 1 }),
    ]));
    expect(result.anomalies).toEqual([]);
  });
});
