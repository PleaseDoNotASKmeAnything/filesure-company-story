import { describe, expect, it } from "vitest";
import { selectRevisedFilings } from "../../src/domain/revisions";
import { account, normalized } from "../fixtures/records";

describe("selectRevisedFilings", () => {
  it("selects an explicit later revision and records the original", () => {
    const result = selectRevisedFilings(normalized([
      account(), account({ id: "A2", filed: "2022-01-01", note: "Revised", revenue: 12 }),
    ]));
    expect(result.primary.map((r) => r.filing.id)).toEqual(["A2"]);
    expect(result.history[0]).toMatchObject({
      financialYear: "2020-21", selected: { filingId: "A2" },
      superseded: [{ filingId: "A1" }],
    });
    expect(result.history[0].reason).toContain("Revised");
    expect(result.issues[0].id).toBe("revision:2020-21");
  });

  it.each([
    [account(), account({ id: "A2", filed: "2022-01-01" })],
    [account(), account({ id: "A2", note: "Revised" })],
    [account({ note: "Revised" }), account({ id: "A2", filed: "2022-01-01", note: "Revised" })],
  ])("does not guess between ambiguous versions", (...records) => {
    const result = selectRevisedFilings(normalized(records));
    expect(result.primary).toHaveLength(0);
    expect(result.issues[0].id).toBe("version-conflict:2020-21");
  });

  it("keeps independent years and ignores other forms", () => {
    const result = selectRevisedFilings(normalized([
      account(), account({ id: "A2", financial_year: "2019-20" }),
      { id: "R1", form: "Annual return", filed: "2021-01-01",
        financial_year: "2019-20", shareholders: 2 },
    ]));
    expect(result.primary.map((r) => r.filing.id)).toEqual(["A2", "A1"]);
    expect(result.history).toEqual([]);
  });
});
