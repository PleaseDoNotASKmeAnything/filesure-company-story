# Testing

## Automated checks

Run `npm ci` with Node.js 24, then run `npm run check`. This runs TypeScript, ESLint, Vitest and the production build in sequence.

Individual commands are available.

| Command | Checks |
| --- | --- |
| `npm run typecheck` | TypeScript without emitting files |
| `npm run lint` | ESLint |
| `npm test` | Domain, supplied-data, integrity and UI rendering tests |
| `npm run test:watch` | Interactive test watch mode |
| `npm run build` | Optimized Next.js production build |

Tests cover date and unit validation, duplicate and revision handling, financial comparisons, missing values, anomalies, timeline ordering, source integrity and rendered empty/error states. A test checks that the public JSON matches the original byte for byte.

GitHub Actions runs the same checks on pushes and pull requests. Browser interaction and assistive-technology testing still require manual review.

## Production smoke test

Run `npm run build` followed by `npm run start`. Open the URL printed by Next.js.

1. Confirm the overview, revenue and profit charts render.
2. Inspect the latest revenue source and the revised FY 2021–22 accounts.
3. Expand annual figures, timeline events and a quality finding. Open the evidence and close the drawer using Escape.
4. Check timeline and quality filters, keyboard focus and the skip link.
5. Check a narrow mobile viewport for stacked sections and page overflow.
6. Open `/data/filings.json` and confirm it contains the supplied data. An unknown route should return a 404.
7. Check the browser console for unexpected errors.

Empty and invalid inputs are tested with fixtures. The production page uses the checked-in dataset and has no public upload endpoint.
