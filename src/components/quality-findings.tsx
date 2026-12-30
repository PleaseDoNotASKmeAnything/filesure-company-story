import { Fragment } from "react";
import { ChevronDown } from "lucide-react";
import type { Anomaly } from "@/domain/quality/anomalies";
import type { SourceRef } from "@/domain/types";
import { formatYear } from "@/lib/format";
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

function Finding({ finding, sources }: { finding: Anomaly; sources: readonly SourceRef[] }) {
  return <details className="quality-item">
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
  </details>;
}

export function QualityFindings({ findings, sources }: { findings: readonly Anomaly[]; sources: readonly SourceRef[] }) {
  if (!findings.length) return <p className="empty-copy">No quality findings available.</p>;
  return <div className="quality-findings">
    <p className="quality-intro">Confirmed conditions describe the filing data. Unverified observations warrant review and may be valid.</p>
    <fieldset className="quality-filter-picker">
      <legend>Filter quality findings</legend>
      <div className="quality-filter-options">{filters.map((item) => <Fragment key={item.value}>
        <input type="radio" name="quality-filter" id={`quality-filter-${item.value}`}
          value={item.value} defaultChecked={item.value === "all"} />
        <label htmlFor={`quality-filter-${item.value}`}>{item.label}</label>
      </Fragment>)}</div>
    </fieldset>
    {filters.map(({ value, label }) => {
      const shown = value === "all" ? findings : findings.filter((finding) => finding.classification === value);
      const initial = value === "all" ? shown.slice(0, 5) : shown;
      const remaining = value === "all" ? shown.slice(5) : [];
      return <div className="quality-view" data-category={value} key={value}>
        <p className="quality-count">{shown.length} {value === "all" ? "findings" : `${label.toLowerCase()} findings`}</p>
        {shown.length === 0 && <p className="empty-copy">No findings in this category.</p>}
        {initial.map((finding) => <Finding key={finding.id} finding={finding} sources={sources} />)}
        {remaining.length > 0 && <details className="quality-more">
          <summary><span className="quality-more-closed">Show all {shown.length} findings</span>
            <span className="quality-more-open">Show fewer findings</span><ChevronDown size={15} aria-hidden="true" /></summary>
          {remaining.map((finding) => <Finding key={finding.id} finding={finding} sources={sources} />)}
        </details>}
      </div>;
    })}
  </div>;
}
