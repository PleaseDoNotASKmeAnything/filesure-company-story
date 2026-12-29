# FileSure — Company Story from MCA Filings

## 1. Project Overview

FileSure is a web application that transforms raw company filing records into an understandable, chronological story of a company's business, financial performance, and corporate changes.

Company filings often contain fragmented information spread across multiple documents and financial years. Understanding the company's history requires users to manually examine filings, compare financial figures, identify changes, and investigate inconsistencies.

FileSure aims to simplify this process by converting structured filing data into a clear, interactive company overview.

The application will use the supplied fictional company, **Tarangini Packaging Private Limited**, as its demonstration dataset.

## 2. Problem Statement

Company filings contain valuable information, but the information is not always easy to interpret.

A user examining multiple years of filings may need to:

- Understand the company's incorporation and corporate history.
- Track revenue and profit trends over different financial years.
- Identify changes in directors and shareholders.
- Understand share allotments and registered loans.
- Identify missing, duplicate, revised, or inconsistent records.
- Distinguish actual business events from potential data-quality issues.

The goal is to reduce this manual effort by presenting the information in a structured, visual, and understandable format.

## 3. Target Users

The application is designed for:

- **Chartered Accountants:** To quickly review a company's financial and filing history.
- **Lawyers and Legal Professionals:** To understand corporate changes and important filing events.
- **Business Owners:** To obtain a high-level understanding of a company's historical performance.
- **Researchers and Analysts:** To examine company trends and identify unusual patterns in historical records.

The interface should be understandable to users who may not have technical knowledge of financial data processing.

## 4. Project Objectives

The primary objectives are:

1. Convert raw filing records into structured and normalized information.
2. Present a chronological timeline of important company events.
3. Visualize year-by-year revenue and profit trends.
4. Identify missing, duplicate, revised, and potentially inconsistent records.
5. Explain data-quality issues in plain business language.
6. Preserve traceability between displayed information and its original filing records.
7. Provide a responsive interface that works on desktop, tablet, and mobile devices.

## 5. Scope of the Application

### 5.1 Company Overview

Display a high-level summary of the company, including:

- Company name.
- Incorporation date.
- Initial share capital.
- Initial directors.
- Number of filing records.
- Important historical events.

Only information supported by the supplied dataset should be displayed.

### 5.2 Financial Performance

Display financial performance across available financial years.

The financial section should include:

- Annual revenue.
- Annual profit or loss.
- Revenue trend visualization.
- Profit trend visualization.
- Year-over-year comparisons where valid.
- Missing financial-year indicators.
- Relevant explanations for significant changes.

All financial figures should be normalized to Indian Rupees (INR) before comparison.

### 5.3 Company Timeline

Create a chronological timeline of important corporate events, including:

- Company incorporation.
- Annual financial filings.
- Annual returns.
- Share allotments.
- Loan registrations and repayments.
- Director appointments and resignations.
- Revised filings.

Each event should include its relevant filing identifier and available date.

### 5.4 Data Quality and Anomaly Detection

The application should identify and explain potential data-quality issues.

Examples include:

- Duplicate filing records.
- Revised financial filings.
- Missing financial years.
- Unusual financial changes.
- Inconsistent date formats.
- Events whose dates appear chronologically unusual.

Anomalies must be presented as observations requiring attention, not automatically treated as errors or evidence of wrongdoing.

### 5.5 Filing Traceability

Users should be able to understand where displayed information originated.

Where possible, every important event, financial observation, and anomaly should reference its original filing ID.

The application should preserve the distinction between original source data and processed or normalized information.

## 6. Dataset Description

The supplied dataset represents the fictional company **Tarangini Packaging Private Limited**.

It contains records relating to:

- Incorporation.
- Financial statements.
- Annual returns.
- Share allotments.
- Loan registrations and repayments.
- Director appointments and resignations.

The dataset contains:

- 18 raw filing records.
- 17 distinct filing IDs.
- One duplicated filing record involving filing ID `S1081`.
- Financial information spanning multiple financial years.
- A revised financial filing for FY2021-22.
- A missing financial year in the accounts data.

The source JSON must be retained without destructive modifications.

## 7. Data Processing and Business Rules

The following rules must be followed throughout the application.

### 7.1 Financial Unit Normalization

All financial values must be converted into INR before calculations or comparisons.

| Original Unit |  Conversion to INR |
| ------------- | -----------------: |
| Rupees        |          Value × 1 |
| Lakhs         |    Value × 100,000 |
| Crores        | Value × 10,000,000 |

The original reported value and unit should remain available for traceability.

### 7.2 Duplicate Records

Duplicate records must be identified using filing identifiers and relevant record details.

The duplicate `S1081` record should not be counted twice in the primary company history or financial analysis.

The original source record must remain preserved.

### 7.3 Revised Filings

When multiple versions of a filing exist, the revised filing should be used for the primary financial presentation where appropriate.

The original version should remain accessible so users can understand that a revision occurred.

For FY2021-22, the revised filing `S1171` should be used as the primary financial observation, while the original filing `S1166` remains available for comparison.

### 7.4 Missing Financial Information

Missing information must not be interpreted as zero.

FY2020-21 has no accounts filing in the supplied dataset.

The application must represent this as missing information rather than inventing a financial value or interpolating between surrounding years.

### 7.5 Unusual Financial Values

Unusual values should be flagged and explained without silently modifying them.

For example, FY2023-24 reports revenue of ₹8.91 lakh, compared with ₹6.38 crore in FY2022-23 and ₹11.246 crore in FY2024-25.

This should be highlighted as an unusual reported value requiring verification. The application must not assume that the value is incorrect.

### 7.6 Chronological Inconsistencies

The dataset contains a loan repayment record dated 30 June 2019 and a corresponding loan registration record dated 20 January 2020.

The application should preserve both dates and highlight their unusual chronological relationship.

It must not automatically change either date or assume why the discrepancy exists.

### 7.7 Unknown Information

The application must not invent information that is absent from the dataset.

This includes:

- Company industry.
- Company address.
- CIN.
- Unreported financial figures.
- Unrecorded director changes.
- Reasons for unusual financial performance.
- Reasons for filing inconsistencies.

## 8. Technical Expectations

The application should follow a modular and maintainable architecture.

**Preferred technology stack:**

| Layer           | Technology     |
| --------------- | -------------- |
| Framework       | Next.js        |
| UI              | React          |
| Language        | TypeScript     |
| Styling         | Tailwind CSS   |
| Components      | shadcn/ui      |
| Charts          | Recharts       |
| Validation      | Zod            |
| Date utilities  | date-fns       |
| Icons           | Lucide         |
| Version control | Git and GitHub |
| Deployment      | Vercel         |

The application should use deterministic data-processing logic. Financial calculations and anomaly detection must be implemented through explicit rules rather than relying on an LLM to generate numerical results.

A backend or database is not required unless a clearly justified need emerges.

## 9. User Experience and Design Requirements

The application should provide a clean, professional, and responsive experience.

Important design principles:

- Present complex information in simple language.
- Prioritize important company insights.
- Use charts where they improve understanding.
- Clearly distinguish missing information from zero values.
- Visually identify revised filings and anomalies.
- Provide meaningful loading, empty, and error states.
- Ensure the application is usable on mobile devices.
- Maintain readable typography, sufficient contrast, and accessible interactions.

The interface should feel like a professional company research and analysis tool rather than a raw data dashboard.

## 10. Testing and Validation

The application should be tested against the following scenarios:

- Valid dataset loading.
- Invalid or malformed JSON.
- Duplicate filing detection.
- Revised filing selection.
- Financial unit normalization.
- Missing financial years.
- Unusual financial values.
- Chronologically inconsistent events.
- Missing optional fields.
- Responsive behavior on different screen sizes.

Financial calculations should be checked against independently calculated expected values.

The application must not claim that a test has passed unless it has actually been executed.

## 11. Deliverables

The final submission should include:

1. **Live Application:** A publicly accessible deployed application.
2. **GitHub Repository:** Public repository containing the complete source code.
3. **Documentation:** README, architecture notes, assignment description, and data-quality notes.
4. **AI Conversation Exports:** Complete and unedited Markdown exports of the AI conversations used during development, stored inside the `ai-chats/` directory.
5. **Demo Video:** A 5–10 minute walkthrough showing the application, its functionality, technical decisions, and development process.

## 12. Definition of Done

The project will be considered complete when:

- [ ] The application loads and processes the supplied dataset successfully.
- [ ] Financial figures are normalized correctly into INR.
- [ ] Duplicate and revised filings are handled appropriately.
- [ ] Missing financial information is represented correctly.
- [ ] Important corporate events appear in chronological order.
- [ ] Financial trends are visualized accurately.
- [ ] Data-quality issues are detected and explained.
- [ ] Important information can be traced to its filing ID.
- [ ] The interface is responsive and usable.
- [ ] Tests and validation checks have been executed.
- [ ] The application is deployed and publicly accessible.
- [ ] The GitHub repository is public.
- [ ] Required documentation and AI chat exports are included.
- [ ] The demo video is ready for submission.

## 13. Guiding Principle

**The application should make company filings easier to understand without changing what the underlying data actually says.**

Accuracy, transparency, traceability, and clarity take priority over producing an overly confident or speculative company narrative.
