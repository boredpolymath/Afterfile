# Afterfile

**Leave a clear plan for your digital life.**

Afterfile helps you organize digital accounts, record your wishes, and prepare the people you trust to handle what comes next. Keep an inventory, connect accounts to trusted contacts, review provider guidance, and create a readable handoff.

![Afterfile account inventory and readiness overview](docs/overview.png)

## What you can do

- **Build an account inventory.** Record providers, planned actions, instructions, and the person responsible.
- **Prepare trusted contacts.** Give each contact a printable handoff with the accounts and instructions you choose to share.
- **Find provider guidance.** Search an alphabetical catalog by name, alias, or category, save relevant guidance, and add custom providers.
- **Keep the plan current.** Use readiness indicators, account checklists, and review dates to track unfinished work.
- **Keep a portable backup.** Export JSON and preview a backup before merging it or replacing your plan.
- **Use it on desktop or mobile.** Install the app in a supporting browser and reopen its cached interface offline.

## Open Afterfile

[Launch Afterfile](https://boredpolymath.github.io/Afterfile/). Your plan stays in the browser profile you use to open it.

## Try it locally

You need a modern browser and Python 3 to use this example server. There are no build steps or package dependencies.

Clone the repository and serve its folder:

```sh
git clone https://github.com/boredpolymath/Afterfile.git
cd Afterfile
python3 -m http.server 8765 --bind 127.0.0.1
```

Open **http://127.0.0.1:8765**. Explore the sample plan, then choose **Start personal plan** to create your own. The sample and personal workspaces have separate browser storage.

Keep using the same browser profile and address to return to your plan. On a supported browser, the install option becomes available after loading through localhost or HTTPS. Offline use requires a successful first load. Refreshing the provider catalog requires access to the local server.

## Your plan and privacy

Planning records stay in the browser's local storage. Afterfile has no account service or cloud sync. Optional app-open analytics is available under Analytics preferences. Provider links open external websites.

Browser storage and plain JSON exports are unencrypted. Password-encrypted backups are available in Plan settings. Anyone with access to the browser profile or an exported file may be able to read the plan. Keep passwords, recovery keys, and access codes out of account instructions. Store exports privately.

In **Plan settings → Backup and restore**, create an **Encrypted backup** regularly or use **Download JSON** for a plain export. Clearing browser data, switching profiles, or changing the app's address can make a saved plan unavailable. Restore previews show what a backup contains before you choose merge or replacement.

## Create a handoff

Add accounts and a trusted contact, then choose **Create handoff** beside that contact. Select the accounts to include and choose whether to share each account's planned action and instructions. Print the result or save it as a PDF using the browser's print dialog.

## Provider guidance

The provider directory starts with six alphabetical entries. Search and category filters cover the full catalog, and more results appear on request.

Guidance includes source links and review status where available. Some entries are starter links marked unverified. Follow the provider's current instructions and confirm requirements for the relevant jurisdiction. The catalog refresh reads this repository's `policies.json`; it does not automatically research provider changes.

Afterfile is an organizational tool. Its content provides general information and does not constitute legal, financial, or tax advice. A plan recorded here does not establish legal authority to access an account or replace estate planning documents. Consult an appropriately qualified professional for your circumstances.

## Contribute

See [CONTRIBUTING.md](CONTRIBUTING.md) for local development, verification, and guidance updates. Use the issue templates for bugs and ideas, follow the [Code of Conduct](CODE_OF_CONDUCT.md), and see [SECURITY.md](SECURITY.md) for sensitive reports.

Afterfile uses plain HTML, CSS, and JavaScript. `app.js` handles the interface and local plans, `catalog.js` and `policies.json` supply provider information, and `sw.js` caches the app shell.

## License

Released under the [MIT License](LICENSE).

## Release status

Version **1.0.0-rc.2** is a release candidate. See [installation and recovery](INSTALL.md), [privacy](PRIVACY.md), [changes](CHANGELOG.md), [provider review](PROVIDER_REVIEW.md), and [release acceptance](RELEASE.md) for verification results and outstanding manual checks.

Install development dependencies with `npm ci` and test browsers with `npx playwright install firefox webkit`, then run `npm test`. Build a distributable ZIP with `python3 scripts/package.py`.

## PWA deployment safeguards

See [PWA_DEPLOYMENT.md](PWA_DEPLOYMENT.md) for app identity isolation, deployment checks, and repair of an old conflicting shortcut.
