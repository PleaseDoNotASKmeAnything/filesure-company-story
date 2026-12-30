# Deploying to Vercel

## Before publishing

1. Review the supplied fictional data and repository contents for information that should not be public. Both JSON copies are intentionally included.
2. Run `npm ci` and `npm run check` with Node.js 24.
3. Commit the reviewed source, lockfile and documentation to the intended GitHub repository. Keep `.env*`, `.vercel/`, `.next/` and `node_modules/` out of Git.

## Import the repository

1. In Vercel, choose **Add New → Project** and import the intended GitHub repository.
2. Select the Next.js framework preset and the repository root. Use Node.js 24. The `engines.node` entry in `package.json` also specifies this version.
3. Use the npm lockfile for installation and `npm run build` for the build. Leave the default Next.js output configuration in place.
4. No environment variables or secrets are required.
5. Deploy and inspect the build logs. Record the actual deployment URL shown by Vercel.

Vercel can create deployments from Git pushes after the repository is connected. Review a preview deployment before merging into the configured production branch.

## Verify and recover

Open the actual deployment URL in a signed-out browser if it is intended to be public. Run the [production smoke test](testing.md#production-smoke-test), including the JSON asset and mobile layout. Check deployment protection settings if visitors cannot access it.

If verification fails, inspect the deployment logs and fix the source in Git. Use a previously verified deployment through Vercel's rollback controls when appropriate. Confirm the resulting URL and repeat the smoke test.

Official references

- [Next.js on Vercel](https://vercel.com/docs/frameworks/full-stack/nextjs)
- [Deploying Git repositories](https://vercel.com/docs/git)
- [Vercel deployments](https://vercel.com/docs/deployments)
- [Supported Node.js versions](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)
