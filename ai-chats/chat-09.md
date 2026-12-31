# Chat 09

Act as a strict senior QA engineer reviewing a financial intelligence product before production release.

Do not assume that the current implementation is correct.

Inspect the entire project and test:

DATA VALIDATION

- Empty input.
- Invalid JSON.
- Missing fields.
- Unexpected filing types.
- Unknown financial units.
- Invalid dates.

FINANCIAL CORRECTNESS

- Rupees, lakhs and crores conversion.
- Negative profits.
- Revised accounts.
- Duplicate records.
- Missing financial years.
- Revenue growth calculations.
- Profit margin calculations.

TIMELINE

- Correct chronological ordering.
- Duplicate events.
- Revised filing events.
- Director changes.
- Missing dates.

UI

- Desktop responsiveness.
- Mobile responsiveness.
- Long company names.
- Large filing collections.
- Empty states.
- Error states.
- Missing financial values.

Also verify that:

- No financial values are fabricated.
- No original records are silently modified.
- All financial insights have supporting filing IDs.
- No duplicate filing is counted twice.
- The revised FY 2021–22 accounts are selected correctly.

First identify problems and reproduce them.

Then fix them one at a time.

Run the test suite and TypeScript checks after modifications.

Provide a report containing:

- Tests executed.
- Tests passed.
- Tests failed.
- Bugs discovered.
- Fixes applied.
- Remaining limitations.

Never claim tests passed without actually running them.
