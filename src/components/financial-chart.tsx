"use client";

import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { AnnualFinancials } from "@/domain/financials";
import { formatCompactInr, formatInr, formatYear } from "@/lib/format";

type Metric = "revenueInr" | "profitInr";

function ChartTooltip({ active, label, data, metric }: {
  active?: boolean; label?: string | number; data: readonly AnnualFinancials[]; metric: Metric;
}) {
  if (!active) return null;
  const point = data.find((item) => item.financialYear === label);
  if (!point) return null;
  return <div className="chart-tooltip">
    <strong>FY {formatYear(point.financialYear)}</strong>
    <div>{metric === "revenueInr" ? "Revenue" : "Profit / loss"} <b>{formatInr(point[metric])}</b></div>
    <small>{point.status === "reported" ? `Filing ${point.sources[0]?.filingId ?? "unavailable"}`
      : point.status === "missing" ? "No accounts supplied" : "Accounts value unavailable"}</small>
  </div>;
}

export function FinancialChart({ data, metric }: { data: readonly AnnualFinancials[]; metric: Metric }) {
  const missing = data.filter((point) => point[metric] === null);
  const zero = data.filter((point) => point[metric] === 0);
  return <>
  <div className="chart-frame" role="group"
    aria-label={metric === "revenueInr" ? "Annual reported revenue in INR" : "Annual reported profit or loss in INR"}>
    <ResponsiveContainer width="100%" height="100%" minWidth={0}>
      <BarChart data={[...data]} margin={{ top: 12, right: 8, bottom: 2, left: 0 }} accessibilityLayer>
        <CartesianGrid vertical={false} stroke="#e7ecea" strokeDasharray="3 4" />
        <XAxis dataKey="financialYear" axisLine={false} tickLine={false} tickMargin={10}
          tick={{ fill: "#63716e", fontSize: 11 }} minTickGap={13}
          tickFormatter={(year: string) => year.slice(2).replace("-", "–")} />
        <YAxis axisLine={false} tickLine={false} width={65} tickMargin={6}
          tick={{ fill: "#63716e", fontSize: 11 }} tickFormatter={formatCompactInr} />
        <ReferenceLine y={0} stroke="#b7c4bf" />
        <Tooltip cursor={{ fill: "#edf4f0" }} filterNull={false}
          content={<ChartTooltip data={data} metric={metric} />} />
        <Bar dataKey={metric} maxBarSize={32} radius={[4, 4, 0, 0]} isAnimationActive={false}>
          {data.map((point) => <Cell key={point.financialYear}
            fill={point[metric] !== null && point[metric]! < 0 ? "#b66b55" : metric === "revenueInr" ? "#39856e" : "#6a9a82"} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  </div>
  {(missing.length > 0 || zero.length > 0) && <p className="chart-coverage">
    {missing.length > 0 && <>No value: {missing.map((point) => `FY ${formatYear(point.financialYear)}`).join(", ")}</>}
    {missing.length > 0 && zero.length > 0 && " · "}
    {zero.length > 0 && <>Zero: {zero.map((point) => `FY ${formatYear(point.financialYear)}`).join(", ")}</>}
  </p>}
  </>;
}
