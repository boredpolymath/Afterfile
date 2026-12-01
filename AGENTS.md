# PWA identity and deployment

This checkout belongs to boredpolymath/Afterfile.

- Keep manifest id exactly /Afterfile/. Manifest IDs resolve from the origin root. The values ./ and / collide across GitHub Pages projects.
- Keep start_url and scope inside /Afterfile/ when deployed.
- Service-worker caches must use the afterfile: namespace plus registration scope. Read only the current app cache, and delete only caches with that exact namespace and scope.
- Never clear browser storage or foreign caches to repair an installation.
- Run python3 scripts/check-pwa-identity.py before publishing. Run it against the final deployment directory too.
- Preserve app identity checks in CI. A copied app manifest or deployment folder must fail before upload.
