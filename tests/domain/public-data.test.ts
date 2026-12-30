import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("public data copy", () => {
  it("matches the supplied source byte for byte", () => {
    expect(readFileSync("public/data/filings.json")).toEqual(readFileSync("input/filings.json"));
  });
});
