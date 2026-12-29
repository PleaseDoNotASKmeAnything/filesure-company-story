import { describe, expect, it } from "vitest";
import { detectDuplicates } from "../../src/domain/duplicates";
import { account, normalized } from "../fixtures/records";

describe("detectDuplicates", () => {
  it("merges equivalent same-ID occurrences after date normalization", () => {
    const records = normalized([
      account({ filed: "29/10/2019" }),
      account({ filed: "2019-10-29" }),
    ]);
    const result = detectDuplicates(records);
    expect(result.unique).toHaveLength(1);
    expect(result.duplicates[0].duplicates[0].index).toBe(1);
    expect(result.issues[0].id).toBe("duplicate:A1");
    expect(records).toHaveLength(2);
  });

  it("excludes conflicting IDs and keeps distinct IDs for revision selection", () => {
    const result = detectDuplicates(normalized([
      account(), account({ revenue: 11 }), account({ id: "A2", note: "Revised" }),
    ]));
    expect(result.unique.map((r) => r.filing.id)).toEqual(["A2"]);
    expect(result.issues[0].severity).toBe("error");
    expect(result.issues[0].sourceIndices).toEqual([0, 1]);
  });

  it("compares content independent of object key order", () => {
    const first = account();
    const second = Object.fromEntries(Object.entries(first).reverse());
    expect(detectDuplicates(normalized([first, second])).unique).toHaveLength(1);
  });
});
