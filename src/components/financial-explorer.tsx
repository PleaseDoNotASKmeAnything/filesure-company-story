import { Fragment } from "react";
import { Activity, ArrowDownRight, ArrowUpRight, X } from "lucide-react";
import type { AnnualFinancials } from "@/domain/financials";
import type { StoryView } from "@/lib/story-view";
import { formatInr, formatPercent, formatSignedInr, formatYear } from "@/lib/format";
import { SourceButton } from "./source-provider";

export function AnnualFigures({ data }: { data: readonly AnnualFinancials[] }) {
  const initial = [...data].reverse().find((point) => point.status === "reported")?.financialYear ?? data[0]?.financialYear;
  return <section className="annual-section panel" aria-labelledby="annual-heading">
    <div className="annual-explorer">
      <p className="eyebrow">Annual accounts</p>
      <h3 id="annual-heading">Annual figures and sources</h3>
      {data.length === 0 ? <p className="empty-copy">No data available.</p> :
        <fieldset className="annual-year-picker">
          <legend>Financial year</legend>
          <div className="annual-year-options">
            {data.map((point) => <Fragment key={point.financialYear}>
              <input className="annual-year-radio" type="radio" name="annual-financial-year"
                id={`annual-year-${point.financialYear}`} defaultChecked={point.financialYear === initial} />
              <label className="annual-year-label" htmlFor={`annual-year-${point.financialYear}`}>FY {formatYear(point.financialYear)}</label>
              <div className="annual-result">
                {point.status !== "reported" ? <p>No data available.</p> : <>
              <h3>FY {formatYear(point.financialYear)}</h3>
              <dl className="annual-metrics">
                <div><dt>Revenue</dt><dd>{formatInr(point.revenueInr)}</dd></div>
                <div><dt>Profit / loss</dt><dd>{formatInr(point.profitInr)}</dd></div>
                <div><dt>Profit margin</dt><dd>{formatPercent(point.profitMarginPct)}</dd></div>
                <div><dt>Revenue change</dt><dd>{formatPercent(point.comparison?.revenueGrowthPct)}</dd></div>
                <div><dt>Profit change</dt><dd>{formatSignedInr(point.comparison?.profitMovementInr)}</dd></div>
              </dl>
              {point.comparison && <div className="annual-comparison">
                <span>Changes vs FY {formatYear(point.comparison.previousYear)}</span>
                <div className="source-list"><span className="source-label">Comparison filings</span>
                  {point.comparison.sources.map((source, index) => <span className="comparison-source" key={source.index}>
                    FY {formatYear(index === 0 ? point.comparison!.previousYear : point.financialYear)}
                    <SourceButton index={source.index} id={source.filingId} />
                  </span>)}
                </div>
              </div>}
              {!point.comparison && point.sources.length > 0 && <div className="source-list"><span className="source-label">Source</span>
                {point.sources.map((source) => <SourceButton key={source.index} index={source.index} id={source.filingId} />)}
              </div>}
                </>}
              </div>
            </Fragment>)}
          </div>
        </fieldset>}
    </div>
  </section>;
}

export function FinancialInsights({ observations }: { observations: StoryView["observations"] }) {
  return <div className="insights-action">
    <button type="button" className="outline-action" aria-haspopup="dialog" popoverTarget="financial-insights-popup">
      <Activity size={16} aria-hidden="true" /> Show insights
    </button>
    <div id="financial-insights-popup" popover="auto" className="insights-dialog"
      role="dialog" aria-labelledby="insights-dialog-title">
      <div className="insights-dialog-inner">
        <div className="dialog-heading">
          <div><p className="eyebrow">From the filings</p><h2 id="insights-dialog-title">Financial insights</h2></div>
          <button type="button" className="icon-button ml-auto" aria-label="Close insights"
            popoverTarget="financial-insights-popup" popoverTargetAction="hide">
            <X size={19} aria-hidden="true" />
          </button>
        </div>
        <div className="insight-list">
          {observations.length === 0 && <p className="empty-copy">No financial insights available.</p>}
          {observations.map((observation) => <div className="insight-row" key={observation.id}>
            <span className={`insight-marker ${["loss-making", "revenue-contraction", "unusual-revenue-movement"].includes(observation.kind) ? "negative" : ""}`}>
              {observation.kind === "unusual-revenue-movement" ? <Activity size={16} aria-hidden="true" />
                : observation.kind === "revenue-contraction" || observation.kind === "loss-making"
                  ? <ArrowDownRight size={16} aria-hidden="true" /> : <ArrowUpRight size={16} aria-hidden="true" />}
            </span>
            <div><p>{observation.text}</p>
              <div className="source-list"><span className="source-label">Source</span>
                {observation.sources.map((source) => <SourceButton key={source.index} index={source.index} id={source.filingId} />)}
              </div>
            </div>
          </div>)}
        </div>
      </div>
    </div>
  </div>;
}
