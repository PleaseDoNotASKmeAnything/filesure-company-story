"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { FileText, X } from "lucide-react";
import { formatDate, formatInr } from "@/lib/format";
import type { ViewSource } from "@/lib/story-view";

const SourceContext = createContext<(index: number) => void>(() => {});

export function SourceProvider({ sources, children }: { sources: ViewSource[]; children: ReactNode }) {
  const [selected, setSelected] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const source = selected === null ? null : sources.find((item) => item.ref.index === selected);
  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (selected !== null && !element.open) element.showModal();
    if (selected === null && element.open) element.close();
  }, [selected]);
  const raw = source?.raw;
  const fields = raw && typeof raw === "object" && !Array.isArray(raw) ? Object.entries(raw) : [];
  return (
    <SourceContext.Provider value={setSelected}>
      {children}
      <dialog ref={dialog} className="source-dialog" aria-labelledby="source-dialog-title"
        onClose={() => setSelected(null)} onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}>
        {source && <div className="dialog-inner">
          <div className="dialog-heading">
            <div className="dialog-icon"><FileText size={19} aria-hidden="true" /></div>
            <button className="icon-button ml-auto" onClick={() => dialog.current?.close()} aria-label="Close filing details">
              <X size={19} aria-hidden="true" />
            </button>
          </div>
          <p className="eyebrow mt-5">Source filing</p>
          <h2 id="source-dialog-title" className="dialog-title">{source.ref.filingId ?? "Unidentified filing"}</h2>
          <p className="dialog-subtitle">{source.form ?? "Unvalidated record"} · {formatDate(source.normalizedDate)}</p>
          {source.status && <span className="status-pill mt-3">{source.status}</span>}
          {source.accounts && <div className="normalized-box">
            <p className="eyebrow">Normalized amounts</p>
            <div><span>Revenue</span><strong>{formatInr(source.accounts.revenue.normalizedInr)}</strong></div>
            <div><span>Profit / loss</span><strong>{formatInr(source.accounts.profit.normalizedInr)}</strong></div>
          </div>}
          <h3 className="source-fields-heading">Original source values</h3>
          <dl className="source-fields">
            {fields.map(([key, value]) => <div key={key}>
              <dt>{key}</dt><dd>{Array.isArray(value) ? value.join(", ") : value === null ? "null" : String(value)}</dd>
            </div>)}
          </dl>
          <details className="raw-details">
            <summary>View original JSON</summary>
            <pre>{JSON.stringify(raw, null, 2)}</pre>
          </details>
          <p className="dialog-foot">Source occurrence {source.ref.index + 1} · Values preserved as reported</p>
        </div>}
      </dialog>
    </SourceContext.Provider>
  );
}

export function SourceButton({ index, id, className = "", tabIndex }: { index: number; id: string | null; className?: string; tabIndex?: number }) {
  const open = useContext(SourceContext);
  return <button type="button" className={`source-chip ${className}`} tabIndex={tabIndex} onClick={() => open(index)}
    aria-label={`Inspect filing ${id ?? index + 1}`}>
    {id ?? `Record ${index + 1}`}
  </button>;
}
