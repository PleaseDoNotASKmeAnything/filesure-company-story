import type { Filing } from "./schemas";
import type { NormalizedFiling } from "./types";

export interface TimelineEvent {
  /** Calendar filing date from the source's filed field. */
  readonly eventDate: string;
  readonly title: string;
  readonly description: string;
  readonly filingId: string;
  readonly filingType: Filing["form"];
  readonly financialYear: string | null;
  readonly sourceIndex: number;
  readonly sourceValues: Readonly<Record<string, unknown>>;
}

function describe(filing: Filing): Pick<TimelineEvent, "title" | "description" | "sourceValues"> {
  const base = { filed: filing.filed, financial_year: filing.financial_year };
  switch (filing.form) {
    case "Incorporation":
      return { title: "Incorporation filed",
        description: "The incorporation filing lists the initial directors and capital.",
        sourceValues: { ...base, directors: [...filing.directors], capital_inr: filing.capital_inr } };
    case "Accounts": {
      const revised = typeof filing.note === "string" && filing.note.trim().toLowerCase() === "revised";
      return { title: revised ? "Revised accounts filed" : "Accounts filed",
        description: `${revised ? "Revised accounts" : "Accounts"} were filed for FY ${filing.financial_year}.`,
        sourceValues: { ...base, unit: filing.unit, revenue: filing.revenue, profit: filing.profit,
          ...(filing.note === undefined ? {} : { note: filing.note }) } };
    }
    case "Annual return":
      return { title: "Annual return filed",
        description: `The FY ${filing.financial_year} return reports ${filing.shareholders} shareholders.`,
        sourceValues: { ...base, shareholders: filing.shareholders } };
    case "Share allotment":
      return { title: "Share allotment filed",
        description: `The filing reports ${filing.shares} shares allotted and ₹${filing.raised_inr.toLocaleString("en-IN")} raised.`,
        sourceValues: { ...base, shares: filing.shares, raised_inr: filing.raised_inr } };
    case "Loan registered":
    case "Loan repaid": {
      const registered = filing.form === "Loan registered";
      return { title: registered ? "Loan registration filed" : "Loan repayment filed",
        description: `The filing reports ₹${filing.amount_inr.toLocaleString("en-IN")} ${registered ? "registered with" : "repaid to"} ${filing.lender}.`,
        sourceValues: { ...base, lender: filing.lender, amount_inr: filing.amount_inr } };
    }
    case "Director joined":
    case "Director left": {
      const joined = filing.form === "Director joined";
      return { title: joined ? "Director appointment filed" : "Director departure filed",
        description: `The filing records ${filing.name} as having ${joined ? "joined" : "left"} the board.`,
        sourceValues: { ...base, name: filing.name } };
    }
  }
}

/** Pass deduplicated, validated records. Superseded accounts remain timeline events. */
export function generateTimeline(records: readonly NormalizedFiling[]): TimelineEvent[] {
  return records.map(({ filing, filedDate, ref }) => ({
    eventDate: filedDate, filingId: filing.id, filingType: filing.form,
    financialYear: filing.financial_year, sourceIndex: ref.index, ...describe(filing),
  })).sort((a, b) => a.eventDate.localeCompare(b.eventDate) || a.sourceIndex - b.sourceIndex);
}
