# Chat 05

Act as a senior TypeScript data engineer.

Implement the data processing layer using the actual supplied JSON structure.

Create separate modules for:

1. Schema validation.
2. Date normalisation.
3. Financial unit conversion.
4. Duplicate detection.
5. Revised filing handling.
6. Data-quality reporting.

Requirements:

FINANCIAL NORMALISATION

Support:

- Rupees.
- Lakhs.
- Crores.

Convert financial values into INR while retaining:

- Original value.
- Original unit.
- Normalised INR value.

DATE NORMALISATION

Support the date formats found in the source data.

Reject invalid or ambiguous dates instead of silently interpreting them.

DUPLICATE DETECTION

Detect duplicate records using appropriate filing identity and content checks.

Do not remove legitimate revised filings.

REVISED FILINGS

When a revised filing exists:

- Select it for primary financial analysis.
- Retain the original record.
- Generate a revision history entry.
- Make the selection explainable.

DATA QUALITY

Create a structured list of warnings and errors.

Every issue must contain:

- Issue ID.
- Severity.
- Description.
- Affected filing IDs.
- Recommended treatment.
- Whether it affects financial calculations.

Do not alter the original JSON.

Write unit tests for each function before considering this module complete.
