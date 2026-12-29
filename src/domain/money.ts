import type { FinancialUnit, MoneyValue, Result } from "./types";

const scales: Record<FinancialUnit, number> = { rupees: 0, lakhs: 5, crores: 7 };

/** Convert the decimal representation exactly to whole rupees. */
export function normalizeMoney(
  originalValue: number, originalUnit: FinancialUnit,
): Result<MoneyValue> {
  if (!Number.isFinite(originalValue) || !Object.hasOwn(scales, originalUnit)) {
    return { ok: false, error: "Invalid amount or financial unit." };
  }
  const match = Math.abs(originalValue).toString().match(/^(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/i);
  if (!match) return { ok: false, error: "Invalid decimal amount." };
  const fraction = match[2] ?? "";
  const exponent = Number(match[3] ?? 0) - fraction.length + scales[originalUnit];
  let rupees = BigInt(match[1] + fraction);
  if (exponent >= 0) {
    rupees *= 10n ** BigInt(exponent);
  } else {
    const divisor = 10n ** BigInt(-exponent);
    if (rupees % divisor !== 0n) {
      return { ok: false, error: "Amount contains fractional rupees." };
    }
    rupees /= divisor;
  }
  if (originalValue < 0) rupees = -rupees;
  const normalizedInr = Number(rupees);
  if (!Number.isSafeInteger(normalizedInr)) {
    return { ok: false, error: "Amount exceeds the safe integer INR range." };
  }
  return { ok: true, value: { originalValue, originalUnit, normalizedInr } };
}
