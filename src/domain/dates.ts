import { format, isValid, parse } from "date-fns";
import type { Result } from "./types";

/** Return a calendar date without a timezone. Slash dates must be unambiguous. */
export function normalizeDate(input: string): Result<string> {
  let pattern: "yyyy-MM-dd" | "dd/MM/yyyy";
  if (/^\d{4}-\d{2}-\d{2}$/.test(input)) {
    pattern = "yyyy-MM-dd";
  } else if (/^\d{2}\/\d{2}\/\d{4}$/.test(input)) {
    const [day, month] = input.split("/").map(Number);
    if (day <= 12 && month <= 12 && day !== month) {
      return { ok: false, error: "Ambiguous slash date; supply an ISO date." };
    }
    pattern = "dd/MM/yyyy";
  } else {
    return { ok: false, error: "Unsupported date format." };
  }
  const parsed = parse(input, pattern, new Date(2000, 0, 1));
  if (!isValid(parsed) || format(parsed, pattern) !== input ||
      parsed.getFullYear() < 1000) {
    return { ok: false, error: "Invalid calendar date." };
  }
  return { ok: true, value: format(parsed, "yyyy-MM-dd") };
}
