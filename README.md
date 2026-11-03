# Hyperlink

The source for **[url.jagdishsah.com.np](https://url.jagdishsah.com.np/)** — one page listing everything I have shipped across four GitHub accounts, with every card opening the running site rather than a screenshot of it.

22 deployments are live and answering, plus one local demo that lives in this repo.

Plain HTML, CSS and JavaScript. No framework, no build step, no dependencies, no webfonts.

## Files

| File | What it does |
| --- | --- |
| `index.html` | The whole index: 23 project cards in five sections, plus the account list |
| `index.css` | Design tokens, layout, card grid, category accents, reduced-motion handling |
| `script.js` | Search with live counts, `/` shortcut, empty state, active-section navigation |
| `Calculator.html` | The local calculator demo, linked from the Apps section |
| `CNAME` | Custom domain for GitHub Pages |

`script.js` is progressive enhancement only. With JavaScript disabled every card is still visible and every link still works; only search and the nav highlight go away.

## The index

### Apps & Tools

- [Canteen](https://canteen-wrc.vercel.app/) — zero-cloud PWA for hostellers, everything client-side
- [My Expenditure](https://my-finance-omega-ecru.vercel.app) — offline-first NPR tracker for cash, banks, wallets and investments
- [Smart Money Trade Explorer](https://mongodb-liart-iota.vercel.app) — browser view over stored NEPSE trades
- [Nepal Mobile Store](https://jagdishsah.github.io/Nepal_Mobile_store/) — Grade 12 Computer Science project, 2081 BS
- [Nepal Mobile Store, Redesigned](https://jagdishsah.github.io/Redesigned_Nepal_Mobile_store/) — the same shop with a cleaner catalogue
- [Simple Calculator](Calculator.html) — one HTML file, digit buttons wired to a result field

### NEPSE & Market Data

- [NEPSE Broker Flow Visualizer](https://jagdishsah126.github.io/nepse-floorsheet-archive-Visual/) — stock-wise and broker-wise net kitta trends, static
- [NEPSE Floorsheet Analytics](https://floorsheet.vercel.app) — floorsheet analytics on a CockroachDB dataset
- [NEPSE Floorsheet Visualizer](https://floorshet-visual.vercel.app) — interactive floorsheet viewer
- [NEPSE AI Intelligence](https://yourzara.github.io/Nepse-AI-Intelligence/) — index of the NEPSE stack across three accounts
- [NEPSE Terminal](https://dayasah.github.io/HomePage/) — start page that doubles as a market dashboard

### Occasions & Personal

- [Happy Rose Day 2026](https://rose.jagdishsah.com.np/) — greeting page on its own subdomain
- [Propose Day](https://jagdishsah.github.io/Propose_Day/) — static page made for friends
- [Happy Tihar](https://jagdishsah126.github.io/Happy-Tihar/) — interactive festival page in plain HTML, CSS and JS
- [Krishna Janmashtami](https://janmashtami.jagdishsah.com.np/) — Bhagavad Gita meditative sanctuary
- [Merge Conflict Over Coffee](https://askher.jagdishsah.com.np/) — a one-off site with a git joke in the name

### Lab & Experiments

- [Same-Prompt Experiment](https://yourzara.github.io/Same-Prompt-Experiment/) — one prompt, several AI models, raw output side by side
- [Project Zara](https://yourzara.github.io/Project-Zara/) — interactive experiment in motion and generative UI
- [AI-Augmented Archive](https://jagdishsah.github.io/My_Work/) — the earlier index of the work
- [First HTML](https://jagdishsah.github.io/daya.github.io/) — the first page built on this laptop, kept online

### Study & Writing

- [Study, IOE 2nd Semester](https://yourzara.github.io/Study/) — Digital Logic, OOP, and Electrical Circuits & Machines
- [Poems](https://yourzara.github.io/Poems/) — poems and the archived Eternal Memory chronicle
- [Emotions Unexpressed](https://dayasah.github.io/Emotions_UnExpressed/) — poetry laid out as a digital book

## Accounts

| Account | Role |
| --- | --- |
| [@Jagdishsah](https://github.com/Jagdishsah) | Originals, school projects, festival pages, this repo |
| [@Jagdishsah126](https://github.com/Jagdishsah126) | Main builds: PWAs, NEPSE tooling, Linux utilities |
| [@DayaSah](https://github.com/DayaSah) | NEPSE data work: floorsheet analytics, trade explorers |
| [@YourZara](https://github.com/YourZara) | AI co-engineer: agent-driven builds and experiments |

## Running it locally

No install step. Any static server works:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Opening `index.html` directly from the filesystem also works, since nothing is fetched over XHR.

## Adding a project

1. Copy an existing `<article class="card">` inside the right `<section>` in `index.html`.
2. Update the link, the `card__tag` label, the description, the owner handle and the source link.
3. Add `data-cat="apps|nepse|occasions|lab|study"` so the card picks up its accent colour.
4. Bump the section's `group__count` badge and the totals: the hero eyebrow, `Browse all N` and the status line.

Search indexes card text at runtime, so a new card is searchable with no further changes.

## Link status

Every URL here was checked with an HTTP request on **3 November 2026**. One project was left out because its deployment no longer answers: `to-do-mu-teal.vercel.app` returns 404.
