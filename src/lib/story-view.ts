import { processDataset } from "@/domain/process-dataset";
import filings from "../../input/filings.json";

export function getStoryView(input: unknown = filings) {
  const story = processDataset(input);
  const incorporation = story.unique.find((r) => r.filing.form === "Incorporation");
  const initial = incorporation?.filing.form === "Incorporation" ? incorporation.filing : null;
  const annual = story.financialAnalysis.annual;
  const latest = [...annual].reverse().find((point) => point.status === "reported") ?? null;
  const firstYear = annual[0]?.financialYear ?? null;
  const lastYear = annual[annual.length - 1]?.financialYear ?? null;
  const people = story.timeline.filter((event) =>
    event.filingType === "Director joined" || event.filingType === "Director left");
  const returns = story.timeline.filter((event) => event.filingType === "Annual return");
  const normalizedByIndex = new Map(story.normalized.map((record) => [record.ref.index, record]));
  const primaryIndices = new Set(story.primaryAccounts.map((record) => record.ref.index));
  const supersededIndices = new Set(story.revisionHistory.flatMap((revision) =>
    revision.superseded.map((ref) => ref.index)));
  const duplicateIndices = new Set(story.duplicateGroups.flatMap((group) =>
    group.duplicates.map((ref) => ref.index)));
  const sources = story.sources.map((source) => {
    const normalized = normalizedByIndex.get(source.ref.index);
    const primary = primaryIndices.has(source.ref.index);
    const superseded = supersededIndices.has(source.ref.index);
    return {
      ...source,
      normalizedDate: normalized?.filedDate ?? null,
      form: normalized?.filing.form ?? null,
      accounts: normalized?.accounts ?? null,
      status: primary ? "Primary accounts" : superseded ? "Superseded accounts"
        : duplicateIndices.has(source.ref.index)
          ? "Duplicate occurrence" : null,
    };
  });
  const priority = ["loan-chronology", "missing-accounts", "duplicate", "revision", "revenue-movement",
    "profit-movement", "mixed-units", "date-format"];
  const anomalies = [...story.anomalies].sort((a, b) => {
    const rank = (id: string) => {
      const index = priority.indexOf(id.split(":")[0]);
      return index < 0 ? priority.length : index;
    };
    return rank(a.id) - rank(b.id);
  });
  const observationRank = (kind: string) => {
    const order = ["unusual-revenue-movement", "loss-to-profit", "loss-making", "revenue-contraction", "revenue-growth"];
    return order.indexOf(kind);
  };
  const observations = [...story.financialObservations].sort((a, b) =>
    observationRank(a.kind) - observationRank(b.kind) || b.financialYear.localeCompare(a.financialYear));
  return {
    ...story, sources, anomalies, observations, latest, firstYear, lastYear, people, returns,
    incorporationFiledDate: incorporation?.filedDate ?? null,
    incorporationSource: incorporation?.ref ?? null,
    initialDirectors: initial?.directors ?? [],
    initialCapital: incorporation?.amounts?.capital_inr?.normalizedInr ?? null,
    distinctCount: new Set(story.sources.map((source) => source.ref.filingId).filter(Boolean)).size,
  };
}

export type StoryView = ReturnType<typeof getStoryView>;
export type ViewSource = StoryView["sources"][number];
