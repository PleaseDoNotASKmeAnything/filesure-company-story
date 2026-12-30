"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { Anomaly } from "@/domain/quality/anomalies";
import type { SourceRef } from "@/domain/types";
import { formatYear } from "@/lib/format";
import { RevealList } from "./reveal-list";
import { SourceButton } from "./source-provider";

type Classification = Anomaly["classification"];
const labels: Record<Classification, string> = {
  confirmed: "Confirmed data condition",
  unusual: "Unverified observation",
  informational: "Filing information",
};
const filters: readonly { value: Classification | "all"; label: string }[] = [
  { value: "all", label: "All findings" },
  { value: "confirmed", label: "Confirmed" },
  { value: "unusual", label: "Unverified" },
  { value: "informational", label: "Information" },
];

function findingTitle(id: string): string {
  const [kind, detail] = id.split(":");
  const titles: Record<string, string> = {
    "loan-chronology": "Loan filing chronology", "missing-accounts": "Missing accounts year",
    duplicate: "Duplicate filing", revision: "Revised accounts", "revenue-movement": "Unusual revenue movement",
    "profit-movement": "Unusual profit movement", "mixed-units": "Mixed financial units",
    "date-format": "Different date format", date: "Invalid filing date", "missing-financial": "Missing financial information",
    "id-conflict": "Conflicting filing ID", "version-conflict": "Conflicting accounts versions",
    "invalid-id-group": "Invalid filing ID group",
    "unavailable-accounts": "Accounts unavailable", "financial-range": "Financial comparison unavailable",
  };
  return `${titles[kind] ?? "Validation finding"}${detail && ["missing-accounts", "revision", "revenue-movement", "profit-movement", "unavailable-accounts", "financial-range"].includes(kind) ? ` · FY ${formatYear(detail)}` : ""}`;
}

export function QualityFindings({ findings, sources }: { findings: readonly Anomaly[]; sources: readonly SourceRef[] }) {
  const [filter, setFilter] = useState<Classification | "all">("all");
  const shown = filter === "all" ? findings : findings.filter((finding) => finding.classification === filter);
  return <>
    <p className="quality-intro">Confirmed conditions describe the filing data. Unverified observations warrant review and may be valid.</p>
    {findings.length > 0 && <div className="filter-bar" role="group" aria-label="Filter quality findings">
      {filters.map((item) => <button type="button" key={item.value} aria-pressed={filter === item.value}
        onClick={() => setFilter(item.value)}>{item.label}</button>)}
    </div>}
    {shown.length === 0 && <p className="empty-copy">No quality findings available.</p>}
    <RevealList key={filter} initial={5} noun="findings">
      {shown.map((finding) => <details className="quality-item" key={finding.id}>
        <summary>
          <span className="quality-summary">
            <span className={`quality-badge ${finding.classification}`}>{labels[finding.classification]}</span>
            <strong>{findingTitle(finding.id)}</strong>
            <span className="quality-preview">{finding.description}</span>
          </span>
          <ChevronDown size={17} className="detail-chevron" aria-hidden="true" />
        </summary>
        <div className="quality-body">
          <p><b>Why it matters</b> {finding.whyItMatters}</p>
          <p><b>Handling</b> {finding.handling}</p>
          <div className="evidence-line"><b>Evidence</b>{finding.sourceIndices.map((index) =>
            <SourceButton key={index} index={index} id={sources[index]?.filingId ?? null} />)}</div>
        </div>
      </details>)}
    </RevealList>
  </>;
}
