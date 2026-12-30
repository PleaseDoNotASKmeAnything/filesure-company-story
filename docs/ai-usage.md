# AI tool usage disclosure

OpenAI Codex assisted with requirements analysis, architecture, TypeScript implementation, tests, interface design, QA and release documentation during this project conversation. The generated changes were checked with the repository's automated commands and local browser review as recorded in the release checklist.

The application does not call an LLM. Financial calculations, filing selection, anomaly detection and observations use deterministic TypeScript rules. No API key is required.

AI assistance can introduce errors. Review the code, source evidence and deployment settings before publishing. This disclosure covers the assistance visible in this project conversation.

# User prompts

## 1

I have been tasked with building a responsive web application that transforms a company's raw MCA-style filing records into an easy-to-understand company story. The application should visualize its financial performance, present important corporate events through a chronological timeline, and identify data inconsistencies, missing records, and anomalies while maintaining accuracy and traceability to the original filings.

I have attached the filings.json which contains the data of an imaginary company, go through the file and heres the detailed instructions about the task :

I am building a take-home assignment for FileSure (filesure.in).

The assignment is to build a responsive web application that transforms a fictional Indian company's raw MCA-style filings into a clear business story.

The application must help business owners, chartered accountants and lawyers understand:

1. What happened to the company over time.
2. How its revenue and profit changed.
3. What important corporate events occurred.
4. What problems or inconsistencies exist in its filings.
5. How the application handled those problems.

The application will be evaluated on:

- AI steering: 35 points.
- System architecture: 20 points.
- Functionality: 20 points.
- Presentation: 15 points.
- Design: 10 points.

I have provided:

- The complete assignment instructions.
- The original filings.json dataset.

Do the following task :

Do the following:

1. Convert the assignment into functional requirements.
2. Identify the target users and their needs.
3. Define the main user journey.
4. Identify essential features versus optional features.
5. Define the expected application screens and sections.
6. Identify important edge cases.
7. Define measurable acceptance criteria.
8. Suggest what would make this product feel production-ready rather than like a college project.

Do not write code.\
Do not assume information that is not present in the dataset.\
Do not introduce unnecessary features.

Produce a structured product requirements document (PRD).

## 2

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

## 3

Act as a principal software architect.

Based on the assignment and the completed dataset investigation, design a maintainable but lightweight application.

Preferred technology stack:

- Next.js
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- Recharts
- Zod
- date-fns
- Vercel

The application does not need a backend or database because the provided dataset is static.

Design the following processing pipeline:

Raw JSON\
→ Schema validation\
→ Date normalisation\
→ Financial unit normalisation\
→ Duplicate detection\
→ Revised filing selection\
→ Financial analysis\
→ Timeline generation\
→ Anomaly detection\
→ Business insight generation\
→ UI rendering

Define:

1. Folder structure.
2. TypeScript interfaces.
3. Data flow between modules.
4. Responsibilities of each module.
5. Error-handling strategy.
6. Testing strategy.
7. Component architecture.
8. Responsive design strategy.

Important architectural requirements:

- Never mutate the original source data.
- Preserve filing IDs and source values.
- Keep calculations deterministic.
- Separate data processing from UI components.
- Keep anomaly rules independent from financial calculations.
- Every generated insight should reference its supporting filing IDs.
- Never use an LLM to calculate financial metrics.
- Never invent missing financial information.

Create `docs/architecture.md`.

Do not start implementation until you have presented the architecture and explained the important trade-offs.

## 4

Act as a senior frontend engineer.

Set up the application using the agreed architecture.

Use:

- Next.js App Router.
- TypeScript.
- Tailwind CSS.
- shadcn/ui.
- Recharts.
- Zod.
- date-fns.
- Lucide icons.

Requirements:

1. Create a clean Next.js project.
2. Create the folder structure from the approved architecture.
3. Move or copy the supplied JSON into `public/data/filings.json`.
4. Configure global typography and styling.
5. Install only necessary dependencies.
6. Create the initial application layout.
7. Ensure the development server starts successfully.
8. Run TypeScript and lint checks.

Do not build the entire dashboard yet.

First establish a working foundation.

After implementation, explain:

- Files created.
- Dependencies installed.
- Commands executed.
- Any warnings or unresolved problems.

Do not claim something works unless you have actually verified it.

## 5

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

## 6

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

## 7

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

## 8

Act as a senior product designer and frontend engineer at a premium financial SaaS company.

Build the complete responsive interface for the FileSure company-story application.

The application should feel like a product ready for production on filesure.in.

DESIGN DIRECTION

- Professional financial intelligence aesthetic.
- Clean, restrained and minimal.
- Premium typography.
- Deep navy text.
- Off-white background.
- Subtle borders.
- Muted green for positive financial indicators.
- Muted orange/red for warnings.
- Consistent spacing.
- Excellent mobile responsiveness.

Avoid:

- Generic admin dashboard appearance.
- Excessive gradients.
- Unnecessary animations.
- Too many decorative icons.
- Overcrowded cards.
- Large empty sections.

REQUIRED SECTIONS

1. Company header and overview.
2. Key financial metrics.
3. Revenue chart.
4. Profit/loss chart.
5. Financial insights.
6. Company history timeline.
7. Director and shareholder changes.
8. Data-quality and anomaly report.
9. Expandable source filing details.

INTERACTION REQUIREMENTS

- Timeline events should be expandable.
- Charts should have useful tooltips.
- Financial years should be understandable.
- Warnings should reveal their supporting evidence.
- Users should be able to inspect original filing values.
- Missing data should be visibly distinguished from zero.

RESPONSIVENESS

Desktop:

- Balanced two-column analytical sections.
- Clear visual hierarchy.
- Appropriate content width.

Mobile:

- Single-column layout.
- Stacked financial charts.
- Readable numbers.
- Collapsible detail sections.
- No horizontal page overflow.

Use the existing data-processing modules.

Do not implement separate calculations inside React components.

Do not fabricate company information or financial observations.

## 9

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

## 10

Act as a principal product designer reviewing an application intended for chartered accountants, lawyers and business owners.

Evaluate the existing interface critically.

Review:

1. First impression.
2. Information hierarchy.
3. Typography.
4. Spacing.
5. Financial data readability.
6. Chart clarity.
7. Timeline usability.
8. Anomaly presentation.
9. Mobile experience.
10. Accessibility.

Ask yourself:

Can a first-time business owner understand the company's story in 60 seconds?

Can a CA trace a financial observation back to its original filing?

Can a lawyer distinguish an actual filing inconsistency from a suspicious but unverified observation?

Identify the five highest-impact design improvements.

Implement them without changing the underlying financial calculations or data-processing logic.

## 11

Act as a senior release engineer.

Prepare the project for public deployment.

Verify:

- Production build succeeds.
- TypeScript checks pass.
- No critical console errors.
- Static JSON loads correctly.
- All charts render.
- All routes work.
- Mobile layout works.
- Empty and error states work.
- No API secrets are exposed.
- No unnecessary dependencies remain.

Prepare:

- A complete README.
- Architecture documentation.
- Data-quality documentation.
- Local development instructions.
- Testing instructions.
- Deployment instructions.
- AI tool usage disclosure.

The application will be deployed publicly using Vercel and the code hosted on GitHub.

Do not fabricate a deployment URL or claim deployment succeeded unless it has been verified.

Provide a final release checklist.

## 12

You are an independent technical reviewer who did not build this application.

Your task is to determine whether this submission genuinely fulfils the FileSure assignment.

Compare the implementation against the original assignment.

Evaluate:

1. Data correctness.
2. Financial calculations.
3. Data-quality handling.
4. Timeline accuracy.
5. System architecture.
6. UI functionality.
7. Mobile responsiveness.
8. Empty, invalid and long input handling.
9. Source traceability.
10. Production readiness.

Identify any missing requirements.

Pay particular attention to mistakes that automated tests could detect.

Do not praise the implementation just to be encouraging.

Give me:

- Critical issues.
- Major issues.
- Minor issues.
- A prioritised fix list.
- A final readiness assessment.

Do not change code until I have reviewed your findings.

## 13

we will be making changes in the UI component of the website, the following changes are required :

1) Go through the website "[https://www.filesure.in/](https://www.filesure.in/)" and make the color composition of the website look exactly like the reference website, here's some sample code/hexcode for the color components: \
   ```css
   @theme {
     --color-brand: #A861B9;
     --color-brand-light: #F9F3FA;
     --color-brand-dark: #824692;

     --color-heading: #182837;
     --color-body: #606060;

     --color-surface: #FFFFFF;
     --color-border: #E5E5E5;
   }
   ```

2. in the overview,financials,timeline,dataquality buttons the redirection on tapping is working but its not highlights on which section we are actually present apart from the overview button so go through that and correct it.
3. The executive summary section : make the data story about the data look asthetic and minimal , make it looks soothing for the reader's eye and add neccessary effects to the components

## 14

1. in the overliew, timeline , financials and dataquality buttons the highlighted background isnt changing when tapping on any other than time line so make it such that the highlights component moves with the section assigned to particular button.
2. in the key finacnials there is no need to show the cr value in total numbers , you can remove 112460000 and 10230000
3. in the financial  perfromance section the revenue and profit&loss section is blank and showing no value for FY2020-21 , instead of keeping them blank use charts to show the flow of revenue and profit&loss , go through the complete data available and depending on that use any of the charts (pie chart, line chart, bar graph or any other) that suits the showcasing most and apply that to both the sections respectively

## 15

1. In the graphs , show the values of the particular year when the cursor hovers over their specific point.
2. in the view annual figures and sources, provide it a different section which enables the user to select which specific year data they want to see , dont show the whole data at once and if the user selects a year whose data is not available show output that no data is available for the input.
   1. the financial insights thats shown in the attached photo has some issues , first the dropdown arrow of show all 9 insights is not working, also remove the whole section and take it below the financial performance revenue curve and make it a single button "show insights" which then pops upp and shows the user the whole insights available

## 16

the show insight button on clicking isnt showing anything , correct it and also the dots in the grpah don't show the numerical value when hovered over

## 17

the view annual figure and sources , on selecting a given FY is not showing any data for the year and is set on showing the data only of FY2024-25 so allign the data of specific year to their respective data and when when on selecting the year give the data for the selected year also remove the "enter another year" option and instead of displaying 'FY 2020-21 No Accounts' simply show FY 2020-21 and when the user clicks on any year which has no data available then only show no data , also remove the drop down feature for view annual figures and sources , just show it as a section on the page

## 18

change the timeline format instead of showing it vertically show it horizontally with a scroll featrure available to scroll from left to right and make it scroll continuosly if the user is not specifically hovering over it , making it look like a continues motion of displaying timeline, also change the governance and ownership below the timeline , the refence layout has been attached ..

also while making the timeline make it look neat, minimal, asthetic and eyecatching , also add the entry and exit of the owners in the timeline if any individual left or joined.

## 19

in the timeline its showing the complete timeline of all the events but it has other buttons labelled 'Accounts & returns' , 'Governance' and 'Capital & loans' which dont show anything when clicked so align the data with specific section such that when a particular button is clicked it shows data regarding it.

## 20

in the data quality , the drop down is not showing all the 13 findings and the other buttons mentioned there such as confirmed, unverified , information on clicking are not showing anything

## 21

one issue there is that the even though the different sections are linked with their respective button i.e Overview, financial, timeline and data quality but only overview remains highlighted make it in such a way , that it highlight the section on which we are present

## 22

1. use the font Geist Mono for the whole written content, choose the fontsize yourself depending on the requirement.
2. add a dark mode enbaling button on the right top corner (represent it with a cresent moon) and a light mode enable (represent it with a sun).
3. use the attached image to replace the earlier filesure logo and also trim the earlier part of it to act as a favicon

## 23

the button enabling and disabling the theme mode is not working

## 24

fix the theme of revenue and profit and loss chart, dont change their color when the themes changed to dark , also in the graph change how the lines are shown , if there's an increase show it in a green color and if theres a decrease then show it in a red color

## 25

the spacing and look of the page isnt really nice and attractive at all, itskind of eye soring, use the refernece ttached video to take inspiration from and make necessary changes.

## 26

in the profit & loss chart instead of showing profit / loss when hovered over the point either show profit if there's profit or show loss if there's loss

## 27

change the executive summary and just show story at a glance and divided it onto three different sections showcasing one at a time and circulating between them automatically also allowing arrow options to change them.

also increase the content displayed in each of the section , make it in detailed for the user to understand more about the company using numerical data as well as sentences for each Latest Movement, Profit History, Coverage gap

## 28

the automatic scroll over **Latest movement** , **Profit history**  , **Coverage gap**   is not working

## 29

time to change should be 2.5 sec

## 30

now in the ai-usage.md file export the entire conversation from this chat and paste it there, just copy the prompts that i gave you and number it from starting to end and paste it in that file
