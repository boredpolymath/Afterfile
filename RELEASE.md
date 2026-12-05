# Release acceptance

The current version is 1.0.0-rc.2. It is a release candidate. Publish v1.0.0 after the remaining acceptance checks are recorded.

## Automated checks

Run from the repository root with Node.js, Python 3, and Chrome installed:

```sh
npm ci
npx playwright install firefox webkit
npm test
python3 scripts/package.py
```

Set CHROME_PATH to the Chrome executable when it differs from the macOS default. The runner binds only to localhost, uses a temporary browser profile, and writes screenshots and PDFs under ignored work/. The workflow runs the same checks on Ubuntu. Run **Release checks and Pages** from `main` to rebuild, verify, and redeploy the current candidate.

## Manual acceptance record

Use fictional data. Record device, OS, browser version, tester, date, and result for each row.

| Check | Status |
| --- | --- |
| iPhone Safari browser and installed mode, safe areas, overscroll, dialogs, restore, share/print | Pending physical device |
| Android Chrome browser and installed mode, keyboard, back gesture, offline reopen | Pending physical device |
| Firefox and WebKit core workflows and encrypted restore | Automated acceptance passed on Linux; full Safari app UI remains a manual check |
| VoiceOver on Safari, headings, landmarks, forms, errors, dialogs, navigation | Pending assistive technology |
| Keyboard navigation, doubled text size and narrow 320 px reflow | Passed automated acceptance in Chrome, Firefox and WebKit |
| Maskable icon circular and rounded-square clipping | Automated geometry coverage; device acceptance pending |
| Long handoffs and restricted sharing | Automated selection checks passed; short and two-page PDF renders visually reviewed without clipping |
| Source security review | Completed with independent agent baseline, zero actionable findings; see SECURITY_REVIEW.md |
| Legal/privacy wording for chosen distribution and jurisdiction | Pending qualified professional review |
| Name and brand rights | Pending owner clearance |

## Publish a stable release

1. Finish acceptance checks and resolve findings. Review PRIVACY.md against the chosen distribution.
2. Recheck official provider guidance if a review date is over 90 days old.
3. Update VERSION, APP_VERSION in app.js, CHANGELOG.md, and the service-worker cache version.
4. Run CI and packaging. Check the ZIP and checksum against a clean checkout.
5. Commit the release, create a matching v1.0.0 tag, and publish a GitHub release with the ZIP, SHA-256 checksum, changes, and known limitations.
6. Keep the source origin stable and publish an update notice with backup instructions.

Release candidate tags use a prerelease GitHub release. Workflows generate an artifact ZIP for review. Hosting remains an operator decision.

## Security review scope

Release tests exercise backup validation, encryption round trips and tamper rejection, markup escaping, storage failure, recovery preservation, and stale-tab writes. These checks support an implementation review. An offline source review with an independent agent baseline found zero actionable vulnerabilities. It also found a packaging omission, which was fixed by including policies.json and checking required package files. Physical-device testing, deployed-host review, and an independent human penetration test remain outside that review.

## Recorded acceptance evidence

On 2026-11-30, GitHub Actions run 46557288174 passed the Chrome regression suite and all six Chrome, Firefox, and WebKit acceptance tests, including axe checks across the seven main views and an account dialog. The workflow packaged the application and successfully deployed it to https://boredpolymath.github.io/Afterfile/.

Live Chrome verification confirmed HTTPS, every required asset under /Afterfile/, the manifest scope and start URL, zero installability errors in a normal temporary profile, a saved test account surviving reload, and an offline reload returning HTTP 200 from the service worker while an uncached request failed. Simulated network blocking did not change navigator.onLine in that profile; offline delivery was verified directly.

Short and long handoff PDFs were rendered and inspected across all three pages. The long instructions flowed onto a second page without clipping. The icon's visible geometry passed the maskable safe-circle check.

Later documentation-only deployment runs repeat the same automated gate. Physical-device and assistive-technology rows above remain outstanding.
