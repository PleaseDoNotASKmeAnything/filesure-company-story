import type { NormalizedFiling, QualityIssue, SourceRef } from "./types";

// JSON object key order is not significant; array order remains significant.
function stableJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(",")}]`;
  if (value !== null && typeof value === "object") {
    return `{${Object.entries(value).sort(([a], [b]) => a.localeCompare(b, "en"))
      .map(([key, entry]) => `${JSON.stringify(key)}:${stableJson(entry)}`).join(",")}}`;
  }
  return JSON.stringify(value) ?? "undefined";
}

function fingerprint(record: NormalizedFiling): string {
  return stableJson({ ...record.filing, filed: record.filedDate });
}

export interface DuplicateGroup {
  readonly representative: SourceRef;
  readonly duplicates: readonly SourceRef[];
}

export function detectDuplicates(records: readonly NormalizedFiling[]) {
  const groups = new Map<string, NormalizedFiling[]>();
  for (const record of records) {
    const group = groups.get(record.filing.id) ?? [];
    group.push(record);
    groups.set(record.filing.id, group);
  }
  const unique: NormalizedFiling[] = [];
  const duplicates: DuplicateGroup[] = [];
  const issues: QualityIssue[] = [];
  for (const [id, group] of groups) {
    const first = group[0];
    if (group.length === 1) {
      unique.push(first);
      continue;
    }
    const signature = fingerprint(first);
    if (group.some((record) => fingerprint(record) !== signature)) {
      issues.push({
        id: `id-conflict:${id}`, severity: "error",
        description: `Filing ID ${id} has conflicting records.`,
        affectedFilingIds: [id], sourceIndices: group.map((r) => r.ref.index),
        recommendedTreatment: "Review all occurrences; exclude the conflicting ID from primary analysis.",
        affectsFinancialCalculations: true,
      });
      continue;
    }
    unique.push(first);
    duplicates.push({ representative: first.ref, duplicates: group.slice(1).map((r) => r.ref) });
    issues.push({
      id: `duplicate:${id}`, severity: "warning",
      description: `Filing ID ${id} occurs ${group.length} times with equivalent content.`,
      affectedFilingIds: [id], sourceIndices: group.map((r) => r.ref.index),
      recommendedTreatment: "Count one occurrence and retain all original records.",
      affectsFinancialCalculations: first.filing.form === "Accounts",
    });
  }
  return { unique, duplicates, issues };
}
