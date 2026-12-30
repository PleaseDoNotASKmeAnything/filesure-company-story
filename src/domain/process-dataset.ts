import { detectDuplicates } from "./duplicates";
import { generateFinancialObservations } from "./financial-observations";
import { analyzeFinancials } from "./financials";
import { normalizeRecords } from "./normalize";
import { detectAnomalies } from "./quality/anomalies";
import { selectRevisedFilings } from "./revisions";
import { validateDataset } from "./schemas";
import { generateTimeline } from "./timeline";
import { guardSelection, unavailableFromSources } from "./selection-guard";
import type { Result } from "./types";

/** Pure entry point. The caller retains the input; all decisions reference its occurrences. */
export function processDataset(input: unknown) {
  const validation = validateDataset(input);
  const normalization = normalizeRecords(validation.records);
  const invalidIssues = [...validation.issues, ...normalization.issues];
  const guard = guardSelection(validation.sources, normalization.normalized, invalidIssues);
  const deduplication = detectDuplicates(guard.eligible);
  const excludedIndices = new Set([...guard.excludedIndices,
    ...deduplication.issues.filter((issue) => issue.severity === "error").flatMap((issue) => issue.sourceIndices)]);
  const blockedYears = unavailableFromSources(validation.sources, excludedIndices);
  const blocked = new Set(blockedYears.map((year) => year.financialYear));
  const selection = selectRevisedFilings(deduplication.unique.filter((record) =>
    record.filing.form !== "Accounts" || !blocked.has(record.filing.financial_year)));
  selection.unresolved.push(...blockedYears);
  const blockedIssues = blockedYears.map((year) => ({
    id: `unavailable-accounts:${year.financialYear}`, severity: "error" as const,
    description: `FY ${year.financialYear} has invalid or conflicting accounts.`,
    affectedFilingIds: year.sources.flatMap((source) => source.filingId ? [source.filingId] : []),
    sourceIndices: year.sources.map((source) => source.index),
    recommendedTreatment: "Review the affected filings before selecting primary accounts.",
    affectsFinancialCalculations: true,
  }));
  const financialAnalysis = analyzeFinancials(selection);
  const processingIssues = [...validation.issues, ...normalization.issues,
    ...guard.issues, ...deduplication.issues, ...selection.issues, ...blockedIssues,
    ...financialAnalysis.calculationIssues];
  const quality = detectAnomalies({
    unique: deduplication.unique, primary: selection.primary,
    occurrences: normalization.normalized, sources: validation.sources, processingIssues,
    unavailableYears: selection.unresolved.map((year) => year.financialYear),
  });
  return {
    company: validation.company,
    validRoot: validation.validRoot,
    sources: validation.sources,
    normalized: normalization.normalized,
    unique: deduplication.unique,
    duplicateGroups: deduplication.duplicates,
    primaryAccounts: selection.primary,
    revisionHistory: selection.history,
    timeline: generateTimeline(deduplication.unique),
    anomalies: quality.anomalies,
    financialAnalysis,
    financialObservations: generateFinancialObservations(financialAnalysis),
    issues: quality.issues,
  };
}

/** Parse external JSON text without letting syntax errors escape to the caller. */
export function processDatasetJson(input: string): Result<ReturnType<typeof processDataset>> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(input);
  } catch {
    return { ok: false, error: "Invalid JSON. Check the dataset syntax." };
  }
  return { ok: true, value: processDataset(parsed) };
}
