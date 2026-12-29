import { normalizeRecords } from "../../src/domain/normalize";
import { validateDataset } from "../../src/domain/schemas";

export function account(overrides: Record<string, unknown> = {}) {
  return {
    id: "A1", form: "Accounts", filed: "2021-10-20",
    financial_year: "2020-21", unit: "lakhs", revenue: 10, profit: -2,
    ...overrides,
  };
}

export function dataset(filings: unknown[]) {
  return { company: "Test company", filings };
}

export function normalized(filings: unknown[]) {
  const validation = validateDataset(dataset(filings));
  if (validation.issues.length) throw new Error(JSON.stringify(validation.issues));
  const result = normalizeRecords(validation.records);
  if (result.issues.length) throw new Error(JSON.stringify(result.issues));
  return result.normalized;
}
