import { describe, expect, it } from "vitest";
import { buildStoryHighlights } from "../../src/lib/story-highlights";
import { getStoryView } from "../../src/lib/story-view";
import { dataset } from "../fixtures/records";

describe("story highlights", () => {
  it("explains the reported movement, profit history and coverage with source references", () => {
    const [movement, profit, coverage] = buildStoryHighlights(getStoryView());
    expect([movement.title, profit.title, coverage.title]).toEqual(["Latest movement", "Profit history", "Coverage gap"]);
    expect(movement.paragraphs.join(" ")).toContain("₹11,24,60,000");
    expect(movement.paragraphs.join(" ")).toContain("12,521.8%");
    expect(movement.sources.map((source) => source.filingId)).toEqual(["S1239", "S1266"]);
    expect(profit.paragraphs.join(" ")).toContain("−₹22,60,000");
    expect(profit.paragraphs.join(" ")).toContain("₹4,10,000");
    expect(profit.sources.map((source) => source.filingId)).toContain("S1266");
    expect(coverage.paragraphs.join(" ")).toContain("FY 2020–21");
    expect(coverage.paragraphs.join(" ")).toContain("8 of 9");
    expect(coverage.sources.map((source) => source.filingId)).toEqual(["S1129", "S1171"]);
  });

  it("does not invent highlights for an empty dataset", () => {
    expect(buildStoryHighlights(getStoryView(dataset([])))).toEqual([]);
  });
});
