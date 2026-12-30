import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { QualityFindings } from "../../src/components/quality-findings";
import { getStoryView } from "../../src/lib/story-view";

describe("quality findings presentation", () => {
  it("includes every finding and the matching category views", () => {
    const story = getStoryView();
    const html = renderToStaticMarkup(createElement(QualityFindings, {
      findings: story.anomalies, sources: story.sources.map((source) => source.ref),
    }));
    const view = (category: string) => html.split(`data-category="${category}"`)[1].split("data-category=")[0];
    const count = (category: string) => (view(category).match(/class="quality-item"/g) ?? []).length;
    expect(story.anomalies).toHaveLength(13);
    expect(count("all")).toBe(13);
    expect(view("all")).toContain("Show all 13 findings");
    expect(view("all")).toContain('class="quality-more"');
    expect(count("confirmed")).toBe(2);
    expect(count("unusual")).toBe(8);
    expect(count("informational")).toBe(3);
    for (const category of ["confirmed", "unusual", "informational"]) {
      expect(html).toContain(`for="quality-filter-${category}"`);
      expect(count(category)).toBe(story.anomalies.filter((finding) => finding.classification === category).length);
    }
  });

  it("shows an empty state without a dead filter", () => {
    const html = renderToStaticMarkup(createElement(QualityFindings, { findings: [], sources: [] }));
    expect(html).toContain("No quality findings available");
    expect(html).not.toContain("quality-filter-all");
  });
});
