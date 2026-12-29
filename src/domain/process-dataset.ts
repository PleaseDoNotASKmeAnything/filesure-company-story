import { detectDuplicates } from "./duplicates";
import { generateFinancialObservations } from "./financial-observations";
import { analyzeFinancials } from "./financials";
import { normalizeRecords } from "./normalize";
import { detectAnomalies } from "./quality/anomalies";
import { selectRevisedFilings } from "./revisions";
import { validateDataset } from "./schemas";
import { generateTimeline } from "./timeline";

/** Pure entry point. The caller retains the input; all decisions reference its occurrences. */
export function processDataset(input: unknown) {
  const validation = validateDataset(input);
  const normalization = normalizeRecords(validation.records);
  const deduplication = detectDuplicates(normalization.normalized);
  const selection = selectRevisedFilings(deduplication.unique);
  const processingIssues = [...validation.issues, ...normalization.issues,
    ...deduplication.issues, ...selection.issues];
  const quality = detectAnomalies({
    unique: deduplication.unique, primary: selection.primary,
    occurrences: normalization.normalized, sources: validation.sources, processingIssues,
  });
  const financialAnalysis = analyzeFinancials(selection);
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
