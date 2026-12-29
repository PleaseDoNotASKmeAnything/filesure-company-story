import { describe, expect, it } from "vitest";
import { normalizeDate } from "../../src/domain/dates";

describe("normalizeDate", () => {
  it.each([
    ["2019-10-29", "2019-10-29"], ["29/10/2019", "2019-10-29"],
    ["2020-02-29", "2020-02-29"], ["13/01/2020", "2020-01-13"],
    ["01/01/2020", "2020-01-01"],
  ])("normalizes %s", (input, expected) => {
    expect(normalizeDate(input)).toEqual({ ok: true, value: expected });
  });

  it.each(["01/02/2020", "02/13/2020", "2021-02-29", "31/04/2020",
    "2020-13-01", "2020-1-01", "2020-01-01T00:00:00Z", "", "0000-01-01",
  ])("rejects %s", (input) => {
    expect(normalizeDate(input).ok).toBe(false);
  });
});
