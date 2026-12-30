"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import type { TimelineEvent } from "@/domain/timeline";
import type { ViewSource } from "@/lib/story-view";
import { formatDate, formatYear } from "@/lib/format";
import { RegisterDisclosure } from "./register-disclosure";
import { SourceButton } from "./source-provider";

/** Render a bounded number of rows even when the source collection is large. */
function PagedRows<T>({ items, initial, noun, render }: {
  items: readonly T[]; initial: number; noun: string; render: (item: T) => ReactNode;
}) {
  const [visible, setVisible] = useState(initial);
  return <>
    {items.slice(0, visible).map(render)}
    {visible < items.length && <button type="button" className="reveal-button"
      aria-expanded={visible > initial} onClick={() => setVisible(Math.min(visible + 50, items.length))}>
      {items.length <= initial + 50 ? `Show all ${items.length} ${noun}` : `Show more ${noun} (${visible} of ${items.length})`}
      <ChevronDown size={15} aria-hidden="true" />
    </button>}
    {visible > initial && <button type="button" className="reveal-button" onClick={() => setVisible(initial)}>Show less</button>}
  </>;
}

export function TimelineList({ events }: { events: readonly TimelineEvent[] }) {
  const [filter, setFilter] = useState("all");
  const categories = [
    { id: "all", label: "All events", types: null },
    { id: "accounts", label: "Accounts & returns", types: ["Accounts", "Annual return"] },
    { id: "governance", label: "Governance", types: ["Incorporation", "Director joined", "Director left"] },
    { id: "capital", label: "Capital & loans", types: ["Share allotment", "Loan registered", "Loan repaid"] },
  ];
  const types = categories.find((category) => category.id === filter)?.types;
  const shown = types ? events.filter((event) => types.includes(event.filingType)) : events;
  return <div className="timeline-list">
    {events.length === 0 && <p className="empty-copy">No timeline events available.</p>}
    {events.length > 0 && <div className="filter-bar" role="group" aria-label="Filter timeline events">
      {categories.map((category) => <button type="button" key={category.id} aria-pressed={filter === category.id}
        onClick={() => setFilter(category.id)}>{category.label}</button>)}
    </div>}
    {events.length > 0 && shown.length === 0 && <p className="empty-copy">No events in this category.</p>}
    <PagedRows key={filter} items={shown} initial={6} noun="events" render={(event) =>
      <details className="timeline-event" key={event.sourceIndex}>
        <summary><span className="timeline-dot" /><span className="event-summary">
          <span className="event-date">{formatDate(event.eventDate)}</span>
          <strong>{event.title}</strong>
          <span className="event-meta">
            <span className="event-type">{event.financialYear ? `FY ${formatYear(event.financialYear)}` : event.filingType}</span>
            <span className="event-reference">Filing {event.filingId}</span>
          </span>
        </span><ChevronDown size={16} className="detail-chevron" aria-hidden="true" /></summary>
        <div className="event-body"><p>{event.description}</p>
          <SourceButton index={event.sourceIndex} id={event.filingId} /></div>
      </details>} />
  </div>;
}

export function PeopleList({ events, kind }: { events: readonly TimelineEvent[]; kind: "directors" | "returns" }) {
  return <>
    {kind === "returns" && events.length === 0 && <p className="empty-copy">No annual returns available.</p>}
    <PagedRows items={events} initial={6} noun={kind === "directors" ? "director changes" : "annual returns"}
      render={(event) => <div className="people-row" key={event.sourceIndex}>
        {kind === "directors" ? <div>
          <strong>{String(event.sourceValues.name)}</strong>
          <p>{event.filingType === "Director joined" ? "Joined" : "Left"} · Filed {formatDate(event.eventDate)}</p>
        </div> : <div>
          <strong>FY {event.financialYear && formatYear(event.financialYear)}</strong>
          <p>{String(event.sourceValues.shareholders)} shareholders</p>
        </div>}
        <SourceButton index={event.sourceIndex} id={event.filingId} />
      </div>} />
  </>;
}

export function SourceRegister({ sources }: { sources: readonly ViewSource[] }) {
  return <RegisterDisclosure><div className="register-list">
    {sources.length === 0 && <p className="empty-copy">No source filings available.</p>}
    <PagedRows items={sources} initial={20} noun="source filings" render={(source) =>
      <div className="register-row" key={source.ref.index}>
        <div><strong>{source.ref.filingId ?? "Unidentified"}</strong>
          <p>{source.form ?? "Unvalidated"} · {formatDate(source.normalizedDate)}</p></div>
        {source.status && <span className="status-pill">{source.status}</span>}
        <SourceButton index={source.ref.index} id={source.ref.filingId} />
      </div>} />
  </div></RegisterDisclosure>;
}
