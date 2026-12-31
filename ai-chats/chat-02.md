# Chat 02

Act as a senior data engineer specialising in financial data systems.

Inspect the entire `input/filings.json` file.

I want a comprehensive data-quality audit before implementation begins.

Investigate:

1. Total number of raw records.
2. Filing types and their associated fields.
3. Financial units and conversion requirements.
4. Duplicate filing IDs and duplicate records.
5. Original and revised financial filings.
6. Date format inconsistencies.
7. Chronological contradictions.
8. Missing financial years.
9. Missing or invalid financial values.
10. Unusual revenue and profit movements.
11. Director changes.
12. Shareholder changes.
13. Share allotments and loan events.

For each finding, provide:

- A unique issue identifier.
- Affected filing IDs.
- Original source values.
- Why it matters.
- Whether it is a confirmed data-quality problem or simply unusual information.
- Recommended treatment.
- Whether the original record should be retained.

Pay special attention to the distinction between:

- A missing value and zero.
- A duplicate filing and a revised filing.
- A suspicious financial movement and an incorrect financial value.
- A chronological inconsistency and an event that is merely out of JSON array order.

Create `docs/data-quality-notes.md`.

Also produce a list of expected normalised financial values in INR.

Do not modify the source JSON.\
Do not write application code.\
Do not silently correct any suspicious data.
