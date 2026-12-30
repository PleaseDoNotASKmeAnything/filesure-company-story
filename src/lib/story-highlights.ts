import type { SourceRef } from "@/domain/types";
import type { StoryView } from "./story-view";
import { formatInr, formatPercent, formatYear } from "./format";

export interface StoryHighlight {
  title: string;
  paragraphs: string[];
  facts: { label: string; value: string }[];
  sources: readonly SourceRef[];
  sourceLabel: string;
}

function uniqueSources(sources: readonly SourceRef[]): SourceRef[] {
  return [...new Map(sources.map((source) => [source.index, source])).values()];
}

/** Narrative uses the same selected, validated annual figures as the charts. */
export function buildStoryHighlights(story: StoryView): StoryHighlight[] {
  const { annual, lossMakingYears, mostProfitable, missingYears, unavailableYears } = story.financialAnalysis;
  if (!annual.length) return [];
  const latest = story.latest;
  const previous = annual.find((point) => point.financialYear === latest?.comparison?.previousYear);
  const growth = latest?.comparison?.revenueGrowthPct ?? null;
  const movement: string[] = [];
  if (latest?.revenueInr != null) {
    movement.push(`Reported revenue was ${formatInr(latest.revenueInr)} in FY ${formatYear(latest.financialYear)}.`);
    if (previous?.revenueInr != null && growth !== null) {
      const change = growth > 0 ? "an increase" : growth < 0 ? "a decrease" : "no change";
      movement.push(`The previous year, FY ${formatYear(previous.financialYear)}, reported ${formatInr(previous.revenueInr)}. This represents ${change}${growth === 0 ? "" : ` of ${formatPercent(Math.abs(growth))}`} year on year.`);
    } else {
      movement.push("A year-on-year revenue comparison is unavailable because the preceding year's figures do not support it.");
    }
    if (story.anomalies.some((finding) => finding.id === `revenue-movement:${latest.financialYear}`)) {
      movement.push("This large reported movement has been flagged for verification in Data quality.");
    }
  } else movement.push("No validated revenue figure is available for the latest reporting year.");

  const profit: string[] = [];
  const transition = story.observations.find((item) => item.kind === "loss-to-profit");
  if (lossMakingYears.length) {
    profit.push(`Reported losses occurred in ${lossMakingYears.map((point) =>
      `FY ${formatYear(point.financialYear)} (${formatInr(point.profitInr)})`).join(" and ")}.`);
  } else profit.push("No loss-making year appears in the validated annual accounts.");
  if (transition) {
    const year = annual.find((point) => point.financialYear === transition.financialYear);
    const prior = annual.find((point) => point.financialYear === year?.comparison?.previousYear);
    if (year?.profitInr != null && prior?.profitInr != null) {
      profit.push(`The company moved from a loss of ${formatInr(Math.abs(prior.profitInr))} in FY ${formatYear(prior.financialYear)} to a profit of ${formatInr(year.profitInr)} in FY ${formatYear(year.financialYear)}.`);
    }
  }
  if (mostProfitable.length && mostProfitable[0].valueInr > 0) {
    profit.push(`The highest reported profit was ${formatInr(mostProfitable[0].valueInr)} in ${mostProfitable.map((peak) => `FY ${formatYear(peak.financialYear)}`).join(" and ")}.`);
  } else if (mostProfitable.length) {
    profit.push(`The highest reported result was ${formatInr(mostProfitable[0].valueInr)} in ${mostProfitable.map((peak) => `FY ${formatYear(peak.financialYear)}`).join(" and ")}.`);
  }

  const reported = annual.filter((point) => point.status === "reported").length;
  const coverage: string[] = [];
  if (missingYears.length) coverage.push(`No accounts were supplied for ${missingYears.map((year) => `FY ${formatYear(year)}`).join(", ")}.`);
  if (unavailableYears.length) coverage.push(`Accounts could not be selected reliably for ${unavailableYears.map((year) => `FY ${formatYear(year)}`).join(", ")}.`);
  if (!missingYears.length && !unavailableYears.length) coverage.push("Every year in the covered reporting period has validated accounts.");
  coverage.push(`${reported} of ${annual.length} financial years in the reporting period have validated accounts. Missing or unavailable figures are left blank in the charts and comparisons.`);

  return [
    { title: "Latest movement", paragraphs: movement,
      facts: [
        ...(latest?.profitInr != null ? [{ label: "Latest profit / loss", value: formatInr(latest.profitInr) }] : []),
        ...(latest?.profitMarginPct != null ? [{ label: "Latest profit margin", value: formatPercent(latest.profitMarginPct) }] : []),
      ],
      sources: uniqueSources([...(latest?.comparison?.sources ?? []), ...(latest?.sources ?? [])]), sourceLabel: "Source filings" },
    { title: "Profit history", paragraphs: profit,
      facts: [{ label: "Loss-making years", value: String(lossMakingYears.length) }],
      sources: uniqueSources([...lossMakingYears.flatMap((point) => point.sources), ...(transition?.sources ?? []), ...mostProfitable.map((peak) => peak.source)]), sourceLabel: "Source filings" },
    { title: "Coverage gap", paragraphs: coverage,
      facts: [{ label: "Validated years", value: `${reported} / ${annual.length}` },
        { label: "Missing years", value: String(missingYears.length) }],
      sources: uniqueSources(annual.filter((point) => point.status !== "reported")
        .flatMap((point) => [...(point.coverageSources ?? []), ...point.sources])), sourceLabel: "Supporting filings" },
  ];
}
