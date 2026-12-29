# Journal

## 2026-12-29 — Field-guide visual redesign

Replaced the dark vault styling with an editorial atlas: cobalt typography, pale map-grid paper, a high-contrast inventory panel, category colors and compact printed-index cards. Preserved the generated catalogue, all 46 working addresses, keyboard/accessibility behavior, saved projects and filters. Responsive layout retains readable columns down to a single mobile column. A public smoke check of the first Atlas release revealed new HTML being served with a cached, older script; the generator now fingerprints CSS and JS using their content hashes so the generated page loads the matching versions.

## 2026-12-29 — Project Atlas

Expanded the verified directory from 23 cards to 39 destinations and 46 checked addresses, preserving the local calculator, custom domain and no-JavaScript access. Grouped verified redirect aliases rather than duplicating projects; omitted the unavailable deployments and did not publish any private repository links.

Added a single JSON catalogue and deterministic HTML generator, six sections, combined searches and filters, profile and status filters, sort controls, grid/list view, device-local saved projects, surprise discovery, and shareable filter URLs. Counts now come from catalogue data. Validation and simulated interaction tests pass locally; the public-browser smoke check follows the GitHub Pages deployment.


## 2026-11-03 — Rebuild the link index around verified live deployments, drop the cricket demo

Audited `@Jagdishsah`, `@Jagdishsah126`, `@DayaSah` and `@YourZara` via the GitHub API, then checked every candidate deployment with a real HTTP request. 22 deployments answer 200; `to-do-mu-teal.vercel.app` returns 404 and was left out.

The landing page was rebuilt as a card grid with descriptions, search and per-account links. The old shop stylesheet and cart script were first moved to `cricket.css` / `cricket.js` so `cricket.html` kept working, then the whole cricket demo — page, stylesheet, script and the four product photos plus its hero image — was deleted on request. Counts in the page moved from 24 / 2 local to 23 / 1 local.

Counts are the session's net change against `HEAD` (`git diff --cached --numstat`); binaries are marked `n/a`.

| Date | Step | File | Purpose | Added | Removed |
| --- | --- | --- | --- | --- | --- |
| 2026-11-03 | index rebuild | index.html | Card grid of 23 projects (22 live + Calculator) with descriptions, categories, search and account section | +479 | -90 |
| 2026-11-03 | index rebuild | index.css | Replaced the orphaned shop stylesheet with the vault design system: tokens, responsive grid, category accents, reduced motion | +805 | -241 |
| 2026-11-03 | index rebuild | script.js | Replaced the orphaned cart script with search/filter, live counts, `/` shortcut, empty state, active-section nav | +132 | -63 |
| 2026-11-03 | cricket removal | cricket.html | Deleted the demo shop page | +0 | -92 |
| 2026-11-03 | cricket removal | ball.jpg | Deleted — only referenced by the cricket cart script | n/a | n/a |
| 2026-11-03 | cricket removal | bat.jpg | Deleted — only referenced by the cricket cart script | n/a | n/a |
| 2026-11-03 | cricket removal | gloves.jpg | Deleted — only referenced by the cricket cart script | n/a | n/a |
| 2026-11-03 | cricket removal | helmet.jpg | Deleted — only referenced by the cricket cart script | n/a | n/a |
| 2026-11-03 | cricket removal | bg1.webp | Deleted — only used as the cricket shop hero | n/a | n/a |
| 2026-11-03 | readme | README.md | Repository landing page: what the site is, all 23 projects, the four accounts, local run and add-a-project steps | +92 | -0 |
