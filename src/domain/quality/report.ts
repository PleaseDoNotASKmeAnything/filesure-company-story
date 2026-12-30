import type { NormalizedFiling, QualityIssue } from "../types";

/** Observations only. These rules never change selected financial values. */
export function reportDataQuality(
  unique: readonly NormalizedFiling[],
  primary: readonly NormalizedFiling[],
  occurrences: readonly NormalizedFiling[] = unique,
  unavailableYears: readonly string[] = [],
): QualityIssue[] {
  const issues: QualityIssue[] = [];
  for (const record of occurrences) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(record.filing.filed)) {
      issues.push({
        id: `date-format:${record.ref.index}`, severity: "warning",
        description: `Filing ${record.filing.id} uses a non-ISO date: ${record.filing.filed}.`,
        affectedFilingIds: [record.filing.id], sourceIndices: [record.ref.index],
        recommendedTreatment: "Use the validated calendar date and retain the original spelling.",
        affectsFinancialCalculations: false,
      });
    }
  }

  const accounts = unique.filter((r) => r.filing.form === "Accounts");
  const years = [...new Set(accounts.map((r) => Number(r.filing.financial_year?.slice(0, 4))))]
    .sort((a, b) => a - b);
  if (years.length > 1) {
    const present = new Set(years);
    for (let start = years[0] + 1; start < years[years.length - 1]; start++) {
      if (present.has(start)) continue;
      const before = years.filter((y) => y < start).at(-1);
      const after = years.find((y) => y > start);
      const boundary = accounts.filter((r) => {
        const year = Number(r.filing.financial_year?.slice(0, 4));
        return year === before || year === after;
      });
      const year = `${start}-${String((start + 1) % 100).padStart(2, "0")}`;
      if (unavailableYears.includes(year)) continue;
      issues.push({
        id: `missing-accounts:${year}`, severity: "warning",
        description: `No validated accounts record for FY ${year} in this dataset.`,
        affectedFilingIds: boundary.map((r) => r.filing.id),
        sourceIndices: boundary.map((r) => r.ref.index),
        recommendedTreatment: "Show the year as missing and skip comparisons across the gap.",
        affectsFinancialCalculations: true,
      });
    }
  }

  const ordered = [...primary].filter((r) => r.accounts && r.filing.form === "Accounts")
    .sort((a, b) => (a.filing.financial_year ?? "").localeCompare(b.filing.financial_year ?? ""));
  for (let i = 1; i < ordered.length; i++) {
    const prev = ordered[i - 1];
    const current = ordered[i];
    const prevYear = Number(prev.filing.financial_year?.slice(0, 4));
    const year = Number(current.filing.financial_year?.slice(0, 4));
    const baseline = prev.accounts?.revenue.normalizedInr;
    const revenue = current.accounts?.revenue.normalizedInr;
    if (year !== prevYear + 1 || baseline === undefined || baseline <= 0 || revenue === undefined ||
      !Number.isSafeInteger(revenue - baseline)) continue;
    const change = (revenue - baseline) / baseline * 100;
    if (Math.abs(change) < 90) continue;
    issues.push({
      id: `revenue-movement:${current.filing.financial_year}`, severity: "warning",
      description: `Reported revenue changed by ${change.toFixed(1)}% in FY ${current.filing.financial_year}.`,
      affectedFilingIds: [prev.filing.id, current.filing.id],
      sourceIndices: [prev.ref.index, current.ref.index],
      recommendedTreatment: "Verify the reported figures and units; retain them unchanged.",
      affectsFinancialCalculations: false,
    });
  }

  for (let i = 1; i < ordered.length; i++) {
    const prev = ordered[i - 1];
    const current = ordered[i];
    const prevYear = Number(prev.filing.financial_year?.slice(0, 4));
    const year = Number(current.filing.financial_year?.slice(0, 4));
    const baseline = prev.accounts?.profit.normalizedInr;
    const profit = current.accounts?.profit.normalizedInr;
    // Sign changes are described by the financial analysis without a percentage.
    if (year !== prevYear + 1 || baseline === undefined || profit === undefined ||
      baseline === 0 || profit === 0 || Math.sign(baseline) !== Math.sign(profit) ||
      !Number.isSafeInteger(profit - baseline)) continue;
    const change = (profit - baseline) / Math.abs(baseline) * 100;
    if (Math.abs(change) < 90) continue;
    issues.push({
      id: `profit-movement:${current.filing.financial_year}`, severity: "warning",
      description: `Reported profit moved by ${change.toFixed(1)}% of the prior absolute profit in FY ${current.filing.financial_year}.`,
      affectedFilingIds: [prev.filing.id, current.filing.id],
      sourceIndices: [prev.ref.index, current.ref.index],
      recommendedTreatment: "Verify the reported profit values and units; retain them unchanged.",
      affectsFinancialCalculations: false,
    });
  }

  const registrations = unique.filter((r) => r.filing.form === "Loan registered");
  const repayments = unique.filter((r) => r.filing.form === "Loan repaid");
  for (const repayment of repayments) {
    for (const registration of registrations) {
      const a = repayment.filing;
      const b = registration.filing;
      if (a.form !== "Loan repaid" || b.form !== "Loan registered" ||
        a.lender !== b.lender || a.amount_inr !== b.amount_inr ||
        repayment.filedDate >= registration.filedDate) continue;
      issues.push({
        id: `loan-chronology:${repayment.ref.index}:${registration.ref.index}`, severity: "warning",
        description: `Repayment ${a.id} was filed before registration ${b.id} with the same lender and amount. The loan link is unconfirmed.`,
        affectedFilingIds: [a.id, b.id], sourceIndices: [repayment.ref.index, registration.ref.index],
        recommendedTreatment: "Verify the relationship and filing dates; preserve both dates.",
        affectsFinancialCalculations: false,
      });
    }
  }
  return issues;
}
