"use client";

import { Children, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

export function RevealList({ children, initial = 5, noun }: { children: ReactNode; initial?: number; noun: string }) {
  const [visible, setVisible] = useState(initial);
  const items = Children.toArray(children);
  const expanded = visible > initial;
  return <>
    {items.slice(0, visible)}
    {visible < items.length && <button type="button" className="reveal-button"
      onClick={() => setVisible(Math.min(visible + 50, items.length))} aria-expanded={expanded}>
      {items.length <= initial + 50 ? `Show all ${items.length} ${noun}` : `Show more ${noun} (${visible} of ${items.length})`}
      <ChevronDown size={15} aria-hidden="true" />
    </button>}
    {expanded && <button type="button" className="reveal-button" onClick={() => setVisible(initial)}>
      Show less
      <ChevronDown size={15} className={expanded ? "rotate-180" : ""} aria-hidden="true" />
    </button>}
  </>;
}
