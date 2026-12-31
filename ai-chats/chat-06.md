# Chat 06

Act as a financial data analyst and senior TypeScript engineer.

Implement the financial analysis layer using only validated and normalised filing data.

Calculate:

1. Revenue by financial year.
2. Profit/loss by financial year.
3. Year-on-year revenue growth.
4. Year-on-year profit movement.
5. Profit margins.
6. Highest reported revenue.
7. Lowest reported revenue.
8. Most profitable year.
9. Loss-making financial years.
10. Missing financial years.

Important rules:

- Use revised accounts for primary reporting.
- Do not count duplicate filings twice.
- Missing values must remain missing.
- Never interpolate financial values.
- Do not calculate percentage growth when the previous value is missing or zero.
- Handle negative profits correctly.
- Preserve the financial year association.
- Make every metric traceable to its source filing IDs.

Also generate deterministic business-friendly observations.

Examples:

- Significant revenue growth.
- Revenue contraction.
- Transition from loss to profit.
- Loss-making financial years.
- Unusual financial fluctuations.

Avoid unsupported claims about why financial changes occurred.

Create unit tests with expected results based on `docs/data-quality-notes.md`.
