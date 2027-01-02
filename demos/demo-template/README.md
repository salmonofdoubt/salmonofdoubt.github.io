# Salmon of Doubt Demo Template

Canonical production scaffold, build **20270102-2**. The template is unlisted; it is not a public portfolio app.

## Start a new demo

1. Copy this directory to a new sibling under `demos/`, e.g. `demos/my-demo/`. Serve the repository root over HTTP for local development; production uses HTTPS.
2. Replace the title, brand, description, mobile app name and manifest name/short name. Replace `icon.svg`, `icon-192.png` and `icon-512.png` with that app's own matching artwork (opaque PNG with safe margins for maskable icons).
3. Put your actual interactive content inside `.demo-stage`. Keep the static header actions, DOI pill, existing shared Demos/Support controls, installation and sharing scripts.
4. In `../catalog.js`, register the app with the next unused permanent three-digit ID, correct path and visibility. Set the same ID in `<meta name="sod-app-id" content="NNN">`. The blank template field is intentional: never copy template ID 029 or reuse an existing app ID. No ID is used in shared links until a real one is assigned. Do not mark an app Featured or publicly list an unfinished app without approval.
5. Update `site-config.js` **and the static DOI text, href and accessibility label** in `index.html` when a real DOI is available. Until then keep the placeholder `10.5281/zenodo.0000000`.
6. Set the build version in the HTML meta, visible build label, local asset query strings, manifest icon URLs and service worker `BUILD`. Add any additional public offline assets to the worker's `SHELL`, with exactly the URLs the page uses. Never cache private or session data.
7. Run the tests below, check the deployed page and install/share on a real phone.

## Non-negotiable production behaviour

- Install and Share exist in static HTML from first paint. Keep them together in the responsive header; do not use a floating Share button over an interactive chart, map or canvas.
- Reuse `../shared/demo-share.css` and `../shared/demo-share.js`. They provide native share (browser or installed PWA), an accessible copy-link fallback, cancellation handling, and safe public URL construction that omits arbitrary query parameters and fragments. The Share action sends the particular app, not the catalogue. Do not duplicate its event handler or implement custom sharing in each app. For subpages, adjust relative asset links and include the same app ID.
- Keep Zenodo/DOI fixed bottom-right on desktop and mobile, with safe-area offsets, below Support and separate from Demos. Check all three controls at narrow mobile widths.
- Keep the manifest's `id`, `start_url` and `scope` as `./`; register `./service-worker.js` with `scope: './'`. Each copied app automatically acquires its own install identity, scope and cache namespace. **Never hard-code a copied template path or manually copy a cache prefix.**
- The worker precaches a coherent, explicitly enumerated public shell (including shared controls and icons). It does not intercept unrelated app navigations, arbitrary requests or private data; offline home and root query links fall back only to that app's shell. Do not use global `caches.match()` or delete caches belonging to other apps. Older ambiguous template caches are deliberately not purged by the new scoped worker.
- Keep the local stylesheet loaded directly in `<head>`, after shared styles for template-specific positioning. Preserve 44px header controls, wrapping, keyboard focus, and both layouts.
- Keep Cloudflare Web Analytics as provided; app functionality and sharing must not depend on the beacon.
- On change, bump the app build in all locations above, and update the worker's version for shared Share assets whenever their versioned URLs change. Updating a shared script alone must not leave the offline list stale.

## Tests

From the repository root:

```sh
node --test demos/tests/catalogue-launcher.test.cjs demos/tests/template.test.cjs
python demos/tests/test_template_browser.py
python demos/tests/test_launcher_browser.py
```

The browser tests require Playwright and Chromium (install with `python -m pip install playwright` and `python -m playwright install chromium`). The Demos launcher workflow runs these on template, catalogue, shared-control and test changes. The template test checks 320px, 390px and desktop layouts; real copy fixtures, separate installation/cache identities; both native and fallback Share; offline control assets; and unrelated app isolation.

## Files

- `index.html`, `styles.css`: static, responsive production shell, Share/Install and DOI.
- `app.js`, `site-config.js`: installation fallback, DOI config, service-worker registration.
- `manifest.webmanifest`, `icon.svg`, `icon-192.png`, `icon-512.png`: install metadata and artwork.
- `service-worker.js`: scope-derived, copy-safe offline shell.
