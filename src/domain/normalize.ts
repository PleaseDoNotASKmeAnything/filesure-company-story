import { normalizeDate } from "./dates";
import { normalizeMoney } from "./money";
import type { ValidatedRecord } from "./schemas";
import type { MoneyValue, NormalizedFiling, QualityIssue } from "./types";

export function normalizeRecords(records: readonly ValidatedRecord[]) {
  const normalized: NormalizedFiling[] = [];
  const issues: QualityIssue[] = [];
  for (const { source, filing } of records) {
    const { ref } = source;
    const date = normalizeDate(filing.filed);
    if (!date.ok) {
      issues.push({
        id: `date:${ref.index}`, severity: "error",
        description: `Invalid filing date "${filing.filed}": ${date.error}`,
        affectedFilingIds: [filing.id], sourceIndices: [ref.index],
        recommendedTreatment: "Retain the source and verify the date before use.",
        affectsFinancialCalculations: true,
      });
      continue;
    }
    if (filing.form === "Accounts") {
      const revenue = normalizeMoney(filing.revenue, filing.unit);
      const profit = normalizeMoney(filing.profit, filing.unit);
      if (!revenue.ok || !profit.ok) {
        issues.push({
          id: `money:${ref.index}`, severity: "error",
          description: `Unable to normalize accounts for ${filing.id}.`,
          affectedFilingIds: [filing.id], sourceIndices: [ref.index],
          recommendedTreatment: "Verify the reported unit, precision and amount.",
          affectsFinancialCalculations: true,
        });
        continue;
      }
      normalized.push({ ref, filing, filedDate: date.value,
        accounts: { revenue: revenue.value, profit: profit.value } });
    } else if (filing.form === "Incorporation" || filing.form === "Share allotment" ||
      filing.form === "Loan registered" || filing.form === "Loan repaid") {
      const field = filing.form === "Incorporation" ? "capital_inr"
        : filing.form === "Share allotment" ? "raised_inr" : "amount_inr";
      const value = filing.form === "Incorporation" ? filing.capital_inr
        : filing.form === "Share allotment" ? filing.raised_inr : filing.amount_inr;
      const money = normalizeMoney(value, "rupees");
      if (!money.ok) {
        issues.push({
          id: `money:${ref.index}`, severity: "error",
          description: `Invalid INR amount for ${filing.id}: ${money.error}`,
          affectedFilingIds: [filing.id], sourceIndices: [ref.index],
          recommendedTreatment: "Verify the reported amount before use.",
          affectsFinancialCalculations: true,
        });
        continue;
      }
      const amounts: Partial<Record<typeof field, MoneyValue>> = { [field]: money.value };
      normalized.push({ ref, filing, filedDate: date.value, amounts });
    } else {
      normalized.push({ ref, filing, filedDate: date.value });
    }
  }
  return { normalized, issues };
}
