# Contributing to Afterfile

Bug reports, usability improvements, accessibility fixes, and sourced provider guidance are welcome.

## Get started

Follow the local server instructions in the README. Work on a branch and keep each pull request focused on a concrete improvement. Explain the user impact and how you verified it.

Use fictional accounts and contacts in examples, screenshots, issues, and pull requests. Remove personal information from browser logs and backups before sharing them.

## Verify a change

Run JavaScript syntax checks:

```sh
node --check app.js
node --check catalog.js
node --check sw.js
```

For affected workflows, check the sample and personal workspaces, keyboard access, narrow mobile screens, desktop layouts, and an empty plan. Account changes should also be checked through JSON export, restore preview, merge, and replacement. Print changes should be checked in print preview with both short and long instructions.

Keep existing browser data and older backups compatible. The current backup format is version 1. If you change files cached by the service worker, increment its cache version and verify an upgrade from a previously cached installation.

## Update provider guidance

Use official provider sources. Record the source, review date, and scope of the guidance. Preserve stable provider IDs and increase the entry version when guidance changes. Follow the existing entry structure and validation in `app.js`.

Entries marked verified or outdated require a verification date in YYYY-MM-DD format. Use unverified status when you cannot substantiate the guidance. Check alphabetical display, search aliases, category filters, and saved guidance after catalog changes.

## Report problems

Use GitHub issues for reproducible bugs and feature proposals. Include the browser, device size, expected result, actual result, and steps using fictional data. Follow SECURITY.md for vulnerabilities and the Code of Conduct for community concerns.

## Release automation

Install test dependencies with `npm ci`, then run `npx playwright install firefox webkit`.
Run `npm test` for the Chrome regression suite and cross-browser accessibility checks.
Use `CHROME_PATH` when Chrome is installed outside the default macOS location.
Test artifacts go in ignored work/ and test-results/. Production code has no package dependencies.
