import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FinancialChart } from "../../src/components/financial-chart";
import { getStoryView } from "../../src/lib/story-view";
import { trendColors, trendDirection } from "../../src/lib/chart-direction";

describe("financial trend charts", () => {
  it("renders both trends on the server with reported points and a visible gap", () => {
    const data = getStoryView().financialAnalysis.annual;
    for (const metric of ["revenueInr", "profitInr"] as const) {
      const html = renderToStaticMarkup(createElement(FinancialChart, { data, metric }));
      expect(html).toContain("<svg");
      expect(html).toContain('stroke-dasharray="5 5"');
      expect(html).toContain("No value: FY 2020–21");
      expect(html).toContain('Not available, filing unavailable');
      expect(html).toContain('aria-label="FY 2024–25,');
      expect(html).toContain("S1266");
      expect(html).toContain("chart-hover-label");
      expect(html).toContain(":hover");
      expect(html).toContain(metric === "revenueInr" ? "Revenue ₹11,24,60,000" : "Profit ₹1,02,30,000");
    }
  });

  it("shows negative profit as a reported loss and distinguishes zero from missing", () => {
    const data = getStoryView().financialAnalysis.annual;
    const html = renderToStaticMarkup(createElement(FinancialChart, { data, metric: "profitInr" }));
    expect(html).toContain("−₹3,10,000");
    expect(html).toContain("Loss −₹3,10,000");
    expect(html).toContain(`fill="${trendColors.steady}"`);
    expect(html).toContain(`stroke="${trendColors.decrease}"`);
    expect(html).toContain(`stroke="${trendColors.increase}"`);
    const zero = [{ ...data[0], profitInr: 0 }];
    expect(renderToStaticMarkup(createElement(FinancialChart, { data: zero, metric: "profitInr" })))
      .toContain("Reported zero: FY 2016–17");
    expect(renderToStaticMarkup(createElement(FinancialChart, { data: zero, metric: "profitInr" })))
      .toContain("Break-even ₹0");
  });

  it("colours movement by change, including changes between losses", () => {
    expect(trendDirection(null, -10)).toBe("steady");
    expect(trendDirection(-10, -5)).toBe("increase");
    expect(trendDirection(-5, -10)).toBe("decrease");
    expect(trendDirection(0, 0)).toBe("steady");
    expect(trendDirection(-5, 0)).toBe("increase");
    const data = getStoryView().financialAnalysis.annual;
    for (const metric of ["revenueInr", "profitInr"] as const) {
      const html = renderToStaticMarkup(createElement(FinancialChart, { data, metric }));
      expect(html).toContain(`stroke="${trendColors.increase}"`);
      expect(html).toContain(`stroke="${trendColors.decrease}"`);
      expect(html).toContain('stroke-dasharray="5 5"');
      expect(html).toContain("Unchanged / first value");
    }
  });

  it("shows an explicit empty state when no values are available", () => {
    const html = renderToStaticMarkup(createElement(FinancialChart, { data: [], metric: "revenueInr" }));
    expect(html).toContain("No reported values available");
    expect(html).not.toContain("<svg");
  });
});
