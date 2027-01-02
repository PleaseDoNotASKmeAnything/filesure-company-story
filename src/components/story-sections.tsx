import { ArrowUpRight, FileText } from "lucide-react";
import type { StoryView } from "@/lib/story-view";
import { buildStoryHighlights } from "@/lib/story-highlights";
import { formatCompactInr, formatDate, formatInr, formatPercent, formatYear } from "@/lib/format";
import { FinancialChart } from "./financial-chart";
import { AnnualFigures, FinancialInsights } from "./financial-explorer";
import { PeopleList, SourceRegister } from "./record-lists";
import { CorporateTimeline } from "./corporate-timeline";
import { SourceButton } from "./source-provider";
import { QualityFindings } from "./quality-findings";
import { Card } from "./ui/card";
import { StoryCarousel } from "./story-carousel";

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
    { label: "Revenue", value: formatCompactInr(latest?.revenueInr), note: null, sources: source },
    { label: "Profit / loss", value: formatCompactInr(latest?.profitInr), note: null, sources: source },
    { label: "Profit margin", value: formatPercent(latest?.profitMarginPct), note: "Profit as a share of revenue", sources: source },
    { label: "Revenue growth", value: growth === null ? "Not available" : `${growth > 0 ? "+" : ""}${formatPercent(growth)}`,
      note: latest?.comparison ? `vs FY ${formatYear(latest.comparison.previousYear)}` : "No prior-year comparison",
      sources: latest?.comparison?.sources ?? [], warning: flaggedGrowth },
  ];
  return <section id="overview" className="overview-section">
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
      <div><span>Incorporation filing date</span><strong>{formatDate(story.incorporationFiledDate)}</strong>
        {story.incorporationSource && <SourceButton index={story.incorporationSource.index} id={story.incorporationSource.filingId} />}</div>
      <div><span>Initial share capital</span><strong>{formatInr(story.initialCapital)}</strong>
        {story.incorporationSource && story.initialCapital !== null &&
          <SourceButton index={story.incorporationSource.index} id={story.incorporationSource.filingId} />}</div>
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
        {metric.note && <div className="metric-note">{metric.note}</div>}
        {"warning" in metric && metric.warning && <div className="metric-warning">Unusual reported movement</div>}
        <SourceList sources={metric.sources} />
      </div>)}
    </Card>
    <p className="dataset-note">Fictional company dataset · Figures reflect the supplied filings.</p>
  </section>;
}

function StoryBrief({ story }: { story: StoryView }) {
  const highlights = buildStoryHighlights(story);
  if (!highlights.length) return null;
  const slides = highlights.map((item) => ({ title: item.title, content: <>
    <div className="brief-slide-layout">
      <div className="brief-narrative">{item.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
      {item.facts.length > 0 && <dl className="brief-facts">{item.facts.map((fact) => <div key={fact.label}>
        <dt>{fact.label}</dt><dd>{fact.value}</dd>
      </div>)}</dl>}
    </div>
    <SourceList sources={item.sources} label={item.sourceLabel} />
  </> }));
  return <section className="story-brief" aria-labelledby="brief-heading">
    <div className="brief-heading"><h2 id="brief-heading">Story at a glance</h2></div>
    <StoryCarousel slides={slides} />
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
        <div className="panel-heading"><div><h3>Revenue</h3><p>Reported annual revenue · INR</p></div></div>
        <FinancialChart data={story.financialAnalysis.annual} metric="revenueInr" />
      </article>
      <article className="panel chart-panel">
        <div className="panel-heading"><div><h3>Profit &amp; loss</h3><p>Reported annual profit or loss · INR</p></div>
          </div>
        <FinancialChart data={story.financialAnalysis.annual} metric="profitInr" />
          <p className="chart-legend-note">Below zero indicates a reported loss</p>
      </article>
    </div>
    {story.financialAnalysis.missingYears.length > 0 && <p className="chart-note">
      <span className="note-dot" /> No accounts in the dataset for FY {story.financialAnalysis.missingYears.map(formatYear).join(", ")}. Gaps are not interpolated.
    </p>}
    <FinancialInsights observations={story.observations} />
    <AnnualFigures data={story.financialAnalysis.annual} />
    </>}
  </section>;
}

export function TimelineSection({ story }: { story: StoryView }) {
  return <section id="timeline" className="story-section">
    <div className="section-heading"><div><p className="eyebrow">Corporate history</p><h2>Company timeline</h2></div>
      <p>Ordered by filing date</p></div>
    <CorporateTimeline events={story.timeline} />
    <div className="timeline-people-grid">
        <article className="panel people-panel">
          <div className="panel-heading"><div><p className="eyebrow">Governance</p><h3>Directors</h3></div></div>
          <div className="people-row"><div><strong>Initial directors</strong><p>{story.initialDirectors.join(", ") || "Not available"}</p></div>
            {story.incorporationSource && <SourceButton index={story.incorporationSource.index} id={story.incorporationSource.filingId} />}</div>
          <PeopleList events={story.people} kind="directors" />
        </article>
        <article className="panel people-panel">
          <div className="panel-heading"><div><p className="eyebrow">Ownership</p><h3>Shareholder counts</h3><p>As reported in annual returns</p></div></div>
          <PeopleList events={story.returns} kind="returns" />
          <p className="panel-footnote">Annual returns report counts. Individual shareholder entries and exits are not identified in the supplied filings.</p>
        </article>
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
