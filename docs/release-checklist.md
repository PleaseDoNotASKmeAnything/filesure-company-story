# Release checklist

## Local verification

- [x] Clean locked install completed with Node.js 24.19.0 and npm 12.2.2.
- [x] TypeScript and ESLint passed.
- [x] Vitest passed 88 tests across 19 files.
- [x] Next.js production build succeeded and prerendered the story.
- [x] Production server returned HTTP 200 for `/` and `/data/filings.json`; an unknown route returned 404.
- [x] Public JSON parsed successfully with 19 records and matches the source file byte for byte.
- [x] Revenue and profit charts rendered in the local production browser.
- [x] Desktop and 375-pixel mobile layouts were reviewed. The mobile page had no horizontal overflow.
- [x] Timeline filtering and revised-account evidence inspection worked in the browser.
- [x] Browser warning and error logs were empty during the checked interactions.
- [x] Empty and invalid input states were covered by automated tests. The static site has no public upload route.
- [x] Direct dependencies were reviewed against application and tooling usage. The npm install audit reported zero vulnerabilities.
- [x] Common credential patterns were checked in repository files, reachable Git history and built static assets. No matches were found. Application source contains no environment-variable access or external API calls.
- [x] Node 24, the lockfile, a public-data integrity test and GitHub Actions checks are configured.

The install reported that ESLint 9 is deprecated. The current lint configuration passes; review a compatible ESLint upgrade during dependency maintenance. Pattern scans do not replace a comprehensive secret audit.

## Publication

- [ ] Review the fictional source data and all files intended for public access.
- [ ] Commit the intended changes and push to the correct GitHub repository.
- [ ] Confirm the GitHub Actions run passes on the pushed commit.
- [ ] Import the repository into Vercel with the Next.js preset and Node.js 24.
- [ ] Confirm the Vercel build succeeds and record its actual deployment URL.
- [ ] Verify the URL while signed out if the site is intended to be public.
- [ ] Repeat the [production smoke test](testing.md#production-smoke-test) against that URL.

No GitHub push or Vercel deployment was performed during this release preparation. No public URL has been verified.
