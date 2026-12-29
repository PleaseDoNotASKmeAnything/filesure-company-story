import type { Filing } from "./schemas";

export type FinancialUnit = "rupees" | "lakhs" | "crores";

export type Result<T> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: string };

export interface SourceRef {
  readonly index: number;
  readonly filingId: string | null;
}

export interface SourceRecord {
  readonly ref: SourceRef;
  readonly raw: unknown;
}

export interface QualityIssue {
  readonly id: string;
  readonly severity: "warning" | "error";
  readonly description: string;
  readonly affectedFilingIds: readonly string[];
  readonly sourceIndices: readonly number[];
  readonly recommendedTreatment: string;
  readonly affectsFinancialCalculations: boolean;
}

export interface MoneyValue {
  readonly originalValue: number;
  readonly originalUnit: FinancialUnit;
  readonly normalizedInr: number;
}

export interface NormalizedFiling {
  readonly ref: SourceRef;
  readonly filing: Filing;
  readonly filedDate: string;
  readonly accounts?: {
    readonly revenue: MoneyValue;
    readonly profit: MoneyValue;
  };
  readonly amounts?: Readonly<Partial<Record<"capital_inr" | "raised_inr" | "amount_inr", MoneyValue>>>;
}
