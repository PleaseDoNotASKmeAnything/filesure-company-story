import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SourcesSection, TimelineSection } from "../../src/components/story-sections";
import { getStoryView } from "../../src/lib/story-view";

describe("large collection rendering", () => {
  it("renders bounded initial rows while preserving all filing references", () => {
    const story = getStoryView({ company: "Stress fixture", filings: Array.from({ length: 2000 }, (_, i) => ({
      id: `D${i}`, form: "Director joined", filed: "2020-01-01",
      financial_year: null, name: `Director ${i}`,
    })) });
    const timeline = renderToStaticMarkup(createElement(TimelineSection, { story }));
    const register = renderToStaticMarkup(createElement(SourcesSection, { story }));
    expect(story.sources).toHaveLength(2000);
    expect(story.people[1999].filingId).toBe("D1999");
    // The all-events and governance views each render at most 40 matching events.
    expect((timeline.match(/class="corporate-event"/g) ?? [])).toHaveLength(80);
    expect((register.match(/class="register-row"/g) ?? [])).toHaveLength(20);
    expect(timeline).toContain("Show more events");
    expect(register).toContain("Show more source filings");
  });
});
