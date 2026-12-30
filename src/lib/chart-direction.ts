export type TrendDirection = "increase" | "decrease" | "steady";

// Fixed colours keep the meaning of movement consistent in both themes.
export const trendColors: Record<TrendDirection, string> = {
  increase: "#15966b",
  decrease: "#dc5059",
  steady: "#887694",
};

export function trendDirection(previous: number | null, current: number): TrendDirection {
  if (previous === null || current === previous) return "steady";
  return current > previous ? "increase" : "decrease";
}
