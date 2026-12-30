import { isFinancialYear } from "./schemas";
import type { UnresolvedYear } from "./revisions";
import type { NormalizedFiling, QualityIssue, SourceRecord } from "./types";

/** Invalid occurrences must not cause a different version to be silently selected. */
export function guardSelection(
  sources: readonly SourceRecord[],
  normalized: readonly NormalizedFiling[],
  invalidIssues: readonly QualityIssue[],
) {
  const invalidIndices = new Set(invalidIssues.filter((issue) => issue.severity === "error")
    .flatMap((issue) => issue.sourceIndices));
  const invalidIds = new Set([...invalidIndices].map((index) => sources[index]?.ref.filingId).filter(Boolean));
  const excluded = normalized.filter((record) => invalidIds.has(record.filing.id));
  const excludedIds = new Set(excluded.map((record) => record.filing.id));
  const indicesById = new Map<string, number[]>();
  for (const source of sources) {
    const id = source.ref.filingId;
    if (!id || !excludedIds.has(id)) continue;
    const indices = indicesById.get(id) ?? [];
    indices.push(source.ref.index);
    indicesById.set(id, indices);
  }
  const issues: QualityIssue[] = [];
  for (const id of invalidIds) {
    const indices = id ? indicesById.get(id) : undefined;
    if (!id || !indices) continue;
    issues.push({
      id: `invalid-id-group:${id}`, severity: "error",
      description: `Filing ID ${id} includes an invalid occurrence.`,
      affectedFilingIds: [id], sourceIndices: indices,
      recommendedTreatment: "Review every occurrence before using this ID.",
      affectsFinancialCalculations: true,
    });
  }
  const excludedIndices = new Set([...invalidIndices, ...excluded.map((record) => record.ref.index)]);
  return { eligible: normalized.filter((record) => !invalidIds.has(record.filing.id)), excludedIndices, issues };
}

export function unavailableFromSources(
  sources: readonly SourceRecord[], excludedIndices: ReadonlySet<number>,
): UnresolvedYear[] {
  const years = new Set<string>();
  for (const index of excludedIndices) {
    const raw = sources[index]?.raw;
    if (typeof raw === "object" && raw !== null && "form" in raw && raw.form === "Accounts" &&
      "financial_year" in raw && isFinancialYear(raw.financial_year)) years.add(raw.financial_year);
  }
  const grouped = new Map([...years].map((year) => [year, [] as SourceRecord["ref"][]]));
  for (const { raw, ref } of sources) {
    if (typeof raw !== "object" || raw === null || !("form" in raw) || raw.form !== "Accounts" ||
      !("financial_year" in raw) || typeof raw.financial_year !== "string") continue;
    grouped.get(raw.financial_year)?.push(ref);
  }
  return [...grouped].map(([financialYear, refs]) => ({ financialYear, sources: refs }));
}
