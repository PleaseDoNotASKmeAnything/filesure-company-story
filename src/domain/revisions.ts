import type { NormalizedFiling, QualityIssue, SourceRef } from "./types";

export interface RevisionHistory {
  readonly financialYear: string;
  readonly selected: SourceRef;
  readonly superseded: readonly SourceRef[];
  readonly reason: string;
}

export interface UnresolvedYear {
  readonly financialYear: string;
  readonly sources: readonly SourceRef[];
}

export interface FinancialSelection {
  readonly primary: readonly NormalizedFiling[];
  readonly unresolved: readonly UnresolvedYear[];
}

export function selectRevisedFilings(records: readonly NormalizedFiling[]) {
  const groups = new Map<string, NormalizedFiling[]>();
  for (const record of records) {
    if (record.filing.form !== "Accounts") continue;
    const year = record.filing.financial_year;
    const group = groups.get(year) ?? [];
    group.push(record);
    groups.set(year, group);
  }
  const primary: NormalizedFiling[] = [];
  const history: RevisionHistory[] = [];
  const unresolved: UnresolvedYear[] = [];
  const issues: QualityIssue[] = [];
  for (const [year, group] of groups) {
    if (group.length === 1) {
      primary.push(group[0]);
      continue;
    }
    const revised = group.filter((record) =>
      typeof record.filing.note === "string" && record.filing.note.trim().toLowerCase() === "revised");
    const chosen = revised.length === 1 ? revised[0] : null;
    const others = group.filter((record) => record !== chosen);
    const ids = group.map((r) => r.filing.id);
    const indices = group.map((r) => r.ref.index);
    if (!chosen || others.some((record) => record.filedDate >= chosen.filedDate)) {
      unresolved.push({ financialYear: year, sources: group.map((r) => r.ref) });
      issues.push({
        id: `version-conflict:${year}`, severity: "error",
        description: `Accounts versions for FY ${year} have no unambiguous later revision.`,
        affectedFilingIds: ids, sourceIndices: indices,
        recommendedTreatment: "Retain all versions and review before selecting a primary filing.",
        affectsFinancialCalculations: true,
      });
      continue;
    }
    const reason = "Explicitly marked Revised and filed after the other accounts versions.";
    primary.push(chosen);
    history.push({ financialYear: year, selected: chosen.ref,
      superseded: others.map((r) => r.ref), reason });
    issues.push({
      id: `revision:${year}`, severity: "warning",
      description: `FY ${year} has a revised accounts filing, ${chosen.filing.id}.`,
      affectedFilingIds: ids, sourceIndices: indices,
      recommendedTreatment: "Use the revised filing for primary analysis and retain earlier versions.",
      affectsFinancialCalculations: true,
    });
  }
  primary.sort((a, b) => (a.filing.financial_year ?? "").localeCompare(b.filing.financial_year ?? ""));
  return { primary, history, unresolved, issues };
}
