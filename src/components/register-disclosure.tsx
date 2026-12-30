"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

export function RegisterDisclosure({ children }: { children: ReactNode }) {
  const details = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const openFromLink = () => {
      if (window.location.hash === "#sources" && details.current) details.current.open = true;
    };
    openFromLink();
    window.addEventListener("hashchange", openFromLink);
    return () => window.removeEventListener("hashchange", openFromLink);
  }, []);
  return <details ref={details} className="panel register-panel">
    <summary><span>Browse source filings</span><ChevronDown size={17} aria-hidden="true" /></summary>
    {children}
  </details>;
}
