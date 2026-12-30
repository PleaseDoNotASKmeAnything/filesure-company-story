import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FinancialSection, Overview, QualitySection, SourcesSection, StoryError, TimelineSection } from "../../src/components/story-sections";
import { getStoryView, type StoryView } from "../../src/lib/story-view";
import { formatInr, formatPercent } from "../../src/lib/format";
import { account, dataset } from "../fixtures/records";

function view(input: unknown): StoryView {
  return getStoryView(input);
}

describe("story presentation states", () => {
  it("shows explicit empty states for a company with no filings", () => {
    const story = view(dataset([]));
    expect(story.timeline).toEqual([]);
    expect(renderToStaticMarkup(createElement(FinancialSection, { story }))).toContain("No financial data available");
    expect(renderToStaticMarkup(createElement(TimelineSection, { story }))).toContain("No timeline events available");
    expect(renderToStaticMarkup(createElement(QualitySection, { story }))).toContain("No quality findings available");
    expect(renderToStaticMarkup(createElement(SourcesSection, { story }))).toContain("No source filings available");
  });

  it("shows missing values distinctly from actual zero", () => {
    expect(formatInr(null)).toBe("Not available");
    expect(formatInr(0)).toBe("₹0");
    expect(formatPercent(null)).toBe("Not available");
    expect(formatPercent(0)).toBe("0%");
    const story = view(dataset([account({ revenue: 0, profit: 0 })]));
    expect(story.latest?.revenueInr).toBe(0);
    expect(story.latest?.profitMarginPct).toBeNull();
  });

  it("escapes long company names and preserves them in the view", () => {
    const company = "LongCompanyName".repeat(40) + "<script>";
    const story = view({ company, filings: [] });
    expect(story.company).toBe(company);
    const html = renderToStaticMarkup(createElement(Overview, { story }));
    expect(html).toContain("&lt;script&gt;");
    expect(html).not.toContain("<script>");
    expect(html).toContain("long-company-name");
    expect(html).toContain("View full company name");
  });

  it("renders a safe error message without internal diagnostics", () => {
    const html = renderToStaticMarkup(createElement(StoryError));
    expect(html).toContain("Unable to load company filings");
    expect(html).toContain('role="alert"');
  });

  it("builds a view for a large filing collection without losing source references", () => {
    const filings = Array.from({ length: 2000 }, (_, i) => ({
      id: `D${i}`, form: "Director joined", filed: "2020-01-01",
      financial_year: null, name: `Director ${i}`,
    }));
    const story = view({ company: "Stress fixture", filings });
    expect(story.sources).toHaveLength(2000);
    expect(story.timeline).toHaveLength(2000);
    expect(story.people[1999].filingId).toBe("D1999");
  });
});
