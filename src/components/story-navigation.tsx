"use client";

import { useEffect, useState, type MouseEvent } from "react";

const sections = [
  ["overview", "Overview"], ["financials", "Financials"],
  ["timeline", "Timeline"], ["quality", "Data quality"],
] as const;

export function StoryNavigation() {
  const [active, setActive] = useState<string>("overview");
  const [ready, setReady] = useState(false);
  const navigate = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const section = document.getElementById(id);
    if (!section) return;
    event.preventDefault();
    setActive(id);
    if (window.location.hash !== `#${id}`) window.history.pushState(null, "", `#${id}`);
    section.scrollIntoView({ behavior: "instant", block: "start" });
  };
  useEffect(() => {
    let frame = 0;
    const update = () => {
      const header = document.querySelector<HTMLElement>(".site-header");
      const activationLine = (header?.getBoundingClientRect().bottom ?? 70) + 28;
      let current = "overview";
      for (const [id] of sections) {
        const element = document.getElementById(id);
        if (!element) continue;
        const anchorOffset = Number.parseFloat(getComputedStyle(element).scrollMarginTop) || 0;
        if (element.getBoundingClientRect().top <= Math.max(activationLine, anchorOffset + 8)) current = id;
      }
      const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      if (atBottom && document.getElementById("quality")) current = "quality";
      setActive(current);
    };
    const scheduleUpdate = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        update();
        setReady(true);
      });
    };
    scheduleUpdate();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    window.addEventListener("hashchange", scheduleUpdate);
    window.addEventListener("popstate", scheduleUpdate);
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(scheduleUpdate);
    observer?.observe(document.body);
    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("hashchange", scheduleUpdate);
      window.removeEventListener("popstate", scheduleUpdate);
      observer?.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);
  return <nav className="story-nav" aria-label="Company story sections" data-scroll-spy={ready ? "ready" : undefined}>
    {sections.map(([id, label]) => <a key={id} href={`#${id}`}
      aria-current={ready && active === id ? "location" : undefined}
      onClick={(event) => navigate(event, id)}>{label}</a>)}
  </nav>;
}
