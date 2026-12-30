"use client";

import { useEffect, useState } from "react";

const sections = [
  ["overview", "Overview"], ["financials", "Financials"],
  ["timeline", "Timeline"], ["quality", "Data quality"],
] as const;

export function StoryNavigation() {
  const [active, setActive] = useState<string>("overview");
  useEffect(() => {
    let frame = 0;
    const update = () => {
      let current = "overview";
      for (const [id] of sections) {
        const element = document.getElementById(id);
        if (element && element.getBoundingClientRect().top <= 150) current = id;
      }
      setActive(current);
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); };
  }, []);
  return <nav className="story-nav" aria-label="Company story sections">
    {sections.map(([id, label]) => <a key={id} href={`#${id}`}
      className={active === id ? "active" : ""} aria-current={active === id ? "location" : undefined}
      onClick={() => setActive(id)}>{label}</a>)}
  </nav>;
}
