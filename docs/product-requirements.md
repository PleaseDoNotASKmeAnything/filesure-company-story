# Product requirements — Company Story

## 1. Purpose and scope

Transform the supplied MCA-style records for Tarangini Packaging Private Limited into a responsive, understandable and traceable company story. Users should be able to review financial performance, follow corporate events and understand how questionable records were handled.

The assignment describes a single fictional company. The product must preserve the original JSON and derive its views from that data. It must not infer industry, address, CIN, reasons for performance changes or unrecorded events. The assignment’s stack is a preference; deterministic processing is a requirement. A backend or database is outside the current scope unless justified by a concrete need.

## 2. Users and needs

| User | Primary need | Successful outcome |
| --- | --- | --- |
| Business owner | Understand the company’s history and performance in plain language | Can identify major changes and locate their supporting records |
| Chartered accountant | Review figures, units, revisions and gaps | Can reconcile displayed values to accounts filings |
| Legal professional | Review director, capital and loan events in date order | Can inspect the filing and date for each event |
| Researcher or analyst | Compare years and investigate unusual observations | Can distinguish reported facts, missing information and quality flags |

## 3. Main user journey

1. Open the company overview and identify the company, incorporation details and record counts.
2. Review the revenue and profit trends, including the missing year and unusually low reported revenue.
3. Inspect a year to see its reported units, normalized INR values and source filing ID.
4. Explore the chronological timeline for incorporation, accounts, returns, capital, loans and director changes.
5. Open a quality observation to understand the rule, affected records and treatment applied.
6. Inspect the original record or revision alongside the processed interpretation to verify the story.

## 4. Essential functional requirements

| ID | Requirement |
| --- | --- |
| F1 | Load and validate the supplied JSON. Preserve every raw record and expose a meaningful error state for invalid input. Handle missing optional fields without inventing values. |
| F2 | Show company name, incorporation date, initial capital, initial directors, raw and distinct record counts, and selected supported historical events. Reference the incorporation filing. |
| F3 | Normalize reported financial values to INR using rupees × 1, lakhs × 100,000 and crores × 10,000,000. Retain original values and units. Preserve negative profit as a loss. |
| F4 | Show annual revenue and profit trends and a readable year-by-year view. Mark missing accounts years explicitly, with no zero substitution or interpolation. Calculate year-over-year changes only between adjacent available financial years with a valid nonzero baseline. |
| F5 | Deduplicate matching filing IDs and relevant record details in the primary view. Preserve both raw entries and explain the duplicate. Normalize supported date formats before comparing dates. |
| F6 | Use the explicitly revised S1171 for FY2021-22; retain S1166 for comparison. Explain the selection and show both reported versions. |
| F7 | Display a chronological timeline of incorporation, accounts, annual returns, allotments, loan registrations and repayments, director joins and departures, and revisions. Include filing date and ID. Avoid double-counting the duplicate. |
| F8 | Detect and explain duplicates, revisions, missing accounts years, unusual reported financial changes, inconsistent date formats and the unusual loan chronology. Preserve reported values and dates. Treat flags as observations for verification. |
| F9 | Link each material figure, event and observation to its source filing ID. For duplicates, distinguish the two raw occurrences where needed. Show derived values and the source fields clearly. |
| F10 | Provide responsive layouts, readable typography, sufficient contrast, keyboard-operable interactions and meaningful loading, empty and error states. Ensure charts have a textual or tabular equivalent. |

### Processing and interpretation

Use explicit, testable rules for normalization, selection and flags. Keep raw input, validated records, derived financial observations, timeline events and quality observations distinct. Record why an item was excluded or selected. Use simple factual descriptions such as “reported revenue fell” without attributing causes. An unusual value is not proof of error or wrongdoing.

For comparisons, show the basis and distinguish a move from loss to profit from a percentage change. A percentage change on revenue can be displayed when the preceding year has a positive value. For profit, show the absolute INR change and loss/profit status; avoid misleading percentages across zero or negative baselines. Any significance threshold for automated flags should be documented and tested. The supplied unusually low FY2023-24 value must be flagged without alteration.

## 5. Screens and sections

One responsive page with clearly named sections is sufficient. Separate routes are optional.

| Section | Contents |
| --- | --- |
| Company overview | Name, incorporation date, initial capital and directors, raw and distinct counts, concise sourced highlights |
| Financial performance | Revenue and profit charts, annual values, units, valid comparisons, missing-year marker, source details and revision comparison |
| Company timeline | Date-ordered events with type, factual description, filing ID and relevant amounts or names |
| Data quality | Observation list with plain-language explanation, affected IDs, and how each record was treated |
| Filing details | On-demand raw record view with original fields, normalized values where applicable, and links to related observations |

## 6. Source-grounded expected results

The input contains 18 raw records and 17 distinct IDs. S1081 occurs twice with equivalent details and differently formatted dates. The incorporation record S1001 reports 11 July 2016, ₹100,000 initial capital, Meera Joshi and Arvind Rao.

| Financial year | Revenue INR | Profit / loss INR | Primary filing |
| --- | ---: | ---: | --- |
| 2016-17 | 1,840,000 | -310,000 | S1014 |
| 2017-18 | 9,640,000 | 410,000 | S1042 |
| 2018-19 | 21,470,000 | 1,820,000 | S1081 |
| 2019-20 | 19,830,000 | -2,260,000 | S1129 |
| 2020-21 | Missing | Missing | No accounts record |
| 2021-22 | 41,290,000 | 2,980,000 | S1171, revised |
| 2022-23 | 63,800,000 | 5,400,000 | S1204 |
| 2023-24 | 891,000 | 77,000 | S1239 |
| 2024-25 | 112,460,000 | 10,230,000 | S1266 |

S1166 originally reports ₹40,290,000 revenue and ₹3,150,000 profit for FY2021-22. S1171 reports ₹41,290,000 and ₹2,980,000. Both remain inspectable.

S1239 reports ₹8.91 lakh revenue, compared with ₹6.38 crore in S1204 and ₹11.246 crore in S1266. Highlight the sharp decline and subsequent increase as reported, with no inferred cause. S1190 records a ₹12,000,000 repayment on 30 June 2019, before S1102 records registration of the same amount with Sample Bank on 20 January 2020. Flag the apparent chronology and preserve both dates.

Other events include the S1077 allotment of 15,000 shares raising ₹4,500,000, Arvind Rao’s departure in S1130 and Farah Khan’s arrival in S1131 on 2 December 2020, and annual returns S1015, S1043 and S1205. Do not infer shareholder identities from counts.

## 7. Edge cases

- Equivalent dates in ISO and day/month/year formats, including the two S1081 entries. Reject or flag unparseable dates without fabricating a replacement.
- Same ID with conflicting details. Preserve and flag the conflict rather than silently discarding a record.
- Multiple accounts filings for one year, including an explicit revision. Select S1171 for the supplied case and retain the original.
- Missing year, missing optional fields, zero values, negative profits and a zero comparison baseline. Missing and zero must remain distinct.
- Unknown units or malformed numeric values. Exclude invalid values from calculations and explain the issue.
- Loan events appearing out of input order or with repayment preceding registration. Sort by parsed date and flag the relationship without changing dates.
- Extreme changes on a shared chart scale. Keep small values accessible through labels, details or the annual table.

## 8. Measurable acceptance criteria

| ID | Verification |
| --- | --- |
| A1 | Valid input loads with 18 raw records and 17 distinct IDs. S1081 appears once in the primary history and both raw occurrences remain accessible. |
| A2 | All eight primary financial observations match the INR values in section 6 exactly, including both losses. FY2020-21 is shown as missing and the chart does not connect across the gap. |
| A3 | FY2021-22 selects S1171, displays its revised values and provides access to S1166. No year is counted twice. |
| A4 | Year-over-year revenue comparisons use adjacent years only. For example FY2022-23 to FY2023-24 is approximately −98.6%. No comparison spans the missing year. |
| A5 | Timeline ordering uses parsed filing dates, including 29/10/2019. S1190 precedes S1102 and the quality view references both IDs. |
| A6 | Quality observations cover the duplicate, revision, missing year, unusual revenue, date format and loan chronology. Each explains the treatment and links to relevant records where available. |
| A7 | Every displayed financial year and timeline event opens its source record. Original unit and value are visible alongside derived INR values. |
| A8 | Malformed JSON produces an actionable error without a crash. Missing optional fields render safely, and unknown units do not enter calculations. |
| A9 | At representative widths of 375, 768 and 1440 px, content remains readable and controls usable without page-level horizontal overflow. Interactive controls are keyboard accessible and have visible focus. |
| A10 | Execute tests for loading, normalization, duplicates, revisions, gaps, unusual values, chronology and missing optional fields. Compare calculations with independently calculated expected values and report actual test results. |

## 9. Optional features and exclusions

Optional enhancements include timeline type filters, a revenue/profit chart toggle and direct navigation to a filing detail panel. Add these only if they improve the core journey. Authentication, payments, live MCA integration, company search, predictive analytics, AI-generated financial calculations and a database are outside the supplied scope.

## 10. Production-quality expectations

- Use consistent typography, spacing and semantic colors. Label warnings with text and icons, and avoid implying misconduct.
- Make source inspection immediate and keep units, dates and selection rules visible. Format INR consistently using Indian digit grouping where helpful.
- Keep processing logic separate from presentation, validate boundaries and test rules independently. Document the chosen anomaly thresholds and limitations.
- Check keyboard navigation, contrast, responsive layouts and chart alternatives. Provide useful error recovery and avoid dead-end controls.
- Document setup, architecture, data-quality decisions and verified test results. The assignment also calls for a publicly accessible deployment and repository, complete unedited AI conversation exports in `ai-chats/`, and a 5–10 minute demo covering functionality, decisions and development process.

## 11. Scope boundaries

This PRD specifies the product and acceptance checks. It does not claim that an application has been implemented, deployed or tested. The supplied records are fictional and cannot establish causes for changes or discrepancies.
