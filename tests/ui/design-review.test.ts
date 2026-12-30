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
    expect(html).toContain("Supporting filings");
    expect(html).not.toContain("Executive summary");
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

  it("keeps key financials compact without repeating full INR totals", () => {
    const html = renderToStaticMarkup(createElement(Overview, { story: getStoryView() }));
    const metrics = html.split('class="metric-heading"')[1].split('class="dataset-note"')[0];
    expect(metrics).toContain("₹11.246 cr");
    expect(metrics).toContain("₹1.023 cr");
    expect(metrics).not.toContain("₹11,24,60,000");
    expect(metrics).not.toContain("₹1,02,30,000");
    expect(metrics).toContain("S1266");
  });

  it("does not invent a summary for an empty dataset", () => {
    const html = renderToStaticMarkup(createElement(Overview, { story: getStoryView(dataset([])) }));
    expect(html).not.toContain("Story at a glance");
    expect(html).toContain("Not available");
  });
});
