# Project Atlas — Hyperlink

Source for **[url.jagdishsah.com.np](https://url.jagdishsah.com.np/)**, a browsable map of the public project ecosystem.

The catalogue now includes **40 destinations and 47 checked web addresses**, including seven verified redirect/alternate addresses and the local calculator. These are links that reached a page or redirect during the audit, not a continuous uptime promise or a full functionality audit. Aliases have their own links but do not inflate the destination count.

## Explore

- Six sections: Hubs & Portfolios, Apps & Tools, NEPSE & Market Data, Occasions & Personal, Lab & Experiments, and Study & Writing.
- Search by words, project, technology, profile, or URL; combine category, profile, and project-status filters.
- Grid or list view, A–Z or Z–A sorting within sections, and shareable filter URLs.
- Save favorites locally on the current device. Surprise Me highlights a matching destination without automatically opening it.
- Expand a card's alternate addresses; open the canonical site or its public GitHub source separately.
- Keyboard navigation, visible focus, live result counts, and reduced-motion support.

HTML, CSS and JavaScript; no framework, installation, external runtime dependency, or API. Everything is visible and links work if JavaScript is disabled. The existing calculator and custom domain are preserved.

## Files and maintenance

| File | Purpose |
| --- | --- |
| `catalogue.json` | The one source of truth for categories, profiles, project descriptions, canonical addresses and aliases. |
| `index.template.html` | The static layout with catalogue placeholders. |
| `tools/build-catalogue.js` | Generates and validates the complete progressive-enhancement HTML. Uses only Node's standard library. |
| `index.html` and `assets/` | Generated, immediately browsable and deployable. Commit these with the catalogue and source. |
| `index.css` | Responsive layout, category accents, editorial map-inspired design, and motion/accessibility styles. |
| `script.js` | Search, combined filters, bookmarks, layout switching, sorting, discovery, and share links. |
| `Calculator.html` | Existing local calculator demo. |
| `CNAME` | Custom GitHub Pages domain. |

No build step is required for GitHub Pages or visitors. When adding or editing a destination, update `catalogue.json` and generate:

```bash
node tools/build-catalogue.js
node tools/build-catalogue.js --check
node --test tests/*.test.js
```

The generator validates unique destination IDs and HTTPS addresses, category and profile references, and alias labels. It also produces content-hashed CSS and JavaScript in `assets/` so an updated HTML page cannot accidentally load a stale cached script. Commit the generated assets with index.html; keep older published asset versions while cached pages may still refer to them. Counts are derived automatically, so no manual badge edits are needed. Only add a public source link when it is actually public; a public site does not imply that its repository is public.

Preview using `python3 -m http.server 8000` and open localhost:8000, or open `index.html` directly. Clipboard and share links are intended for the public HTTPS site.

## Link snapshot and limitations

Base source audit: 29 December 2026. On 2 January 2027, the public My Study library (6 subjects, 38 chapters) was added and the TempHost description was refreshed to reflect its current public file directory. Only those two destinations were rechecked; the rest retain the original audit. The original live index, linked GitHub project metadata, portfolio branches and live page checks were used to curate the catalogue. A rendered landing page does not prove that every backend operation works. Previews and historical projects are labeled separately. The To-Do Vercel deployment returned 404, the Home subdomain did not connect, and the Project Zara Pages alias timed out; those three are not included as working links. Project Zara's verified custom-domain URL is used instead.

The catalogue can be checked by a person periodically; do not present the audit date as an automated current status.
