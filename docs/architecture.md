# Company Story — architecture

## 1. Decision and scope

Use a small Next.js App Router application with TypeScript, React, Tailwind CSS and locally owned shadcn/ui components. Use Zod at the input boundary, date-fns for strict date parsing and formatting, Recharts for client-side charts, and Lucide for icons. Deploy the static output to Vercel.

The source is the checked-in `input/filings.json`. Process it during the server build and pass a serializable view model to the page. No API, database, authentication, background jobs or runtime LLM is needed. A source change requires a rebuild and redeploy. This design covers the supplied single company.

The actual file has 19 raw entries, 18 distinct IDs and 8 primary accounts years. The assignment's stated counts differ. Use the audited source and `docs/data-quality-notes.md` as the expected-results baseline.

## 2. Proposed folder structure

The following is a design for future implementation. Only the existing input and documentation are required at this stage.

```text
input/filings.json                 immutable source
docs/                             assignment, audit, architecture
src/
  app/
    layout.tsx                    page shell and metadata
    page.tsx                      server entry point
    globals.css                   Tailwind and design tokens
    loading.tsx                   loading presentation if navigation needs it
    error.tsx                     unexpected rendering failure boundary
  domain/
    types.ts                      serializable domain contracts
    schemas.ts                    Zod input schemas
    dates.ts                      strict parsing and date comparison
    money.ts                      unit conversion and rounding
    normalize.ts                  source-linked normalized records
    duplicates.ts                 equivalence and conflict decisions
    revisions.ts                  accounts version selection
    financials.ts                  annual series and comparisons
    timeline.ts                   sorted corporate event projection
    quality/
      rules.ts                    independent quality rules
      evaluate.ts                combines and orders findings
    insights.ts                  deterministic sourced statements
    company-story.ts             pipeline orchestration
  components/
    ui/                           owned shadcn/ui primitives
    company-overview.tsx          company summary
    financial-section.tsx         server-rendered section and data table
    financial-chart.tsx           client Recharts adapter
    timeline.tsx                  event list
    quality-panel.tsx             quality observations
    filing-details.tsx            client source inspection dialog
    source-link.tsx               consistent filing reference trigger
  lib/
    load-story.ts                 server-only source import and pipeline
    format.ts                     display-only INR and FY formatting
tests/
  fixtures/                       small synthetic edge cases
  domain/                         unit and pipeline tests
  e2e/                            responsive and interaction checks
```

Keep files small where there is a distinct responsibility. Co-locate simple helpers until a separate module improves testability. Domain modules must not import React, Next.js, chart libraries or browser state.

## 3. Processing pipeline and responsibilities

| Stage | Input and output | Responsibility |
| --- | --- | --- |
| Raw JSON | File → unknown value and immutable source occurrences | Load the checked-in file; retain every occurrence and its original position. |
| Schema validation | Unknown → validated records and diagnostics | Check the root and form-specific fields with Zod. Never coerce null or empty strings into numbers. |
| Date normalisation | Valid records → parsed date-only strings | Accept strict ISO and DD/MM/YYYY; validate calendar dates and retain the raw strings. |
| Financial unit normalisation | Date-normalized records → INR amounts | Convert accounts units with fixed factors. Preserve source units and values. INR-suffixed fields are already INR. |
| Duplicate detection | Normalized records → equivalence groups and conflicts | Compare IDs and substantive fields using normalized dates. Keep source occurrences; select one representative only for equivalent duplicates. |
| Revised filing selection | Distinct accounts → primary versions and version history | Group by financial year, recognize the explicit revision and retain originals. Ambiguous competing versions require a finding. |
| Financial analysis | Selected accounts → annual series and comparisons | Build a continuous FY range, represent gaps explicitly, calculate valid adjacent-year changes. |
| Timeline generation | Distinct filings → events | Project all distinct filings including revised versions; sort by parsed filing date, then source position. |
| Anomaly detection | Source, normalization decisions and analytical outputs → findings | Apply independent quality rules. Report evidence, classification and treatment without editing values. |
| Business insight generation | Facts and findings → sourced statements | Use fixed templates and deterministic comparisons. Every statement carries supporting filing references. |
| UI rendering | Serializable story → responsive page | Present facts, sources, quality findings and limitations. Format values for display only. |

The pipeline is a single pure transformation after loading. It returns a story plus diagnostics. The quality stage can read earlier results but must not alter financial calculations or select different values. Duplicate and revision decisions are produced by their own stages and exposed to quality rules as evidence.

### Concrete data flow

1. `load-story.ts` imports the JSON on the server and invokes `buildCompanyStory`.
2. The orchestrator keeps source references throughout validation, normalization, selection, analysis and event projection.
3. Quality rules consume read-only results. Insight templates consume facts and findings.
4. The server page receives a serializable view model. Render the summary, timeline, tables and quality panel on the server where possible.
5. Client islands receive only the chart series and source details needed for interaction. Source dialogs resolve occurrence references to the preserved raw values.

Keep the raw file unchanged. Freeze or use readonly data in development to catch accidental mutation. Sort copies, never the source arrays. Use date-only strings and numbers across the server/client boundary.

## 4. TypeScript contracts

These are proposed interfaces for design review. The runtime schema remains the authority for input validation. Use form-specific schemas or a discriminated union for required fields.

```typescript
type FilingId = string;
type FinancialYear = string; // validated YYYY-YY
type IsoDate = string;       // validated YYYY-MM-DD
type Unit = "rupees" | "lakhs" | "crores";
type Form =
  | "Incorporation" | "Accounts" | "Annual return"
  | "Share allotment" | "Loan registered" | "Loan repaid"
  | "Director joined" | "Director left";

interface SourceRef {
  filingId: FilingId;
  index: number; // zero-based position in original filings array
}

interface SourceRecord {
  ref: SourceRef;
  raw: Readonly<Record<string, unknown>>;
}

interface FilingBase {
  id: FilingId;
  form: Form;
  filed: string; // original spelling
  financial_year: FinancialYear | null;
}

interface AccountsFiling extends FilingBase {
  form: "Accounts";
  financial_year: FinancialYear;
  unit: Unit;
  revenue: number;
  profit: number;
  note?: string;
}

interface MoneyValue {
  reported: number;
  unit: Unit;
  inr: number; // validated integer rupees for this dataset
}

interface NormalizedFiling {
  ref: SourceRef;
  form: Form;
  filedDate: IsoDate | null;
  financialYear: FinancialYear | null;
  accounts?: { revenue: MoneyValue; profit: MoneyValue };
  // Other form-specific fields come from the validated filing union.
}

interface SelectionDecision {
  selected: SourceRef | null;
  alternatives: SourceRef[];
  reason: "equivalent-duplicate" | "explicit-revision" | "conflict";
}

interface AnnualPoint {
  financialYear: FinancialYear;
  status: "reported" | "missing" | "unavailable";
  revenueInr: number | null;
  profitInr: number | null;
  source: SourceRef | null;
  priorSource: SourceRef | null;
  revenueChangePct: number | null;
  profitChangeInr: number | null;
  versions: SourceRef[];
}

interface TimelineEvent {
  id: string; // stable occurrence key
  kind: Form;
  filedDate: IsoDate | null;
  source: SourceRef;
  label: string;
  revised: boolean;
}

interface QualityFinding {
  id: string; // stable rule + affected record or FY key
  rule: string;
  classification: "confirmed" | "unusual" | "informational";
  title: string;
  evidence: SourceRef[];
  explanation: string;
  treatment: string;
}

interface Insight {
  id: string;
  text: string;
  sources: SourceRef[];
}

interface Diagnostic {
  stage: string;
  message: string;
  source?: SourceRef;
  blocking: boolean;
}

interface CompanyStory {
  company: string;
  rawCount: number;
  distinctIdCount: number;
  overview: { incorporation: SourceRef | null; directors: string[];
    capitalInr: number | null };
  annual: AnnualPoint[];
  timeline: TimelineEvent[];
  findings: QualityFinding[];
  insights: Insight[];
  sources: SourceRecord[];
  diagnostics: Diagnostic[];
}
```

Complete the validated filing union with incorporation, annual return, allotment, loan and director variants matching the actual source fields. Use readonly arrays and properties in the implementation. The raw record registry preserves fields even when a schema does not use them. Avoid placing raw objects in chart tooltips by default.

For a missing-year finding, cite adjacent records as boundary evidence and identify the missing FY explicitly. If a finding concerns the whole dataset, use dataset-level provenance. Insights must have supporting references; omit unsupported insights. A conflict with no defensible primary version is unavailable, distinct from a year with no accounts record.

## 5. Deterministic rules

### Dates and money

- Parse only the two supported formats using explicit date-fns formats and strict round-trip validation. Preserve the original string. Use calendar-date strings to avoid timezone shifts.
- Convert rupees × 1, lakhs × 100,000 and crores × 10,000,000. Use decimal-safe conversion and check integer INR and safe numeric range for the supplied data. Reject unsupported precision or range rather than silently rounding.
- Compare normalized amounts only. Keep profit signs. Round percentages for display after calculation.

### Selection and analysis

- S1081 has two equivalent occurrences after date normalization. Retain both sources and include one in primary views. Same ID with conflicting content becomes a finding and is not silently merged.
- S1171 is explicitly revised for FY2021-22. Select it over S1166, keeping both accessible. Do not assume the latest filing is always authoritative when the revision is ambiguous.
- Generate FY2020-21 as missing with null values. Never interpolate or substitute zero. A reported numeric zero remains zero.
- Compare only adjacent financial years with available values. Revenue percentage change requires a positive previous revenue. Profit change is a signed INR difference. If either value is unavailable, return null.
- Sort timeline events by filing date, with source index as a tie-breaker. Include S1166 and S1171 as separate versions. Do not derive event dates from filing dates.

### Quality and insights

Rules cover equivalent duplicates, conflicting IDs, revisions, missing years, date formats, unusual movements and the apparent loan chronology. As an initial documented heuristic, flag absolute adjacent-year revenue changes of at least 90% when the prior value is positive. This flags the S1239 drop and S1266 rebound without asserting an error. Review the threshold against fixtures; it is a screening rule, not a statistical conclusion.

The loan rule compares repayment and registration records with matching lender and amount. Because no loan identifier exists, flag a possible relationship and the ordering of filing dates. It cannot prove the underlying loan is the same or that an event date is wrong.

Keep rules as independent pure functions returning findings. They may consume calculated comparisons but never rewrite them. Insight templates can state that reported revenue fell or a revision changed a figure. They cannot infer reasons, industry, ownership identities or wrongdoing. Include all supporting filing references.

## 6. Error handling

| Condition | Behavior |
| --- | --- |
| Unreadable or malformed JSON, invalid root | Block story generation; show a clear unavailable-data state and log a diagnostic for the operator. |
| Invalid required record field or unknown form | Preserve the raw occurrence and report its index/ID where available. Exclude the affected record from calculations; show a partial-data notice if other records remain usable. |
| Invalid date | Keep the record and raw date, exclude it from ordered placement or show it in an undated group. Never guess. |
| Unknown unit or invalid money | Exclude the affected metric from calculations and identify the record. Do not substitute zero. |
| Missing optional field | Render as unavailable or omit the optional label. No fabricated value. |
| Duplicate, revision or unusual value | Show a quality finding with evidence and treatment; preserve source data. |
| Ambiguous version or conflicting ID | Keep all versions, mark the affected observation unavailable until resolved, and explain the conflict. |
| Unexpected UI failure | Use the Next.js error boundary with a retry action. Do not expose stack traces to users. |

Prefer build failure for a structurally unusable checked-in dataset so Vercel does not publish a broken release. The static page should still support meaningful empty and partial-data states for valid but incomplete inputs. Validate the dataset in the build checks before deployment.

## 7. Component architecture

- **Page shell** owns navigation and section order. A single page with overview, financial performance, timeline and data quality is sufficient.
- **Company overview** receives only sourced summary facts and clearly labelled raw versus distinct counts.
- **Financial section** owns the accessible annual table and chart container. The chart uses Recharts in a client component, with null gaps, distinct revenue/profit views and source-linked details. Keep losses visible.
- **Timeline** renders sorted events with filing dates, types and source links. Revised filings are labelled.
- **Quality panel** displays classification, evidence and treatment in plain language. Findings are never conveyed through color alone.
- **Filing details** uses a shadcn/ui dialog or sheet to show the original occurrence, normalized values and version context. Restore focus on close and support Escape.
- **Source link** provides consistent keyboard-operable access from figures, events, insights and findings. All views use shared formatting helpers.

Use Lucide icons with accessible labels. Keep data transformation out of React render functions. Limit client components to interactions and charts; keep the complete raw registry on the server where possible, passing only the required source detail payload to the inspection interface.

## 8. Responsive design and accessibility

Use a constrained reading width on desktop with a spacious overview and chart area. At tablet widths, reduce columns and keep section headings visible. On mobile, stack summary cards, charts and timeline entries; use a full-width sheet for source inspection. Let wide tables scroll within their own container or provide a labelled stacked representation.

Use Tailwind breakpoints and shared spacing, type and color tokens. Provide visible focus, adequate contrast, semantic headings, descriptive buttons and text labels for status. Charts must have an equivalent annual table, readable tooltips and visible missing-year gaps. Use Indian INR grouping for display and explicit unit labels. Verify 375, 768 and 1440 px layouts and keyboard navigation.

## 9. Testing strategy

Use a lightweight test runner such as Vitest for pure domain functions and Playwright for a small set of browser checks. Run type checking, linting, tests and the production build in CI before deployment.

| Layer | Checks |
| --- | --- |
| Schema | Valid input, malformed JSON, missing required fields, optional fields, unknown forms and units, null versus zero. |
| Dates | ISO and day-first equivalence, invalid dates, same-day ties, timezone independence. |
| Money | All three conversion factors, decimals, negative profit, precision and range boundaries. |
| Selection | Equivalent S1081, conflicting same-ID fixture, S1171 selection with S1166 retained, ambiguous versions. |
| Analysis | All expected INR values from the audit, missing FY2020-21, no cross-gap comparison, zero baseline and profit sign changes. |
| Timeline | Parsed date ordering, revision visibility, no duplicate S1081 event, S1190 before S1102. |
| Quality | Movement flags, chronology qualification, no mutation, evidence references resolve, no false error for array order. |
| Insights | Deterministic output, references resolve, no invented causes or facts. |
| Integration | Source produces 19 raw records, 18 IDs and 8 primary annual points; compare against independently calculated audit values. |
| Browser | Desktop, tablet and mobile layouts, chart/table parity, source dialog keyboard behavior, quality explanations and error states. |

Use small synthetic fixtures for edge cases absent from the source. Verify the source hash or file diff remains unchanged. Report tests as passed only after execution. No tests are claimed to have run as part of this design.

## 10. Trade-offs and boundaries

| Decision | Benefit | Cost or limitation |
| --- | --- | --- |
| Static build from checked-in JSON | Simple deployment, reproducible output and no operations overhead | Data changes require a rebuild; no live filing updates. |
| Pure TypeScript domain layer | Independently testable calculations and clear audit trail | Requires explicit contracts and selection rules. |
| Server-rendered page with client islands | Small interactive surface and fast initial content | Chart and dialog payloads must stay serializable. |
| Recharts with an annual table | Clear trends and accessible exact values | Extreme values can obscure smaller points; table and details remain essential. |
| Fixed quality rules and templates | Repeatable, explainable findings with filing references | Thresholds can flag legitimate movements and need review. |
| No backend or database | Matches the static single-company scope | Multi-company search, uploads and live ingestion would require a new design decision. |

No LLM calculates metrics, selects filings or generates unsupported claims. The application does not infer missing financial values or correct suspicious data. The architecture deliberately leaves live MCA integration, accounts, permissions and persistence outside the current scope.

## 11. Review before implementation

Review the source-count discrepancy, partial-data policy, revision ambiguity handling and the initial 90% movement threshold. These choices are documented here for approval before implementation. The proposed architecture is the basis for the build; no application code has been created by this document.
