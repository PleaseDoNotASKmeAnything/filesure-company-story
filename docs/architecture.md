# Current architecture

## Scope

The application presents one checked-in fictional company. It uses Next.js App Router and React with TypeScript, Tailwind CSS, locally owned shadcn-style primitives, Zod, date-fns and Lucide. The financial charts currently use responsive SVG components. Recharts is installed in the project but is not used by the current chart implementation. There is no database, authentication, external API or runtime AI service.

## Data flow

1. `src/lib/story-view.ts` imports `input/filings.json` and calls the pure `processDataset` entry point.
2. Zod validates the root and each record. Normalization parses unambiguous dates and converts financial units into safe integer INR, retaining source values.
3. Selection guards and duplicate detection exclude conflicting records and retain source occurrences. Revision selection chooses explicitly revised accounts where unambiguous.
4. Financial analysis produces annual values and comparisons from selected accounts. Missing years remain null. Observation rules produce factual, source-linked statements.
5. Timeline generation orders distinct validated filings by filing date. Quality rules describe findings, evidence and handling.
6. The view model formats the story for server-rendered sections and client-side charts, disclosures, filters and filing inspection.

Source references contain a zero-based source index and a filing ID when available. The index distinguishes repeated occurrences. Original JSON is never changed by processing.

## Modules

| Module | Responsibility |
| --- | --- |
| `schemas.ts`, `dates.ts`, `money.ts`, `normalize.ts` | Input validation and normalization |
| `selection-guard.ts`, `duplicates.ts`, `revisions.ts` | Conflict handling and primary accounts selection |
| `financials.ts`, `financial-observations.ts` | Deterministic metrics and factual observations |
| `timeline.ts` | Filing-date event projection |
| `quality/` | Structured quality findings and explanations |
| `process-dataset.ts` | Processing orchestration |
| `src/components/` | Presentation, charts, filters and source inspection |
| `src/lib/` | View model, formatting, story highlights, chart direction and carousel initialization |

Domain files in the table are under `src/domain/` unless otherwise specified. The UI uses precomputed metrics and does not calculate financial results.

The charts draw reported values on a linear INR scale and distinguish missing values from zero. The story carousel uses native radio controls and a small initialization script for automatic rotation. The script respects reduced-motion preferences and supports manual pause and resume. The source drawer, year selector, timeline filters and quality filters expose the supporting records and derived views.

## Delivery and trade-offs

The page is statically prerendered at build time. The public JSON copy is separately served as a static asset. Changes to the input require rebuilding and updating the public copy. This keeps deployment simple and avoids runtime credentials, while limiting the product to a single checked-in dataset.

Invalid roots produce a safe error view. Invalid or conflicting records remain inspectable and are excluded from affected processing. Unexpected rendering errors use the App Router error boundary. The source drawer exposes original fields and JSON. Malformed checked-in JSON prevents the build; the separate `processDatasetJson` helper returns a structured parse error for callers processing JSON text.

The app is intended for public fictional data. Introducing confidential filings would require a separate access-control and data-retention design before publication.
