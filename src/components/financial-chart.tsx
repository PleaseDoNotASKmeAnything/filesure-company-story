"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { AnnualFinancials } from "@/domain/financials";
import { formatCompactInr, formatInr, formatYear } from "@/lib/format";
import { trendColors, trendDirection } from "@/lib/chart-direction";

type Metric = "revenueInr" | "profitInr";

function pointValueLabel(metric: Metric, value: number | null): string {
  if (value === null) return "Not available";
  const name = metric === "revenueInr" ? "Revenue" : value > 0 ? "Profit" : value < 0 ? "Loss" : "Break-even";
  return `${name} ${formatInr(value)}`;
}

function tickStep(range: number) {
  const rough = Math.max(range / 4, 1);
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  return ([1, 2, 2.5, 5, 10].find((n) => n * magnitude >= rough) ?? 10) * magnitude;
}

/** A linear INR scale keeps reported losses and zero visible on the same axis. */
export function FinancialChart({ data, metric }: { data: readonly AnnualFinancials[]; metric: Metric }) {
  const chartId = `chart${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const frame = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 560, height: 245 });
  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const measure = () => {
      const { width, height } = element.getBoundingClientRect();
      if (width > 0 && height > 0) setSize({ width, height });
    };
    measure();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(element);
    window.addEventListener("resize", measure);
    return () => { observer?.disconnect(); window.removeEventListener("resize", measure); };
  }, []);

  const points = data.flatMap((point, index) => point[metric] === null ? [] : [{ point, index, value: point[metric]! }]);
  const missing = data.filter((point) => point[metric] === null);
  const zeros = data.filter((point) => point[metric] === 0);
  const label = metric === "revenueInr" ? "Revenue" : "Profit / loss";
  const directions = new Map(points.map((point, i) =>
    [point.index, trendDirection(points[i - 1]?.value ?? null, point.value)] as const));
  const min = Math.min(0, ...points.map((p) => p.value));
  const max = Math.max(0, ...points.map((p) => p.value));
  const step = tickStep(max - min);
  const bottom = Math.floor(min / step) * step;
  const top = Math.max(Math.ceil(max / step) * step, bottom + step);
  const ticks = Array.from({ length: Math.round((top - bottom) / step) + 1 }, (_, i) => bottom + i * step);
  const left = 65, right = 15, upper = 15, lower = size.height - 32;
  const x = (index: number) => data.length <= 1 ? (left + size.width - right) / 2
    : left + index * Math.max(1, size.width - left - right) / (data.length - 1);
  const y = (value: number) => lower - (value - bottom) / (top - bottom) * (lower - upper);
  const labelStride = Math.max(1, Math.ceil((data.length - 1) / Math.max(1, Math.floor((size.width - left - right) / 42))));

  return <>
    <div ref={frame} className="chart-frame trend-chart" data-chart-id={chartId} role="group" aria-label={`Annual ${label.toLowerCase()} in INR`}>
      {points.length === 0 ? <p className="chart-empty">No reported values available.</p> :
        <svg width="100%" height="100%" viewBox={`0 0 ${size.width} ${size.height}`} role="group" aria-label={`${label} trend`}>
          {ticks.map((tick) => <g key={tick}>
            <line x1={left} x2={size.width - right} y1={y(tick)} y2={y(tick)}
              stroke={tick === 0 ? "#c9c0ce" : "#e9e5eb"} strokeDasharray={tick === 0 ? undefined : "3 4"} />
            <text x={left - 8} y={y(tick)} textAnchor="end" dominantBaseline="middle" className="chart-axis-label">
              {formatCompactInr(tick)}
            </text>
          </g>)}
          {data.map((point, index) => (index % labelStride === 0 || index === data.length - 1) &&
            <text key={point.financialYear} x={x(index)} y={size.height - 9} textAnchor="middle" className="chart-axis-label">
              {formatYear(point.financialYear).slice(2)}
            </text>)}
          {points.slice(1).map((point, i) => {
            const previous = points[i];
            return <line key={point.point.financialYear}
              x1={x(previous.index)} y1={y(previous.value)} x2={x(point.index)} y2={y(point.value)}
              stroke={trendColors[directions.get(point.index)!]} strokeWidth="2.5" strokeLinecap="round"
              strokeDasharray={point.index - previous.index > 1 ? "5 5" : undefined} />;
          })}
          {data.map((point, index) => <g key={point.financialYear} data-point-index={`p${index}`}
            className="chart-point" tabIndex={0} role="img"
            aria-label={`FY ${formatYear(point.financialYear)}, ${pointValueLabel(metric, point[metric])}, filing ${point.sources[0]?.filingId ?? "unavailable"}`}>
            <rect x={index === 0 ? left - 8 : (x(index - 1) + x(index)) / 2} y={upper - 8}
              width={(index === data.length - 1 ? size.width - right + 8 : (x(index) + x(index + 1)) / 2)
                - (index === 0 ? left - 8 : (x(index - 1) + x(index)) / 2)}
              height={lower - upper + 16} fill="transparent" />
            {point[metric] !== null && <circle cx={x(index)} cy={y(point[metric]!)}
              r="4"
              fill={trendColors[directions.get(index)!]} stroke="white" strokeWidth="1.5" />}
          </g>)}
          {/* Draw labels last so points and lines never cover their text. */}
          <style>{data.map((_, index) =>
            `[data-chart-id=${chartId}]:has(.chart-point[data-point-index=p${index}]:hover) .chart-hover-label[data-point-index=p${index}], [data-chart-id=${chartId}]:not(:has(.chart-point:hover)):has(.chart-point[data-point-index=p${index}]:focus-visible) .chart-hover-label[data-point-index=p${index}] { visibility: visible; }`
          ).join("")}</style>
          <g className="chart-labels" pointerEvents="none" aria-hidden="true">
            {data.map((point, index) => <g key={point.financialYear} className="chart-hover-label" data-point-index={`p${index}`}
              transform={`translate(${Math.max(2, Math.min(x(index) - 95, size.width - 192))}, ${Math.max(2, Math.min((point[metric] === null ? upper : y(point[metric]!)) - 54, lower - 48))})`}>
              <rect width="190" height="46" rx="7" fill="white" stroke="#d9c9df" />
              <text x="10" y="17" className="chart-hover-year">FY {formatYear(point.financialYear)}</text>
              <text x="10" y="34" className="chart-hover-value">
                {point[metric] === null ? "No data available" : pointValueLabel(metric, point[metric])}
              </text>
            </g>)}
          </g>
        </svg>}
    </div>
    {points.length > 0 && <div className="chart-direction-legend" aria-label="Line colour key">
      <span><i style={{ backgroundColor: trendColors.increase }} /> Increase</span>
      <span><i style={{ backgroundColor: trendColors.decrease }} /> Decrease</span>
      <span><i style={{ backgroundColor: trendColors.steady }} /> Unchanged / first value</span>
    </div>}
    {(missing.length > 0 || zeros.length > 0) && <p className="chart-coverage">
      {missing.length > 0 && <>No value: {missing.map((point) => `FY ${formatYear(point.financialYear)}`).join(", ")}. Dashed lines join reported years only.</>}
      {missing.length > 0 && zeros.length > 0 && " "}
      {zeros.length > 0 && <>Reported zero: {zeros.map((point) => `FY ${formatYear(point.financialYear)}`).join(", ")}.</>}
    </p>}
  </>;
}
