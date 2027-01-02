# Demo development instructions

## Required AI workflow

The `demo-template/` directory is the canonical production scaffold for AI-assisted development, not a public portfolio demo. Preserve it and read `demo-template/README.md` before creating or substantially restructuring any demo. Copy the scaffold rather than inventing a new production shell.

Follow its static install and DOI controls, responsive layout and safe-area rules, local assets, scoped service worker and cache-versioning requirements. Preserve shared Demos and Support controls. When editing an existing project, check its actual DOM, selectors, loaded asset versions, and both desktop and mobile breakpoints before declaring a fix complete. Do not insert a fabricated DOI or present unverified scientific claims as validated results.

## Catalogue policy

Update `catalog.js` when adding or changing a demo. Give it a meaningful title, concise summary, relevant tags, collection (`category`), and `visibility: "public"` or `"unlisted"`. Feature only genuinely distinctive, substantial projects with explicit approval: `featured: true` and an appropriate `featuredOrder`. Unlisted templates, legacy projects and personal utilities must not appear in the public directory, but their existing paths and files should remain intact unless the owner explicitly requests removal. Do not change their access permissions or imply they are private merely because they are unlisted.

Check the catalogue's featured view, all-projects view, category filter, search, and mobile layout. If changing the catalogue or shell, bump the relevant asset version. Do not publish a new prototype simply because it has been built.

## Permanent app IDs and sharing

Every catalogue record has a unique three-digit string `id`. Assign the next unused ID when adding an app; never change or recycle an assigned ID, including unlisted/archived entries. Keep legacy `number` values intact for compatibility. The public catalogue starts in All Apps; its search accepts exact IDs and links of the form `/demos/?app=017`.

Use `/demos/shared/demo-share.css` and `/demos/shared/demo-share.js` on public user-facing app pages. Include `<meta name="sod-app-id" content="NNN">` with the assigned ID. Use a static header Share button with `data-demo-share` and class `sod-share-button` (without `sod-share-floating`); the shared script reuses this control. The floating fallback is only for legacy pages without a suitable header; never overlay interactive content. Version the asset links and include them in the demo's offline shell. Derive the service worker cache namespace from its own registration scope; never hard-code the template slug/cache name, use global cache matching or delete another app's cache. Keep the manifest identity/start/scope relative to each app. Keep local build, versioned asset URLs, worker shell and visible build label in sync. The template ID field is intentionally blank; assign the catalogue ID before public listing.

Run `python demos/tests/test_template_browser.py` and the catalogue regression tests before release. For new apps, verify the actual copied app at its own path, including header sharing in browser and PWA, desktop/mobile layout, offline and DOI/Demos/Support placement.

