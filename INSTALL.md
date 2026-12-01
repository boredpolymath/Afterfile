# Install, update, and recover

## GitHub Pages

Open https://boredpolymath.github.io/Afterfile/ and install using your browser's install action or the iPhone Share menu. Load once while online before depending on offline access.

Plans saved at localhost stay with that browser address. To move a local plan to the hosted app, export it locally, open the hosted app, start a personal plan, and restore the backup there.

GitHub Pages serves the static files. GitHub may process connection metadata under its privacy practices. Afterfile does not upload plan contents to GitHub.

Main-branch pushes deploy through .github/workflows/checks.yml only after the release checks pass. Deployment uploads the packaged site directory, which excludes development dependencies, test tools, and Git internals.

## Local installation

Download and extract a release ZIP or clone the repository. With Python 3 installed, run this command inside the folder containing index.html:

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Open http://127.0.0.1:8765 in a current browser. Keep the same address, port, and browser profile to access the same plan. Use the sample workspace to explore, then select Start personal plan.

A current Chrome, Edge, Firefox, or Safari with Web Locks and Web Crypto is required for saving and encrypted backups. Browser UI for installation varies. Chrome and Edge expose an install action. Safari on iPhone provides Add to Home Screen through the Share menu. Installation on a particular device remains subject to its browser support.

An initial successful load is required to cache the application. The cached app shell and saved guidance work offline. Catalog refresh needs the server. Browsing to a new origin creates a separate storage area.

## Back up

In Plan settings, choose Encrypted backup and enter a password of at least 12 characters twice. Keep that password in a safe place. Plain Download JSON remains available for interoperability. It produces an unencrypted file.

For an encrypted restore, enter the password in the restore dialog before selecting the file. Preview the contents, then merge or replace. A wrong password or altered file leaves the current plan intact. Files over 20 MB are rejected.

Merge preserves current records with matching IDs. Replacement asks for confirmation and uses the backup as the plan. Test a backup in another browser profile before depending on it.

## Update

Export a backup first. Stop the server, replace the application files with a complete release, and restart at the same address. Reopen the app while online. Close and reopen other tabs so each uses the current version. Confirm the version in Plan settings.

The service worker activates a complete new cached shell and removes older app caches. Keep the previous ZIP for rollback. To roll back, serve its files at the same address and clear the service worker and Cache Storage through browser developer tools. Keep Local Storage intact. Restore your exported plan if necessary.

## Recovery

If saved browser data cannot be validated, Afterfile shows a recovery screen and blocks ordinary saves. Download preserved data before restoring a known good backup or confirming deletion. Recovery exports preserve the original record and may need technical repair. A future unsupported data version also enters recovery.

If another tab changes the plan while a form is open, saving stops with a conflict message. Copy any unsaved text you need, close the dialog, and reopen it against the latest plan.

If browser storage is blocked or full, changes report a save error. Free space or enable site storage, then retry. Clearing site storage deletes local records. Restore from a backup afterward.

## Hosting

The release is a static application and can be served from HTTPS, including a subdirectory. Use a stable origin and path. Keep access logs and hosting privacy terms in mind. The repository deploys the verified static package to GitHub Pages.

## Installed shortcut identity repair

Versions before 1.0.0-rc.2 declared a hostname-root app identity that could collide with DebtShark. The corrected Afterfile identity is /Afterfile/. See [PWA_DEPLOYMENT.md](PWA_DEPLOYMENT.md) for one-time installation repair. Export backups before removing old shortcuts and keep browser site data.
