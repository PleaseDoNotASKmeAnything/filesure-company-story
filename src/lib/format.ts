const integer = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
const decimal = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 3 });
const percent = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 1 });

export function formatInr(value: number | null | undefined): string {
  if (value == null) return "Not available";
  return `${value < 0 ? "−" : ""}₹${integer.format(Math.abs(value))}`;
}

export function formatSignedInr(value: number | null | undefined): string {
  if (value == null) return "Not available";
  return `${value > 0 ? "+" : ""}${formatInr(value)}`;
}

/** Display formatting only. The underlying metrics remain in INR. */
export function formatCompactInr(value: number | null | undefined): string {
  if (value == null) return "Not available";
  const absolute = Math.abs(value);
  const sign = value < 0 ? "−" : "";
  if (absolute >= 10000000) return `${sign}₹${decimal.format(absolute / 10000000)} cr`;
  if (absolute >= 100000) return `${sign}₹${decimal.format(absolute / 100000)} L`;
  return formatInr(value);
}

export function formatPercent(value: number | null | undefined): string {
  if (value == null) return "Not available";
  return `${value < 0 ? "−" : ""}${percent.format(Math.abs(value))}%`;
}

export function formatYear(year: string): string {
  return year.replace("-", "–");
}

export function formatDate(date: string | null | undefined): string {
  if (!date) return "Not available";
  const [year, month, day] = date.split("-").map(Number);
  if (!year || !month || !day) return date;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}
