import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { processDataset, processDatasetJson } from "../../src/domain/process-dataset";

function freezeTree(value: unknown): void {
  if (typeof value !== "object" || value === null || Object.isFrozen(value)) return;
  for (const child of Object.values(value)) freezeTree(child);
  Object.freeze(value);
}

describe("source integrity", () => {
  it("processes a deeply frozen source and resolves every insight reference", () => {
    const input: unknown = JSON.parse(readFileSync("input/filings.json", "utf8"));
    const before = JSON.stringify(input);
    freezeTree(input);
    const result = processDataset(input);
    expect(JSON.stringify(input)).toBe(before);
    expect(new Set(result.primaryAccounts.map((r) => r.filing.id)).size).toBe(8);
    expect(result.primaryAccounts.find((r) => r.filing.financial_year === "2021-22")?.filing.id).toBe("S1171");
    for (const observation of result.financialObservations) {
      expect(observation.sources.length).toBeGreaterThan(0);
      for (const ref of observation.sources) {
        expect(result.sources[ref.index]?.ref.filingId).toBe(ref.filingId);
        expect(result.primaryAccounts.some((record) => record.ref.index === ref.index)).toBe(true);
      }
    }
  });

  it("distinguishes invalid JSON syntax from a valid JSON value with an invalid schema", () => {
    expect(processDatasetJson("").ok).toBe(false);
    const parsed = processDatasetJson("null");
    expect(parsed.ok).toBe(true);
    if (parsed.ok) expect(parsed.value.validRoot).toBe(false);
  });
});
