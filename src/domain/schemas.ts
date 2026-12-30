import { z } from "zod";
import type { QualityIssue, SourceRecord } from "./types";

const text = z.string().min(1).refine((value) => value.trim().length > 0);
const year = z.string().regex(/^\d{4}-\d{2}$/).refine((value) => {
  const start = Number(value.slice(0, 4));
  return start >= 1000 && Number(value.slice(5)) === (start + 1) % 100;
}, "Financial year must contain consecutive years");
export const isFinancialYear = (value: unknown): value is string => year.safeParse(value).success;
const amount = z.number().finite().nonnegative();
const count = z.number().int().nonnegative();
const base = { id: text, filed: text, financial_year: year.nullable() };

export const filingSchema = z.discriminatedUnion("form", [
  z.looseObject({ ...base, form: z.literal("Incorporation"),
    directors: z.array(text), capital_inr: amount }),
  z.looseObject({ ...base, form: z.literal("Accounts"), financial_year: year,
    unit: z.enum(["rupees", "lakhs", "crores"]), revenue: z.number().finite(),
    profit: z.number().finite(), note: text.optional() }),
  z.looseObject({ ...base, form: z.literal("Annual return"), financial_year: year,
    shareholders: count }),
  z.looseObject({ ...base, form: z.literal("Share allotment"),
    shares: count, raised_inr: amount }),
  z.looseObject({ ...base, form: z.literal("Loan registered"),
    lender: text, amount_inr: amount }),
  z.looseObject({ ...base, form: z.literal("Loan repaid"),
    lender: text, amount_inr: amount }),
  z.looseObject({ ...base, form: z.literal("Director joined"), name: text }),
  z.looseObject({ ...base, form: z.literal("Director left"), name: text }),
]);

const rootSchema = z.looseObject({
  company: text,
  note: text.optional(),
  filings: z.array(z.unknown()),
});

export type Filing = z.infer<typeof filingSchema>;

export interface ValidatedRecord {
  readonly source: SourceRecord;
  readonly filing: Filing;
}

function getId(raw: unknown): string | null {
  if (typeof raw !== "object" || raw === null || !("id" in raw)) return null;
  return typeof raw.id === "string" && raw.id.trim() ? raw.id : null;
}

export function validateDataset(input: unknown) {
  const root = rootSchema.safeParse(input);
  if (!root.success) {
    const issue: QualityIssue = {
      id: "schema:root", severity: "error",
      description: "Dataset must contain a company name and a filings array.",
      affectedFilingIds: [], sourceIndices: [],
      recommendedTreatment: "Correct the dataset structure before processing.",
      affectsFinancialCalculations: true,
    };
    return { company: null, sources: [] as SourceRecord[],
      records: [] as ValidatedRecord[], issues: [issue], validRoot: false };
  }

  const sources: SourceRecord[] = root.data.filings.map((raw, index) => ({
    ref: { index, filingId: getId(raw) }, raw,
  }));
  const records: ValidatedRecord[] = [];
  const issues: QualityIssue[] = [];
  for (const source of sources) {
    const parsed = filingSchema.safeParse(source.raw);
    if (parsed.success) {
      records.push({ source, filing: parsed.data });
    } else {
      const details = parsed.error.issues.map((issue) =>
        `${issue.path.join(".") || "record"}: ${issue.message}`).join("; ");
      issues.push({
        id: `schema:${source.ref.index}`, severity: "error",
        description: `Invalid filing at index ${source.ref.index}: ${details}`,
        affectedFilingIds: source.ref.filingId ? [source.ref.filingId] : [],
        sourceIndices: [source.ref.index],
        recommendedTreatment: "Retain the source and exclude this record until validated.",
        affectsFinancialCalculations: true,
      });
    }
  }
  return { company: root.data.company, sources, records, issues, validRoot: true };
}
