import type { FinancialSelection } from "./revisions";
import type { SourceRef } from "./types";

export interface FinancialComparison {
  readonly previousYear: string;
  readonly revenueGrowthPct: number | null;
  readonly profitMovementInr: number;
  readonly sources: readonly [SourceRef, SourceRef];
}

export interface AnnualFinancials {
  readonly financialYear: string;
  readonly status: "reported" | "missing" | "unavailable";
  readonly revenueInr: number | null;
  readonly profitInr: number | null;
  readonly profitMarginPct: number | null;
  /** Sources for all annual metrics, or conflicting sources for an unavailable year. */
  readonly sources: readonly SourceRef[];
  /** Neighbouring filings establish a gap; they do not supply values for it. */
  readonly coverageSources?: readonly SourceRef[];
  readonly comparison: FinancialComparison | null;
}

export interface FinancialPeak {
  readonly financialYear: string;
  readonly valueInr: number;
  readonly source: SourceRef;
}

export interface FinancialAnalysis {
  readonly annual: readonly AnnualFinancials[];
  /** Arrays retain all ties. Empty when no accounts are available. */
  readonly highestRevenue: readonly FinancialPeak[];
  readonly lowestRevenue: readonly FinancialPeak[];
  readonly mostProfitable: readonly FinancialPeak[];
  readonly lossMakingYears: readonly AnnualFinancials[];
  readonly missingYears: readonly string[];
  readonly unavailableYears: readonly string[];
}

function yearStart(year: string): number {
  const match = /^(\d{4})-(\d{2})$/.exec(year);
  const start = Number(match?.[1]);
  if (!match || start < 1000 || Number(match[2]) !== (start + 1) % 100) {
    throw new Error(`Invalid financial year: ${year}`);
  }
  return start;
}

function yearLabel(start: number): string {
  return `${start}-${String((start + 1) % 100).padStart(2, "0")}`;
}

function difference(current: number, previous: number): number {
  const value = current - previous;
  if (!Number.isSafeInteger(value)) throw new RangeError("Financial difference exceeds safe INR range.");
  return value;
}

/** Analyze selected, validated and normalized accounts only. No source values are modified. */
export function analyzeFinancials(selection: FinancialSelection): FinancialAnalysis {
  const byYear = new Map<number, { revenue: number; profit: number; source: SourceRef }>();
  const unavailable = new Map<number, readonly SourceRef[]>();
  const ids = new Set<string>();
  for (const record of selection.primary) {
    const { filing, accounts, ref } = record;
    if (filing.form !== "Accounts" || !accounts ||
      !Number.isSafeInteger(accounts.revenue.normalizedInr) ||
      !Number.isSafeInteger(accounts.profit.normalizedInr)) {
      throw new Error("Financial analysis requires normalized Accounts records.");
    }
    const start = yearStart(filing.financial_year);
    if (byYear.has(start) || ids.has(filing.id)) {
      throw new Error("Financial analysis requires unique selected accounts by year and ID.");
    }
    ids.add(filing.id);
    byYear.set(start, { revenue: accounts.revenue.normalizedInr,
      profit: accounts.profit.normalizedInr, source: ref });
  }
  for (const year of selection.unresolved) {
    const start = yearStart(year.financialYear);
    if (byYear.has(start) || unavailable.has(start)) throw new Error("Conflicting year selection.");
    unavailable.set(start, year.sources);
  }

  const starts = [...byYear.keys(), ...unavailable.keys()].sort((a, b) => a - b);
  const annual: AnnualFinancials[] = [];
  if (starts.length) {
    const first = starts[0];
    const last = starts[starts.length - 1];
    let nextIndex = 0;
    for (let start = first; start <= last; start++) {
      while (nextIndex < starts.length && starts[nextIndex] <= start) nextIndex++;
      const current = byYear.get(start);
      const previous = byYear.get(start - 1);
      const financialYear = yearLabel(start);
      if (!current) {
        const before = starts[nextIndex - 1];
        const after = starts[nextIndex];
        const boundary = (year: number): readonly SourceRef[] => {
          const reported = byYear.get(year);
          return reported ? [reported.source] : unavailable.get(year) ?? [];
        };
        annual.push({ financialYear, status: unavailable.has(start) ? "unavailable" : "missing",
          revenueInr: null, profitInr: null, profitMarginPct: null,
          sources: unavailable.get(start) ?? [],
          ...(unavailable.has(start) ? {} : { coverageSources: [...boundary(before), ...boundary(after)] }),
          comparison: null });
        continue;
      }
      const comparison: FinancialComparison | null = previous ? {
        previousYear: yearLabel(start - 1),
        revenueGrowthPct: previous.revenue > 0
          ? difference(current.revenue, previous.revenue) / previous.revenue * 100 : null,
        profitMovementInr: difference(current.profit, previous.profit),
        sources: [previous.source, current.source],
      } : null;
      annual.push({
        financialYear, status: "reported", revenueInr: current.revenue, profitInr: current.profit,
        profitMarginPct: current.revenue > 0 ? current.profit / current.revenue * 100 : null,
        sources: [current.source], comparison,
      });
    }
  }
  const reported = annual.filter((point) => point.status === "reported");
  function peaks(metric: "revenueInr" | "profitInr", direction: "max" | "min"): FinancialPeak[] {
    if (!reported.length) return [];
    const values = reported.map((point) => point[metric] as number);
    const extreme = direction === "max" ? Math.max(...values) : Math.min(...values);
    return reported.filter((point) => point[metric] === extreme).map((point) => ({
      financialYear: point.financialYear, valueInr: extreme, source: point.sources[0],
    }));
  }
  return {
    annual,
    highestRevenue: peaks("revenueInr", "max"),
    lowestRevenue: peaks("revenueInr", "min"),
    mostProfitable: peaks("profitInr", "max"),
    lossMakingYears: reported.filter((point) => point.profitInr !== null && point.profitInr < 0),
    missingYears: annual.filter((point) => point.status === "missing").map((point) => point.financialYear),
    unavailableYears: annual.filter((point) => point.status === "unavailable").map((point) => point.financialYear),
  };
}
