# Company story design review

## Assessment

The original interface had a restrained visual identity and consistent panels. Its opening screen primarily presented metadata and figures, leaving readers to assemble the story themselves. Source inspection was available, although its purpose was easy to miss. The quality labels “Review” and “Confirmed” lacked context.

| Area | Assessment and response |
| --- | --- |
| First impression | The company name was prominent, while the business takeaway was delayed. Added a sourced summary near the top. |
| Information hierarchy | Metadata, metrics and insights competed for attention. The summary now precedes the key financials. |
| Typography | The navy text and restrained type scale worked well. Increased the legibility of source labels and financial notes. |
| Spacing | Panels were consistent but the summary required substantial scrolling. Kept the summary in one surface with a stacked mobile layout. |
| Financial readability | Compact amounts hid precision and large growth could dominate interpretation. Added exact INR values and comparison amounts alongside the reported movement. |
| Chart clarity | The bars showed trends, but absent values could resemble zero. Added coverage and zero labels, INR context and a loss legend. |
| Timeline usability | Filing IDs were hidden until expansion and the chronological list was difficult to scan. Added category filters and visible filing references. |
| Anomaly presentation | Badge wording was ambiguous. Added explicit classifications, previews and filters while keeping handling and evidence expandable. |
| Mobile experience | Charts and panels stacked, but dense detail made scanning slow. Kept the single-column layout and enlarged interactive targets. |
| Accessibility | Existing focus indicators and native disclosures provided a base. Added a skip link, named filter groups, pressed states and table headers. |

## Five changes

1. **Story at a glance** uses existing observations and coverage data to surface the latest movement, a reported loss-to-profit transition and a gap when available. Each item links to its supporting filings. Gap references are labelled as adjacent filings.
2. **Financial precision and provenance** shows exact INR alongside compact figures and provides a clearly labelled annual figures table. The latest movement includes the reported amounts being compared.
3. **Chart interpretation** labels absent and zero values separately and explains the loss colour. The annual table provides a non-chart route to the figures.
4. **Timeline navigation** adds filing-category filters and exposes filing IDs in collapsed events. Expanding an event opens its description and source control.
5. **Quality triage and accessible controls** separates confirmed data conditions, unverified observations and filing information. Findings retain their explanation, handling and evidence. Keyboard navigation includes a skip link and labelled controls.

## Review limits

The summary uses deterministic observations already produced by the application. It can omit a topic when the dataset has no corresponding observation. A confirmed data condition does not establish wrongdoing. Source data and financial processing remain unchanged.

Desktop and narrow mobile views, timeline filtering and the evidence drawer were checked in the local browser. A dedicated screen-reader and full WCAG audit remain outstanding.
