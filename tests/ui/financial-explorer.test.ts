import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AnnualFigures, FinancialInsights } from "../../src/components/financial-explorer";
import { getStoryView } from "../../src/lib/story-view";

describe("financial explorer", () => {
  it("renders a permanent year selector with year-specific figures and a missing-data panel", () => {
    const story = getStoryView();
    const html = renderToStaticMarkup(createElement(AnnualFigures, { data: story.financialAnalysis.annual }));
    expect(html).toContain("Annual figures and sources");
    expect(html).not.toContain("<details");
    expect(html).not.toContain("Enter another year");
    expect(html).not.toContain("No accounts");
    const year = (value: string) => html.split(`id="annual-year-${value}"`)[1].split('class="annual-year-radio"')[0];
    expect(year("2024-25")).toContain('checked=""');
    expect(year("2024-25")).toContain("₹11,24,60,000");
    expect(year("2024-25")).toContain("Inspect filing S1266");
    expect(year("2021-22")).toContain("₹4,12,90,000");
    expect(year("2021-22")).toContain("Inspect filing S1171");
    expect(year("2021-22")).not.toContain("S1266");
    expect(year("2020-21")).toContain("No data available.");
  });

  it("places all insights and their source links in a native popup", () => {
    const story = getStoryView();
    const html = renderToStaticMarkup(createElement(FinancialInsights, { observations: story.observations }));
    expect(html).toContain("Show insights");
    expect(html.toLowerCase()).toContain('popovertarget="financial-insights-popup"');
    expect(html).toContain('popover="auto"');
    for (const observation of story.observations) expect(html).toContain(observation.text);
    expect(html).not.toContain("Show all");
  });
});
