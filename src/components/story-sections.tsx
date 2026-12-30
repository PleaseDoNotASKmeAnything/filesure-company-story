import { Activity, ArrowDownRight, ArrowUpRight, ChevronDown, FileText } from "lucide-react";
import type { StoryView } from "@/lib/story-view";
import { formatCompactInr, formatDate, formatInr, formatPercent, formatYear } from "@/lib/format";
import { FinancialChart } from "./financial-chart";
import { RevealList } from "./reveal-list";
import { PeopleList, SourceRegister, TimelineList } from "./record-lists";
import { SourceButton } from "./source-provider";
import { QualityFindings } from "./quality-findings";
import { Card } from "./ui/card";

function SourceList({ sources, label = "Source" }: { sources: readonly { index: number; filingId: string | null }[]; label?: string }) {
  if (!sources.length) return null;
  return <span className="source-list"><span className="source-label">{label}</span>{sources.map((source) =>
    <SourceButton key={source.index} index={source.index} id={source.filingId} />)}</span>;
}

export function Overview({ story }: { story: StoryView }) {
  const latest = story.latest;
  const growth = latest?.comparison?.revenueGrowthPct ?? null;
  const source = latest?.sources ?? [];
  const flaggedGrowth = latest && story.anomalies.some((finding) =>
    finding.id === `revenue-movement:${latest.financialYear}`);
  const metrics = [
    { label: "Revenue", value: formatCompactInr(latest?.revenueInr), note: latest ? formatInr(latest.revenueInr) : "Reported revenue", sources: source },
    { label: "Profit / loss", value: formatCompactInr(latest?.profitInr), note: latest ? formatInr(latest.profitInr) : "Reported profit", sources: source },
    { label: "Profit margin", value: formatPercent(latest?.profitMarginPct), note: "Profit as a share of revenue", sources: source },
    { label: "Revenue growth", value: growth === null ? "Not available" : `${growth > 0 ? "+" : ""}${formatPercent(growth)}`,
      note: latest?.comparison ? `vs FY ${formatYear(latest.comparison.previousYear)}` : "No prior-year comparison",
      sources: latest?.comparison?.sources ?? [], warning: flaggedGrowth },
  ];
  return <section id="overview" className="overview-section">
    <div className="breadcrumb"><span>Company research</span><span aria-hidden="true">/</span><strong>Company story</strong></div>
    <div className="hero-heading">
      <div>
        <div className="eyebrow hero-eyebrow"><span className="eyebrow-line" /> Company story</div>
        <h1 className={story.company && story.company.length > 90 ? "long-company-name" : undefined}>
          {story.company ?? "Company unavailable"}
        </h1>
        {story.company && story.company.length > 90 && <details className="company-name-details">
          <summary>View full company name</summary><p>{story.company}</p>
        </details>}
        <p className="hero-description">A filing-based view of financial performance and corporate history.</p>
      </div>
      <a className="outline-action" href="#sources"><FileText size={16} aria-hidden="true" /> Source filings <ArrowUpRight size={15} aria-hidden="true" /></a>
    </div>
    <div className="profile-meta">
      <div><span>Incorporated</span><strong>{formatDate(story.incorporationDate)}</strong>
        {story.incorporationSource && <SourceButton index={story.incorporationSource.index} id={story.incorporationSource.filingId} />}</div>
      <div><span>Reporting period</span><strong>{story.firstYear && story.lastYear
        ? `${formatYear(story.firstYear)} to ${formatYear(story.lastYear)}` : "Not available"}</strong></div>
      <div><span>Filings</span><strong>{story.distinctCount} distinct</strong><span className="meta-muted">({story.sources.length} records)</span></div>
    </div>
    <StoryBrief story={story} />
    <div className="metric-heading"><span className="eyebrow">Key financials</span>
      <span>{latest ? `Latest reported · FY ${formatYear(latest.financialYear)}` : "No reported accounts"}</span></div>
    <Card className="metric-strip">
      {metrics.map((metric) => <div className="metric-cell" key={metric.label}>
        <div className="metric-label">{metric.label}</div>
        <div className="metric-value">{metric.value}</div>
        <div className="metric-note">{metric.note}</div>
        {"warning" in metric && metric.warning && <div className="metric-warning">Unusual reported movement</div>}
        <SourceList sources={metric.sources} />
      </div>)}
    </Card>
    <p className="dataset-note">Fictional company dataset · Figures reflect the supplied filings.</p>
  </section>;
}

function StoryBrief({ story }: { story: StoryView }) {
  const latestMovement = story.observations.find((item) =>
    item.financialYear === story.latest?.financialYear &&
    (item.kind === "unusual-revenue-movement" || item.kind === "revenue-growth" || item.kind === "revenue-contraction"));
  const turnaround = story.observations.find((item) => item.kind === "loss-to-profit");
  const gap = story.financialAnalysis.annual.find((point) => point.status === "missing");
  const previous = story.financialAnalysis.annual.find((point) =>
    point.financialYear === story.latest?.comparison?.previousYear);
  const movementAmounts = latestMovement && previous?.revenueInr != null && story.latest?.revenueInr != null
    ? `${formatInr(previous.revenueInr)} → ${formatInr(story.latest.revenueInr)}` : null;
  const items = [
    ...(latestMovement ? [{ label: "Latest movement", text: latestMovement.text, sources: latestMovement.sources,
      amounts: movementAmounts }] : []),
    ...(turnaround ? [{ label: "Profit history", text: turnaround.text, sources: turnaround.sources }] : []),
    ...(gap ? [{ label: "Coverage gap", text: `No accounts were supplied for FY ${formatYear(gap.financialYear)}. No values are estimated.`, sources: gap.coverageSources ?? [], adjacent: true }] : []),
  ];
  if (!items.length) return null;
  return <section className="story-brief" aria-labelledby="brief-heading">
    <div className="brief-heading"><p className="eyebrow">Executive summary</p><h2 id="brief-heading">Story at a glance</h2></div>
    <div className="brief-items">{items.map((item) => <div className="brief-item" key={item.label}>
      <strong>{item.label}</strong><p>{item.text.replace(/\b\d{4}-\d{2}\b/g, formatYear)}</p>
      {"amounts" in item && item.amounts && <p className="brief-amounts">{item.amounts}</p>}
      <SourceList sources={item.sources} label={"adjacent" in item ? "Adjacent filings" : "Source"} />
    </div>)}</div>
  </section>;
}

export function FinancialSection({ story }: { story: StoryView }) {
  return <section id="financials" className="story-section">
    <div className="section-heading">
      <div><p className="eyebrow">Financial analysis</p><h2>Financial performance</h2></div>
      <p>Annual accounts · INR</p>
    </div>
    {!story.financialAnalysis.annual.some((point) => point.status === "reported") &&
      <div className="panel empty-state">No financial data available.</div>}
    {story.financialAnalysis.annual.length > 0 && <>
    <div className="chart-grid">
      <article className="panel chart-panel">
        <div className="panel-heading"><div><h3>Revenue</h3><p>Reported annual revenue · INR</p></div><span className="chart-key"><i /> Revenue</span></div>
        <FinancialChart data={story.financialAnalysis.annual} metric="revenueInr" />
      </article>
      <article className="panel chart-panel">
        <div className="panel-heading"><div><h3>Profit &amp; loss</h3><p>Reported annual profit or loss · INR</p></div>
          <span className="chart-key"><i className="profit-key" /> Profit / loss</span></div>
        <FinancialChart data={story.financialAnalysis.annual} metric="profitInr" />
        <p className="chart-legend-note"><i /> Below zero indicates a reported loss</p>
      </article>
    </div>
    {story.financialAnalysis.missingYears.length > 0 && <p className="chart-note">
      <span className="note-dot" /> No accounts in the dataset for FY {story.financialAnalysis.missingYears.map(formatYear).join(", ")}. Gaps are not interpolated.
    </p>}
    <details className="annual-details panel">
      <summary><span>View annual figures and sources</span><ChevronDown size={17} aria-hidden="true" /></summary>
      <div className="table-scroll"><table>
        <caption>Annual figures in INR. Scroll the table horizontally on smaller screens.</caption>
        <thead><tr><th scope="col">Financial year</th><th scope="col">Revenue</th><th scope="col">Profit / loss</th><th scope="col">Margin</th><th scope="col">Revenue change</th><th scope="col">Source</th></tr></thead>
        <tbody>{story.financialAnalysis.annual.map((point) => <tr key={point.financialYear}>
          <th scope="row">FY {formatYear(point.financialYear)}</th>
          <td>{point.status === "reported" ? formatInr(point.revenueInr) : point.status === "missing" ? "Missing" : "Unavailable"}</td>
          <td>{point.status === "missing" ? "Missing" : formatInr(point.profitInr)}</td><td>{formatPercent(point.profitMarginPct)}</td>
          <td>{formatPercent(point.comparison?.revenueGrowthPct)}</td>
          <td>{point.sources.length ? <SourceList sources={point.sources} /> : "No filing"}</td>
        </tr>)}</tbody>
      </table></div>
    </details>
    </>}
    <div className="insights-panel panel">
      <div className="panel-heading"><div><p className="eyebrow">From the filings</p><h3>Financial insights</h3></div></div>
      <div className="insight-list">
        {story.observations.length === 0 && <p className="empty-copy">No financial insights available.</p>}
        <RevealList initial={4} noun="insights">
          {story.observations.map((observation) => <div className="insight-row" key={observation.id}>
            <span className={`insight-marker ${observation.kind === "loss-making" || observation.kind === "revenue-contraction" || observation.kind === "unusual-revenue-movement" ? "negative" : ""}`}>
              {observation.kind === "unusual-revenue-movement" ? <Activity size={16} aria-hidden="true" />
                : observation.kind === "revenue-contraction" || observation.kind === "loss-making"
                ? <ArrowDownRight size={16} aria-hidden="true" /> : <ArrowUpRight size={16} aria-hidden="true" />}
            </span>
            <div><p>{observation.text}</p><SourceList sources={observation.sources} /></div>
          </div>)}
        </RevealList>
      </div>
    </div>
  </section>;
}

export function TimelineSection({ story }: { story: StoryView }) {
  return <section id="timeline" className="story-section">
    <div className="section-heading"><div><p className="eyebrow">Corporate history</p><h2>Company timeline</h2></div>
      <p>Ordered by filing date</p></div>
    <div className="timeline-grid">
      <div className="panel timeline-panel">
        <div className="panel-heading"><div><h3>Filing timeline</h3><p>Expand an event to inspect its source.</p></div>
          <span className="count-pill">{story.timeline.length} events</span></div>
        <TimelineList events={story.timeline} />
      </div>
      <div className="people-stack">
        <article className="panel people-panel">
          <div className="panel-heading"><div><p className="eyebrow">Governance</p><h3>Directors</h3></div></div>
          <div className="people-row"><div><strong>Initial directors</strong><p>{story.initialDirectors.join(", ") || "Not available"}</p></div>
            {story.incorporationSource && <SourceButton index={story.incorporationSource.index} id={story.incorporationSource.filingId} />}</div>
          <PeopleList events={story.people} kind="directors" />
        </article>
        <article className="panel people-panel">
          <div className="panel-heading"><div><p className="eyebrow">Ownership</p><h3>Shareholder counts</h3><p>As reported in annual returns</p></div></div>
          <PeopleList events={story.returns} kind="returns" />
          <p className="panel-footnote">Counts are shown only for years with a supplied annual return.</p>
        </article>
      </div>
    </div>
  </section>;
}

export function QualitySection({ story }: { story: StoryView }) {
  return <section id="quality" className="story-section">
    <div className="section-heading"><div><p className="eyebrow">Review &amp; provenance</p><h2>Data quality</h2></div>
      <p>{story.anomalies.length} findings</p></div>
    <div className="panel quality-panel">
      <QualityFindings findings={story.anomalies} sources={story.sources.map((source) => source.ref)} />
    </div>
  </section>;
}

export function SourcesSection({ story }: { story: StoryView }) {
  return <section id="sources" className="story-section">
    <div className="section-heading"><div><p className="eyebrow">Source records</p><h2>Filing register</h2></div>
      <p>{story.sources.length} original occurrences</p></div>
    <SourceRegister sources={story.sources} />
  </section>;
}

export function StoryError() {
  return <main className="page-shell error-state" role="alert">
    <h1>Unable to load company filings</h1>
    <p>The supplied dataset could not be validated. Check the source data and try again.</p>
  </main>;
}
