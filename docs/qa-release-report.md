# Release QA report

## Scope and results

The existing suite initially passed all 63 tests. Targeted regression runs then produced 5 failures in the data-safety suite and 4 failures in the UI-fixture suite. The latter exposed the lack of an injectable view fixture and prevented empty-state verification. The JSON-text parser was an uncovered capability gap.

The final automated run passed **84 tests across 17 files**, with **0 failed**. TypeScript, ESLint and the production build passed. The source JSON SHA-256 remained `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C`.

## Tests executed

- Root validation, empty input, malformed JSON text, missing fields, unknown forms and units, invalid and ambiguous dates.
- INR conversion for rupees, lakhs and crores, signed profits, margins, year-on-year comparisons, safe-integer boundaries, revisions, duplicates and missing years.
- Timeline order, duplicate suppression, revised filings, director changes and invalid-date exclusion.
- Supplied-data anomaly evidence, sourced financial observations, deep-frozen input and source-file integrity.
- Server-rendered empty/error states, escaped long names and bounded initial rendering for 2,000 filings.
- Browser checks at desktop and 375 px mobile sizes for the actual story and temporary synthetic fixtures. Checked zero versus unavailable figures, long-name disclosure, evidence inspection, list expansion and horizontal page overflow.
- `npm run typecheck`, `npm run lint`, `npm test` and `npm run build`.

## Bugs and fixes

| Finding | Reproduction | Fix |
| --- | --- | --- |
| Invalid revision silently fell back to the original | Original accounts plus a later revised filing with null profit | Block the year from primary analysis and retain all source references. |
| Invalid occurrence did not block a conflicting valid ID | Same ID with a valid record and an invalid date | Exclude the ID group and mark affected accounts years unavailable. |
| Invalid accounts were labelled as an absent year | Invalid FY2020-21 accounts between valid years | Distinguish unavailable accounts from a genuinely missing year. |
| Safe individual amounts could crash comparison | Opposite-sign profits near the safe integer limit | Return a null affected difference with a structured range issue. |
| Empty and invalid views lacked dedicated presentation | Empty and invalid synthetic datasets | Add explicit empty states and a rendering error boundary. |
| Long names dominated the viewport | Unbroken synthetic company name | Clamp the heading and provide an expandable full name. |
| Large collections rendered excessive initial markup | 2,000 director filings in a development preview | Render timeline, people and register rows in bounded client-side batches. |
| JSON syntax errors lacked a structured parsing result | Malformed JSON text | Add `processDatasetJson` with an explicit parse error result. |

The first large-preview request took 11.4 seconds in development. A later, simplified preview after the list refactor took 495 ms including route compilation. These are local observations from different preview renders, not a controlled performance benchmark.

## Verification notes

The supplied data still selects S1171 for FY2021-22, counts S1081 once, preserves negative profits and marks FY2020-21 missing. Original records are retained. No financial insights are generated without source references.

After removing the temporary QA route, stale generated Next.js development types caused one TypeScript check to fail. Regenerating route types with `next typegen` resolved it. The subsequent checks passed.

## Remaining limitations

- The application uses a static bundled dataset. Invalid source JSON prevents the Next.js build; the JSON-text helper is available for callers that parse text explicitly.
- Large datasets still require sending the source registry and event data to the client. Pagination bounds rendered rows, and a production-scale load test remains necessary.
- Browser checks were interactive and targeted. No automated cross-browser, screen-reader or sustained-load suite was run.
- Loan chronology is a possible relationship based on lender and amount; the source has no loan identifier or separate event dates.
