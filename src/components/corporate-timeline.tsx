"use client";

import { Fragment, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import type { TimelineEvent } from "@/domain/timeline";
import { formatDate, formatYear } from "@/lib/format";
import { SourceButton } from "./source-provider";

const categories = [
  { id: "all", label: "All events", types: null },
  { id: "accounts", label: "Accounts & returns", types: ["Accounts", "Annual return"] },
  { id: "governance", label: "Governance", types: ["Incorporation", "Director joined", "Director left"] },
  { id: "capital", label: "Capital & loans", types: ["Share allotment", "Loan registered", "Loan repaid"] },
] as const;

const motionQuery = "(prefers-reduced-motion: reduce)";
function subscribeMotion(callback: () => void) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}
function reducedMotion() { return window.matchMedia(motionQuery).matches; }

function EventCard({ event, copy, onToggle }: {
  event: TimelineEvent; copy: boolean; onToggle: (key: string, open: boolean) => void;
}) {
  const name = typeof event.sourceValues.name === "string" ? event.sourceValues.name : null;
  const directors = Array.isArray(event.sourceValues.directors) ? event.sourceValues.directors.join(", ") : null;
  const detail = name ?? directors ?? (event.filingType === "Annual return"
    ? `FY ${event.financialYear ? formatYear(event.financialYear) : "unavailable"} · ${event.sourceValues.shareholders} shareholders`
    : event.financialYear ? `FY ${formatYear(event.financialYear)}` : event.filingType);
  return <li className="corporate-event" aria-hidden={copy || undefined}
    onMouseDown={copy ? (e) => e.preventDefault() : undefined}>
    <div className="corporate-event-date">{formatDate(event.eventDate)}</div>
    <div className="corporate-event-rail"><span /></div>
    <details className="corporate-event-card" onToggle={(e) => onToggle(`${copy ? "copy" : "main"}-${event.sourceIndex}`, e.currentTarget.open)}>
      <summary tabIndex={copy ? -1 : undefined}>
        <span className="event-type">{event.filingType}</span>
        <strong>{event.title}</strong>
        <span className="corporate-event-detail">{detail}</span>
        <span className="corporate-event-link">Details <ChevronRight size={13} aria-hidden="true" /></span>
      </summary>
      <div className="corporate-event-body"><p>{event.description}</p>
        <SourceButton index={event.sourceIndex} id={event.filingId} tabIndex={copy ? -1 : undefined} />
      </div>
    </details>
  </li>;
}

export function CorporateTimeline({ events }: { events: readonly TimelineEvent[] }) {
  return <div className="panel corporate-timeline">
    <div className="panel-heading"><div><h3>Filing timeline</h3><p>Explore filings in date order.</p></div></div>
    {events.length > 0 && <fieldset className="timeline-filter-picker">
      <legend>Filter timeline events</legend>
      <div className="timeline-filter-options">{categories.map((category) => <Fragment key={category.id}>
        <input type="radio" name="timeline-category" id={`timeline-filter-${category.id}`}
          value={category.id} defaultChecked={category.id === "all"} />
        <label htmlFor={`timeline-filter-${category.id}`}>{category.label}</label>
      </Fragment>)}</div>
    </fieldset>}
    {categories.map((category) => {
      const types: readonly string[] | null = category.types;
      const matching = types ? events.filter((event) => types.includes(event.filingType)) : events;
      return <div className="timeline-view" data-category={category.id} key={category.id}>
        <TimelineTrack events={matching} />
      </div>;
    })}
  </div>;
}

/** The second track makes automatic motion seamless. Only the first is exposed to assistive technology. */
function TimelineTrack({ events }: { events: readonly TimelineEvent[] }) {
  const [paused, setPaused] = useState(false);
  const [canLoop, setCanLoop] = useState(false);
  const [limit, setLimit] = useState(40);
  const [openDetails, setOpenDetails] = useState<Set<string>>(() => new Set());
  const reduced = useSyncExternalStore(subscribeMotion, reducedMotion, () => true);
  const viewport = useRef<HTMLDivElement>(null);
  const group = useRef<HTMLUListElement>(null);
  const position = useRef(0);
  const hovering = useRef(false);
  const focused = useRef(false);
  const visible = useRef(true);
  const shown = events;
  const displayed = shown.slice(0, limit);

  useEffect(() => {
    const container = viewport.current, track = group.current;
    if (!container || !track) return;
    const measure = () => setCanLoop(track.getBoundingClientRect().width > container.clientWidth + 1);
    measure();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(container);
    observer?.observe(track);
    window.addEventListener("resize", measure);
    const intersection = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting;
    });
    intersection?.observe(container);
    return () => { observer?.disconnect(); intersection?.disconnect(); window.removeEventListener("resize", measure); };
  }, [events]);

  useEffect(() => {
    const container = viewport.current, track = group.current;
    if (!container || !track || !canLoop || paused || reduced || openDetails.size > 0) return;
    let frame = 0, previous = 0;
    const animate = (time: number) => {
      const panelHovered = window.matchMedia("(hover: hover)").matches
        && !!container.closest(".corporate-timeline")?.matches(":hover");
      if (hovering.current || panelHovered || focused.current || !visible.current) {
        position.current = container.scrollLeft;
        previous = 0;
      } else {
        const elapsed = previous ? Math.min(time - previous, 50) : 0;
        previous = time;
        const width = track.getBoundingClientRect().width;
        if (width > 0) {
          position.current = (position.current + elapsed * 0.025) % width;
          container.scrollLeft = position.current;
        }
      }
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [canLoop, paused, reduced, openDetails.size]);

  const toggleDetail = (key: string, open: boolean) => setOpenDetails((previous) => {
    const next = new Set(previous);
    if (open) next.add(key); else next.delete(key);
    return next;
  });
  const scroll = (direction: number) => {
    const container = viewport.current;
    if (!container) return;
    container.scrollBy({ left: direction * Math.max(220, container.clientWidth * 0.7), behavior: reduced ? "instant" : "smooth" });
  };

  return <div className="timeline-track-view" onMouseEnter={() => { hovering.current = true; }}
    onMouseLeave={() => { hovering.current = false; }}
    onFocusCapture={(event) => { focused.current = (event.target as HTMLElement).matches(":focus-visible"); }}
    onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) focused.current = false; }}>
    <div className="timeline-heading">
      <span className="panel-footnote">{shown.length} events</span>
      {shown.length > 0 && <div className="timeline-controls">
        {canLoop && !reduced && <button type="button" className="timeline-control motion-control"
          onClick={() => setPaused(!paused)} aria-label={paused ? "Play timeline motion" : "Pause timeline motion"}>
          {paused ? <Play size={15} /> : <Pause size={15} />}
        </button>}
        <button type="button" className="timeline-control" aria-label="Scroll timeline left" onClick={() => scroll(-1)}><ChevronLeft size={17} /></button>
        <button type="button" className="timeline-control" aria-label="Scroll timeline right" onClick={() => scroll(1)}><ChevronRight size={17} /></button>
      </div>}
    </div>
    {shown.length === 0 ? <p className="empty-copy">No timeline events available in this category.</p> :
      <div ref={viewport} className="corporate-viewport" tabIndex={0} role="region" aria-label="Scrollable filing timeline"
        onScroll={() => { if (hovering.current || focused.current || paused || reduced || openDetails.size > 0) position.current = viewport.current?.scrollLeft ?? 0; }}
        onPointerDown={() => { hovering.current = true; }}
        onPointerUp={(event) => { if (event.pointerType !== "mouse") hovering.current = false; }}
        onPointerCancel={() => { hovering.current = false; }}>
        <div className="corporate-track">
          <ul className="corporate-track-group" ref={group}>
            {displayed.map((event) => <EventCard key={event.sourceIndex} event={event} copy={false} onToggle={toggleDetail} />)}
          </ul>
          {canLoop && <ul className="corporate-track-group" aria-hidden="true">
            {displayed.map((event) => <EventCard key={event.sourceIndex} event={event} copy onToggle={toggleDetail} />)}
          </ul>}
        </div>
      </div>}
    {shown.length > limit && <button type="button" className="reveal-button" onClick={() => {
      setLimit((current) => current + 40);
      setOpenDetails(new Set());
      position.current = 0;
      if (viewport.current) viewport.current.scrollLeft = 0;
    }}>Show more events ({limit} of {shown.length})</button>}
    <p className="panel-footnote">Scroll horizontally or use the arrows. Motion pauses while you explore an event.</p>
  </div>;
}
