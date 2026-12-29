import type { FinancialAnalysis } from "./financials";
import type { SourceRef } from "./types";

export type FinancialObservationKind =
  | "revenue-growth" | "revenue-contraction" | "unusual-revenue-movement"
  | "loss-to-profit" | "loss-making";

export interface FinancialObservation {
  readonly id: string;
  readonly kind: FinancialObservationKind;
  readonly financialYear: string;
  readonly text: string;
  readonly sources: readonly SourceRef[];
}

/** Fixed rules produce factual statements from the same metrics shown in the annual series. */
export function generateFinancialObservations(analysis: FinancialAnalysis): FinancialObservation[] {
  const observations: FinancialObservation[] = [];
  for (let i = 0; i < analysis.annual.length; i++) {
    const point = analysis.annual[i];
    if (point.status !== "reported") continue;
    const year = point.financialYear;
    if (point.profitInr !== null && point.profitInr < 0) {
      observations.push({ id: `loss:${year}`, kind: "loss-making", financialYear: year,
        text: `The company reported a loss in FY ${year}.`, sources: point.sources });
    }
    const comparison = point.comparison;
    if (!comparison) continue;
    const growth = comparison.revenueGrowthPct;
    if (growth !== null && (Math.abs(growth) >= 90 || growth < 0 || growth >= 50)) {
      const direction = growth < 0 ? "fell" : "rose";
      const magnitude = Math.abs(growth).toFixed(1);
      const unusual = Math.abs(growth) >= 90;
      const kind = unusual ? "unusual-revenue-movement"
        : growth < 0 ? "revenue-contraction" : "revenue-growth";
      const suffix = unusual ? " This large reported movement merits verification." : "";
      observations.push({
        id: `revenue:${year}`, kind, financialYear: year,
        text: `Reported revenue ${direction} by ${magnitude}% in FY ${year} compared with FY ${comparison.previousYear}.${suffix}`,
        sources: comparison.sources,
      });
    }
    const previous = analysis.annual[i - 1];
    if (previous?.financialYear === comparison.previousYear &&
      previous.profitInr !== null && previous.profitInr < 0 &&
      point.profitInr !== null && point.profitInr > 0) {
      observations.push({
        id: `return-to-profit:${year}`, kind: "loss-to-profit", financialYear: year,
        text: `The company moved from a reported loss in FY ${comparison.previousYear} to a profit in FY ${year}.`,
        sources: comparison.sources,
      });
    }
  }
  return observations;
}
