# FileSure Company Story

Next.js foundation and deterministic filing-processing layer for the company story. The dashboard is planned in [the architecture document](docs/architecture.md).

## Local development

Use Node.js 24 (the version used for setup) and npm.

1. Run `npm ci` to install the locked dependencies.
2. Run `npm run dev` and open the local URL printed by Next.js.
3. Run `npm run typecheck`, `npm run lint` and `npm test` to check the project.
4. Run `npm run build` to check a production build.

## Data

`input/filings.json` is the original supplied file. `public/data/filings.json` is a byte-for-byte copy for the requested public data location. If the supplied dataset changes, update the copy and verify the hashes match. Neither file should be rewritten by data processing.

## Structure

- `src/app/` contains the App Router shell and global styles.
- `src/components/ui/` contains locally owned shadcn/ui-style primitives.
- `src/domain/` contains validation, normalization, duplicate detection, revision selection and quality reporting.
- `src/domain/timeline.ts` projects distinct filings into filing-date events, including superseded and revised accounts.
- `src/domain/quality/anomalies.ts` explains findings with classification, evidence, handling and recommended treatment.
- `tests/domain/` contains unit and supplied-data integration tests.
- `docs/` contains the assignment, requirements, audit and architecture.

## Processing

The pure `processDataset` function in `src/domain/process-dataset.ts` accepts parsed JSON as unknown. Its result includes the original source occurrences, normalized records, unique records, primary accounts, revision history and structured quality issues. Filing references contain the ID and zero-based source index.

Invalid records are retained in the source registry and excluded from processing. Conflicting IDs and ambiguous accounts versions are excluded from primary selection. Dates accept ISO or unambiguous day-first slash notation. Monetary conversion requires whole, safe-integer INR values. The 90% revenue-change rule flags observations for review and does not change values.

The result also includes `financialAnalysis` and `financialObservations`. Annual metrics reference selected filings; comparisons reference both years. Missing years have null metrics and boundary references. Margins are profit divided by positive revenue, expressed as a percentage. Revenue growth requires a positive prior-year revenue and consecutive reported years. Profit movement is the signed INR difference. Percentages retain full calculation precision until display.

The observation rules identify losses, loss-to-profit transitions, revenue contractions, growth of at least 50%, and unusual absolute revenue changes of at least 90%. These thresholds are screening choices. Tied extrema are all returned, and unresolved versions are marked unavailable.

The processing result includes `timeline` and `anomalies`. Timeline dates are filing dates, with original source values and indices attached. Anomaly rules also screen same-sign profit changes of at least 90%. A possible loan relationship is flagged for review using lender and amount, without asserting a verified loan match.

The supplied file contains 19 records and 18 distinct IDs. See [the audit](docs/data-quality-notes.md) for expected values and limitations.
