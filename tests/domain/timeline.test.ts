import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { processDataset } from "../../src/domain/process-dataset";
import { generateTimeline } from "../../src/domain/timeline";
import { account, dataset } from "../fixtures/records";

describe("company timeline", () => {
  it("projects all distinct supplied filings in filing-date order", () => {
    const input: unknown = JSON.parse(readFileSync("input/filings.json", "utf8"));
    const { timeline } = processDataset(input);
    expect(timeline.map((e) => e.filingId)).toEqual([
      "S1001", "S1014", "S1015", "S1042", "S1043", "S1077", "S1190", "S1081",
      "S1102", "S1130", "S1131", "S1129", "S1166", "S1171", "S1204",
      "S1205", "S1239", "S1266",
    ]);
    expect(timeline.every((e, i) => i === 0 || e.eventDate >= timeline[i - 1].eventDate)).toBe(true);
    expect(timeline.find((e) => e.filingId === "S1081")).toMatchObject({
      eventDate: "2019-10-29", filingType: "Accounts", financialYear: "2018-19",
      sourceValues: { filed: "29/10/2019", unit: "lakhs", revenue: 214.7, profit: 18.2 },
    });
    expect(timeline.find((e) => e.filingId === "S1171")).toMatchObject({
      title: "Revised accounts filed", sourceValues: { note: "Revised", revenue: 412.9 },
    });
    expect(timeline.find((e) => e.filingId === "S1166")?.title).toBe("Accounts filed");
    expect(timeline.find((e) => e.filingId === "S1001")?.sourceValues).toMatchObject({
      directors: ["Meera Joshi", "Arvind Rao"], capital_inr: 100000,
    });
    expect(timeline.find((e) => e.filingId === "S1077")?.sourceValues).toMatchObject({
      shares: 15000, raised_inr: 4500000,
    });
    expect(timeline.find((e) => e.filingId === "S1190")?.sourceValues).toMatchObject({
      lender: "Sample Bank", amount_inr: 12000000,
    });
    expect(timeline.find((e) => e.filingId === "S1130")?.sourceValues).toMatchObject({ name: "Arvind Rao" });
    expect(timeline.find((e) => e.filingId === "S1131")?.sourceValues).toMatchObject({ name: "Farah Khan" });
    expect(timeline.find((e) => e.filingId === "S1205")?.sourceValues).toMatchObject({ shareholders: 5 });
    expect(timeline.every((e) => e.title && e.description && Number.isInteger(e.sourceIndex))).toBe(true);
  });

  it("does not invent a date or duplicate conflicting records", () => {
    const result = processDataset(dataset([
      account({ filed: "01/02/2020" }),
      account({ id: "A2", revenue: 10 }), account({ id: "A2", revenue: 11 }),
    ]));
    expect(result.timeline).toEqual([]);
    expect(result.sources).toHaveLength(3);
  });

  it("does not sort or mutate the input array", () => {
    const records = processDataset(dataset([
      account({ filed: "2022-01-01" }), account({ id: "A2", filed: "2021-01-01" }),
    ])).unique;
    const original = records.map((r) => r.filing.id);
    expect(generateTimeline(records).map((e) => e.filingId)).toEqual(["A2", "A1"]);
    expect(records.map((r) => r.filing.id)).toEqual(original);
  });
});
