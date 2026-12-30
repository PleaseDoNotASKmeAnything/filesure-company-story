import { reportDataQuality } from "./report";
import type { NormalizedFiling, QualityIssue, SourceRecord } from "../types";

export interface Anomaly extends Omit<QualityIssue, "severity"> {
  readonly severity: "info" | "warning" | "error";
  /** Confirmed describes the data condition, not evidence of wrongdoing. */
  readonly classification: "confirmed" | "unusual" | "informational";
  readonly whyItMatters: string;
  readonly handling: string;
}

function explain(issue: QualityIssue): Anomaly {
  const code = issue.id.split(":")[0];
  let classification: Anomaly["classification"] = "confirmed";
  let whyItMatters = "Invalid or conflicting source information can affect the reliability of the story.";
  let handling = "The source is retained and the invalid record is excluded from processing.";
  switch (code) {
    case "duplicate":
      handling = "One occurrence is used in primary views; all raw occurrences are retained.";
      whyItMatters = "Counting equivalent records twice would inflate filing counts or financial results.";
      break;
    case "id-conflict":
      handling = "All conflicting occurrences are retained and the ID is excluded from primary views.";
      whyItMatters = "One filing ID has different content, so selecting either occurrence could misstate the record.";
      break;
    case "revision":
      handling = "The explicit revision is selected for analysis and the original remains available.";
      classification = "informational";
      whyItMatters = "Using the original accounts would show figures that differ from the explicitly revised filing.";
      break;
    case "version-conflict":
    case "unavailable-accounts":
      handling = "All versions are retained and no primary value is selected for the year.";
      whyItMatters = "The available accounts versions do not establish a single authoritative value.";
      break;
    case "missing-accounts":
      handling = "The year is marked missing and comparisons across the gap are skipped.";
      whyItMatters = "An absent accounts year cannot support a trend value or an adjacent-year comparison.";
      break;
    case "revenue-movement":
    case "profit-movement":
      handling = "Reported values are retained and the movement is flagged for verification.";
      classification = "unusual";
      whyItMatters = "A large change may be valid, but warrants verification of reported values and units.";
      break;
    case "loan-chronology":
      handling = "Both filing dates are retained and the possible relationship is flagged for review.";
      classification = "unusual";
      whyItMatters = "The filing dates appear out of sequence for a possible loan match; the source has no loan ID or separate event dates.";
      break;
    case "date-format":
      handling = "The validated date is used for ordering and the original spelling is retained.";
      classification = "informational";
      whyItMatters = "Different date spellings can break sorting or duplicate detection.";
      break;
    case "date":
      whyItMatters = "An invalid or ambiguous date cannot be placed reliably on the timeline.";
      break;
    case "money":
      whyItMatters = "An amount that cannot be represented safely in INR must not enter calculations.";
      break;
    case "financial-range":
      handling = "The affected comparison is unavailable; reported annual amounts are retained.";
      whyItMatters = "A difference outside the safe integer range cannot be represented exactly in INR.";
      break;
    case "invalid-id-group":
      handling = "All occurrences of the affected ID are excluded pending review.";
      whyItMatters = "An invalid occurrence makes selection of the same filing ID unreliable.";
      break;
    case "missing-financial":
      whyItMatters = "Missing or invalid accounts fields cannot be treated as zero or used in financial analysis.";
      break;
  }
  return { ...issue, classification, whyItMatters, handling };
}

function financialFieldProblem(raw: unknown): string[] {
  if (typeof raw !== "object" || raw === null || !("form" in raw) || raw.form !== "Accounts") return [];
  const record = raw as Record<string, unknown>;
  const problems: string[] = [];
  for (const field of ["financial_year", "unit", "revenue", "profit"]) {
    const value = record[field];
    if (value === null || value === undefined) problems.push(`${field} missing`);
    else if ((field === "revenue" || field === "profit") &&
      (typeof value !== "number" || !Number.isFinite(value))) problems.push(`${field} invalid`);
    else if (field === "unit" && !["rupees", "lakhs", "crores"].includes(String(value))) problems.push("unit invalid");
    else if (field === "financial_year" && (typeof value !== "string" || !/^\d{4}-\d{2}$/.test(value))) problems.push("financial_year invalid");
  }
  return problems;
}

interface AnomalyInput {
  readonly unique: readonly NormalizedFiling[];
  readonly primary: readonly NormalizedFiling[];
  readonly occurrences: readonly NormalizedFiling[];
  readonly sources: readonly SourceRecord[];
  readonly processingIssues: readonly QualityIssue[];
  readonly unavailableYears?: readonly string[];
}

/** Enrich processing findings and evaluate cross-record rules without changing source data. */
export function detectAnomalies(input: AnomalyInput) {
  const qualityIssues = reportDataQuality(input.unique, input.primary, input.occurrences, input.unavailableYears);
  const issues = [...input.processingIssues, ...qualityIssues];
  const anomalies: Anomaly[] = issues.flatMap((issue): Anomaly[] => {
    if (issue.id.startsWith("schema:") && issue.sourceIndices.length === 1) {
      const index = issue.sourceIndices[0];
      const raw = input.sources[index]?.raw;
      const problems = financialFieldProblem(raw);
      const specific: Anomaly[] = [];
      if (problems.length) {
        specific.push(explain({ ...issue, id: `missing-financial:${index}`,
          description: `Accounts fields: ${problems.join(", ")}. ${issue.description}` }));
      }
      if (typeof raw === "object" && raw !== null &&
        (!("filed" in raw) || typeof raw.filed !== "string" || !raw.filed.trim())) {
        specific.push(explain({ ...issue, id: `date:${index}`,
          description: `Missing or invalid filing date. ${issue.description}` }));
      }
      if (specific.length) return specific;
    }
    return [explain(issue)];
  });

  const accounts = input.unique.filter((record) => record.filing.form === "Accounts");
  const units = new Set(accounts.flatMap((record) =>
    record.filing.form === "Accounts" ? [record.filing.unit] : []));
  if (units.size > 1) {
    anomalies.push({
      id: "mixed-units:accounts", severity: "info", classification: "informational",
      description: `Accounts report values in multiple units: ${[...units].join(", ")}.`,
      whyItMatters: "Raw amounts cannot be compared across units without conversion.",
      handling: "Amounts are normalized to INR for comparison and the reported units are retained.",
      affectedFilingIds: accounts.map((r) => r.filing.id),
      sourceIndices: accounts.map((r) => r.ref.index),
      recommendedTreatment: "Compare normalized INR values and retain the reported units.",
      affectsFinancialCalculations: true,
    });
  }
  return { anomalies, issues };
}
