# Data-quality audit — Tarangini Packaging Private Limited

## 1. Scope and evidence

Source: `input/filings.json`, inspected as supplied. The root note says the company and figures are fictional. The audit covers every element of `filings`. No source values have been changed. Dates below are filing dates from `filed`; the data does not separately establish the dates of underlying corporate actions.

The JSON contains **19 raw records, 18 distinct filing IDs, 18 records after removing the equivalent duplicate, and 8 primary annual accounts observations**. There are 10 raw accounts entries, 9 distinct accounts IDs and one superseded accounts version. The assignment describes 18 raw records and 17 distinct IDs. Those figures do not match the file. Use the parsed counts for implementation and tests.

The SHA-256 of the inspected source is `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C`. Every raw record should be retained, including duplicates and superseded versions. Derived views should carry source IDs and, for duplicate occurrences, source array positions.

### Filing inventory

| Form | Raw count | IDs | Form-specific fields |
| --- | ---: | --- | --- |
| Incorporation | 1 | S1001 | directors, capital_inr |
| Accounts | 10 | S1014, S1042, S1081 twice, S1129, S1166, S1171, S1204, S1239, S1266 | unit, revenue, profit, financial_year; S1171 also has note |
| Annual return | 3 | S1015, S1043, S1205 | financial_year, shareholders |
| Share allotment | 1 | S1077 | shares, raised_inr |
| Director left | 1 | S1130 | name |
| Director joined | 1 | S1131 | name |
| Loan registered | 1 | S1102 | lender, amount_inr |
| Loan repaid | 1 | S1190 | lender, amount_inr |

All records have id, form, filed and financial_year. Non-annual events have financial_year set to null. The absence of an annual period on these forms does not establish a missing accounts year. The source does not provide CIN, address, industry, shareholder identities, director identifiers or loan identifiers.

## 2. Findings and handling

Each finding below has a stable audit ID. Informational events are included to document coverage and should not automatically become warnings. **Retain** means preserve the original record or records unchanged in the raw source.

| Issue ID | Affected IDs and original evidence | Why it matters | Classification | Recommended treatment | Retain |
| --- | --- | --- | --- | --- | --- |
| DQ-01 | All records, 19 entries and 18 IDs. Assignment says 18 and 17. | Incorrect count assumptions would affect validation and summary totals. | Confirmed documentation mismatch | Derive counts from the file; report raw and distinct counts separately. | Yes |
| DQ-02 | S1081 occurs at array positions 7 and 8 (1-based). Both have Accounts, FY2018-19, lakhs, revenue 214.7, profit 18.2. Dates are `29/10/2019` and `2019-10-29`. | Counting both doubles the same reported accounts. The raw objects differ in date spelling. | Confirmed equivalent duplicate | Compare ID and relevant fields after date parsing. Use one in primary views, preserve both occurrences and record the reason. | Yes |
| DQ-03 | S1081 uses `29/10/2019`; all other dates use YYYY-MM-DD, including the other S1081 occurrence. | Lexical ordering and parsing can fail across formats. | Confirmed format inconsistency | Parse the explicit day/month/year format and ISO dates strictly. Preserve original strings alongside parsed dates. | Yes |
| DQ-04 | S1166 FY2021-22: 402.9 lakhs revenue, 31.5 lakhs profit, filed 2022-10-27. S1171: 412.9 and 29.8 lakhs, filed 2022-12-15, note `Revised`. | Both are distinct filings for the same period. The revision changes revenue by +₹1,000,000 and profit by −₹170,000. | Confirmed revision | Select S1171 for the primary year, retain S1166 as the earlier version and show both values. Do not treat the pair as duplicate IDs. | Yes |
| DQ-05 | No Accounts filing for FY2020-21. S1129 covers FY2019-20; S1166/S1171 cover FY2021-22. | A gap prevents a valid adjacent-year comparison. Absence in this dataset does not prove no filing exists elsewhere. | Confirmed coverage gap | Show missing accounts for FY2020-21. Use null/missing, leave a chart gap and skip comparisons across it. | Yes, all surrounding records |
| DQ-06 | S1239 FY2023-24: 8.91 lakhs revenue and 0.77 lakhs profit. S1204 FY2022-23: 6.38 crores and 0.54 crores. S1266 FY2024-25: 1124.6 lakhs and 102.3 lakhs. | Reported revenue drops about 98.6% then rises about 12,521.8%. Profit also falls and rebounds sharply. | Unusual reported movement, not a confirmed error | Flag for verification with the adjacent values and units. Keep the reported values and do not infer a cause or rescale them. | Yes |
| DQ-07 | S1190: Loan repaid, Sample Bank, ₹12,000,000, filed 2019-06-30. S1102: Loan registered, same lender and amount, filed 2020-01-20. | Repayment filing precedes registration filing for an apparently related loan. No loan ID or separate event dates establish a definitive match. | Confirmed ordering of filing dates, unusual possible contradiction | Show both dates and flag the apparent relationship for review. Preserve both records and avoid asserting a cause or changing dates. | Yes |
| DQ-08 | S1190 is at position 15 despite its 2019-06-30 date. S1129 at position 10 is dated 2021-01-12, before S1130/S1131 at positions 11–12 dated 2020-12-02. | Array position is not chronological order. This alone does not establish an invalid event. | Confirmed array ordering difference, not a filing error | Sort a derived timeline by parsed filing date. Use a stable tie order for same-day records and leave source order intact. | Yes |
| DQ-09 | S1014 reports profit −₹310,000; S1129 reports −22.6 lakhs (−₹2,260,000). S1042 and S1081 report positive profit. | Negative profit denotes a loss and affects comparisons. | Valid reported values, not a quality error | Preserve signs, label losses and show absolute profit changes around sign changes. Do not replace losses with zero. | Yes |
| DQ-10 | S1001 lists Meera Joshi and Arvind Rao. S1130 lists Arvind Rao as Director left on 2020-12-02; S1131 lists Farah Khan as Director joined on the same date. | These filings establish recorded director changes; same-day events do not establish a causal replacement. | Informational, no confirmed defect | Show the initial directors and both changes with IDs and dates. Avoid inferring unrecorded changes or current legal status. | Yes |
| DQ-11 | S1015 FY2016-17: shareholders 2. S1043 FY2017-18: 2. S1205 FY2022-23: 5. | The reported count rises by 3 between the latter two observations. Intervening counts and identities are unavailable. | Informational, incomplete coverage | Display counts by reported year. Do not infer individual transfers, an exact change date or counts for missing returns. | Yes |
| DQ-12 | S1077: Share allotment, 2019-02-15, 15,000 shares, raised_inr 4,500,000. | This is a capital event; the amount is already in INR. No recipients or share class are given. | Informational, no confirmed defect | Show the reported shares and amount with the filing ID. Do not infer ownership or add the amount to revenue. | Yes |
| DQ-13 | S1001: Incorporation, 2016-07-11, capital_inr 100,000, financial_year null. S1077, S1102, S1190, S1130 and S1131 also have null financial_year. | Capital is an INR amount, while null year is expected for these non-annual records. | Informational, not missing financial values | Display incorporation capital separately; keep null year as not supplied. Do not assign an accounts year based on filing date. | Yes |
| DQ-14 | All 10 Accounts entries have numeric revenue, profit and a recognized unit. No Accounts entry contains a null or zero revenue or profit. | Missing, zero and invalid values have different meanings. Other forms do not report accounts values. | Confirmed validation result, no invalid financial values found | Preserve absent fields as absent. For future invalid numbers or units, flag and exclude affected values from calculations; accept an actual numeric zero as zero. Never fill missing values with zero. | Yes |
| DQ-15 | S1014 uses rupees; S1042, S1081, S1129, S1166, S1171, S1239 and S1266 use lakhs; S1204 uses crores. | Comparing raw numbers across units creates false trends. | Confirmed mixed units, valid representation | Normalize to INR before comparison; keep original value and unit. Fields ending in `_inr` are already INR. | Yes |
| DQ-16 | S1015, S1043 and S1205 are the only Annual return records. No returns are supplied for the other years in the accounts range. | A complete shareholder history cannot be reconstructed from three counts. | Coverage limitation, no proof of missing statutory filings | Mark unreported shareholder counts as unavailable if shown. Keep this separate from the FY2020-21 accounts gap. | Yes, all supplied records |

## 3. Financial normalization

Conversion factors are rupees × 1, lakhs × 100,000 and crores × 10,000,000. Use decimal-safe arithmetic and validate units before calculation. All amounts in the tables below are INR unless explicitly labelled otherwise. Preserve original precision and signs.

### Every raw Accounts occurrence

| ID | FY | Reported unit | Reported revenue | Reported profit | Revenue INR | Profit INR | Treatment |
| --- | --- | --- | ---: | ---: | ---: | ---: | --- |
| S1014 | 2016-17 | rupees | 1,840,000 | -310,000 | 1,840,000 | -310,000 | Primary |
| S1042 | 2017-18 | lakhs | 96.4 | 4.1 | 9,640,000 | 410,000 | Primary |
| S1081, position 7 | 2018-19 | lakhs | 214.7 | 18.2 | 21,470,000 | 1,820,000 | Primary representative |
| S1081, position 8 | 2018-19 | lakhs | 214.7 | 18.2 | 21,470,000 | 1,820,000 | Equivalent duplicate, exclude from totals |
| S1129 | 2019-20 | lakhs | 198.3 | -22.6 | 19,830,000 | -2,260,000 | Primary |
| S1166 | 2021-22 | lakhs | 402.9 | 31.5 | 40,290,000 | 3,150,000 | Original version, superseded |
| S1171 | 2021-22 | lakhs | 412.9 | 29.8 | 41,290,000 | 2,980,000 | Primary revised version |
| S1204 | 2022-23 | crores | 6.38 | 0.54 | 63,800,000 | 5,400,000 | Primary |
| S1239 | 2023-24 | lakhs | 8.91 | 0.77 | 891,000 | 77,000 | Primary, flagged for verification |
| S1266 | 2024-25 | lakhs | 1124.6 | 102.3 | 112,460,000 | 10,230,000 | Primary |

### Other monetary fields

| ID | Source field | Reported and normalized INR | Treatment |
| --- | --- | ---: | --- |
| S1001 | capital_inr | 100,000 | Initial capital |
| S1077 | raised_inr | 4,500,000 | Amount raised for 15,000 shares |
| S1102 | amount_inr | 12,000,000 | Registered loan amount |
| S1190 | amount_inr | 12,000,000 | Repaid loan amount |

These amounts are not revenue or profit. Do not sum the loan records as two borrowings or infer a net balance without a verified loan relationship.

### Expected primary annual series

| FY | Source ID | Revenue INR | Profit INR | Revenue change vs previous FY | Profit change INR |
| --- | --- | ---: | ---: | ---: | ---: |
| 2016-17 | S1014 | 1,840,000 | -310,000 | — | — |
| 2017-18 | S1042 | 9,640,000 | 410,000 | +423.9% | +720,000 |
| 2018-19 | S1081 | 21,470,000 | 1,820,000 | +122.7% | +1,410,000 |
| 2019-20 | S1129 | 19,830,000 | -2,260,000 | −7.6% | −4,080,000 |
| 2020-21 | None | Missing | Missing | — | — |
| 2021-22 | S1171 | 41,290,000 | 2,980,000 | — | — |
| 2022-23 | S1204 | 63,800,000 | 5,400,000 | +54.5% | +2,420,000 |
| 2023-24 | S1239 | 891,000 | 77,000 | −98.6% | −5,323,000 |
| 2024-25 | S1266 | 112,460,000 | 10,230,000 | +12,521.8% | +10,153,000 |

Revenue change is (current − previous) ÷ previous × 100, rounded to one decimal. Comparisons require consecutive financial years and a positive prior revenue. Profit change is the absolute signed difference, avoiding misleading percentages across losses. For example, S1239 profit falls from ₹5,400,000 to ₹77,000 and S1266 rises to ₹10,230,000. These movements are observations, not explanations of business causes.

## 4. Implementation and validation guidance

- Preserve raw input and keep normalized dates, amounts, deduplication decisions and revision selection in derived records with source references.
- Check same-ID records for matching substantive fields. If an ID recurs with conflicting content, retain and flag both for review instead of silently selecting one.
- Use the explicit revision note and same financial year for S1171. If future records have ambiguous versions, flag the ambiguity rather than assuming the latest filing is always authoritative.
- Treat missing fields on unrelated forms as inapplicable. Validate required Accounts fields separately and avoid coercing null, empty strings or invalid numbers to zero.
- Parse only supported date formats, validate actual calendar dates and sort by the parsed date. The source contains filing dates only.
- Test the expected counts, all normalized amounts, duplicate equivalence, revision selection, missing year, anomalous movements and loan date ordering against the tables above. Test invalid units, missing values and genuine zeros separately as synthetic cases.
- Display unusual observations with affected IDs and the treatment applied. No finding establishes wrongdoing or a reason for an unusual value.

This audit records inspection and expected results. It does not claim application tests have been run.
