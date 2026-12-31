# Chat 07

Act as a corporate data analyst.

Build two separate modules.

MODULE A: COMPANY TIMELINE

Convert all relevant filing records into chronological company events.

Support:

- Incorporation.
- Accounts filed.
- Annual returns.
- Share allotments.
- Loan registrations.
- Loan repayments.
- Director appointments.
- Director departures.
- Revised accounts.

Every event should include:

- Event date.
- Event title.
- Description.
- Filing ID.
- Filing type.
- Financial year, where applicable.
- Relevant source values.

Sort events by actual filing date.

Do not infer corporate events that are not supported by the source records.

MODULE B: ANOMALY ENGINE

Detect:

- Duplicate records.
- Mixed financial units.
- Revised financial statements.
- Missing financial years.
- Unusual financial fluctuations.
- Loan chronology inconsistencies.
- Invalid dates.
- Missing financial information.

For each anomaly, explain:

1. What was observed.
2. Why it matters.
3. How the application handled it.
4. Which filing records support the observation.

Distinguish actual contradictions from unusual but potentially valid information.

Do not label an anomaly as fraud.

Write tests for every identified issue in the supplied dataset.
