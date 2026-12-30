import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Overview, QualitySection } from "../../src/components/story-sections";
import { getStoryView } from "../../src/lib/story-view";
import { dataset } from "../fixtures/records";

describe("design review presentation", () => {
  it("surfaces the supplied story and its evidence in the overview", () => {
    const html = renderToStaticMarkup(createElement(Overview, { story: getStoryView() }));
    expect(html).toContain("Story at a glance");
    expect(html).toContain("Coverage gap");
    expect(html).toContain("Adjacent filings");
    expect(html).toContain("S1239");
    expect(html).toContain("S1266");
    expect(html).toContain("₹11,24,60,000");
  });

  it("distinguishes confirmed conditions from unverified observations", () => {
    const html = renderToStaticMarkup(createElement(QualitySection, { story: getStoryView() }));
    expect(html).toContain("Confirmed data condition");
    expect(html).toContain("Unverified observation");
    expect(html).toContain("Filter quality findings");
    expect(html).toContain("Why it matters");
    expect(html).toContain("Handling");
  });

  it("does not invent a summary for an empty dataset", () => {
    const html = renderToStaticMarkup(createElement(Overview, { story: getStoryView(dataset([])) }));
    expect(html).not.toContain("Story at a glance");
    expect(html).toContain("Not available");
  });
});
