# Journal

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
