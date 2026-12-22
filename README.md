# Sahayak (सहायक)

**Find the Indian welfare schemes you qualify for — with the exact reasons why.**

[![Live demo](https://img.shields.io/badge/demo-GitHub%20Pages-175c3e)](https://selfindiamasterpassport-commits.github.io/sahayak/)
[![Tests: 30 passing](https://img.shields.io/badge/tests-30%20passing-175c3e)](#tests)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Millions of people miss out on welfare schemes simply because nobody told them they qualify. Sahayak walks you through 21 plain questions, one at a time, then hands you a complete report of every central scheme that fits — the exact conditions you meet, the conditions still missing, and the documents to carry. It runs fully in your browser, works offline, and ships in **English and Hindi**.

**Try it now:** https://selfindiamasterpassport-commits.github.io/sahayak/

No accounts. No tracking. No network calls. Your answers stay in your browser — or in a share link you choose to send.

## What makes it different

- **A one-question-at-a-time survey.** Every question gets its own screen with large answer cards. Yes/No and choice answers move on with a tap, number answers take one field, anything can be skipped and revisited, and progress is saved in the browser so a reload resumes where you left off.
- **A full report at the end.** After the last question you get one printable report: a verdict tally across all 25 schemes, every scheme you qualify for with the exact rules you passed, and a collapsible list of ruled-out schemes with the reason each one failed.
- **Follow-up questions that matter.** When a scheme is only one unanswered fact away, the report offers a short follow-up round covering just the skipped questions, then returns you to the updated report.
- **Explainable by construction.** Every match lists the rules it passed ("Occupation: one of [Farmer]; Age: at least 18; Pays income tax: no"), and a collapsible list shows why other schemes were ruled out.
- **Documents to carry.** It merges the document lists of all matching schemes into one checkable, printable list you can take to a CSC or office.
- **Bilingual from the data up.** Questions, scheme summaries, benefits, notes, rule explanations and the UI all render in English or Hindi. Hindi is auto-selected for Hindi browsers and can be toggled in the header.
- **Print or share.** Print a clean plan (with portal URLs) or copy a privacy-safe share link that encodes answers in the URL fragment — the fragment never reaches a server.
- **Installable offline app.** A single self-contained HTML file plus a PWA manifest and service worker; open it from a USB stick, a local server, or GitHub Pages with no connection.
- **Also a CLI and JSON API.** The same rule engine powers a terminal questionnaire, batch matching, and `POST /api/match` for reuse in other tools.

## Schemes covered (25 central schemes)

| Category | Schemes |
| --- | --- |
| Agriculture | PM-KISAN, PM Fasal Bima Yojana |
| Health | Ayushman Bharat PM-JAY (including universal cover for 70+) |
| Housing | PM Awas Yojana – Gramin |
| Savings & finance | Sukanya Samriddhi, Jan Dhan, PM Suraksha Bima, PM Jeevan Jyoti Bima |
| Food & energy | PM Garib Kalyan Anna Yojana, Ujjwala, PM-KUSUM |
| Pension & social security | Atal Pension, IGNOAPS, IGNWPS, IGNDPS, PM-SYM, PM-KMY |
| Employment & skills | MGNREGA, PMKVY 4.0 |
| Business & artisans | MUDRA, PM Vishwakarma, PM SVANidhi, Stand Up India, PMEGP |
| Education | Post-Matric Scholarship (SC/ST/OBC) |

## Quick start

Requires Node.js 18+ (tested on Node 24). **Zero dependencies** — nothing to install.

```powershell
# Web app at http://localhost:4173 (builds docs/index.html first)
npm start

# Interactive terminal questionnaire
node src/cli.js

# Match from a JSON profile
node src/cli.js examples/profile.json

# Same, in Hindi / machine-readable
node src/cli.js --lang hi examples/senior.json
node src/cli.js --json examples/profile.json

# List schemes
node src/cli.js --list

# Tests (builds first, then 30 tests)
npm test
```

The built app is `docs/index.html` — a single file with no external scripts or stylesheets. Even the two UI fonts (Fraunces and Public Sans, self-hosted in `src/web/fonts/`) are inlined as data URIs by the build. It works from `file://` too, and is what GitHub Pages serves.

The visual direction is a **civic ledger**: paper tones, ink rules, numbered entries, a rubber-stamp verdict, and a print-first plan. Design context and principles live in `.better-web-ui.md`.

## How it works

```
data/schemes.json     25 schemes, each a list of transparent rules + source + documents
data/questions.json   health questions with bilingual labels and rule "fact" names
data/documents.json   bilingual document catalog
src/engine.js         pure rule engine: simple rules + any/all groups, bilingual explanations
src/cli.js            terminal questionnaire / file matcher / --json
src/server.js         tiny static server for docs/ + JSON API (POST /api/match)
src/build.js          inlines engine + app + data + fonts into docs/index.html
src/web/              template, styles, app logic, fonts, PWA manifest, service worker, icon
test/                 engine tests, data-integrity tests, build tests
docs/                 generated GitHub Pages site
```

### Rule grammar

```json
{ "field": "age", "op": "gte", "value": 18 }
{ "any": [ { "field": "gender", "op": "eq", "value": "female" },
           { "field": "socialCategory", "op": "in", "value": ["sc", "st"] } ] }
```

Supported ops: `eq`, `neq`, `in`, `gte`, `lte`, `exists`. Groups: `any` (OR), `all` (AND); a scheme's `rules` array is an implicit `all`. A scheme is **eligible** when every condition passes, **possible** when nothing failed but some facts are missing, and **ineligible** otherwise — with the failing conditions kept for the ruled-out list.

The engine returns missing field names too, which powers the follow-up round of skipped questions and the closeness sorting of possible schemes.

## Accuracy and verification

These are **simplified eligibility proxies, not legal determinations**. Schemes change with every budget session, and real rules involve SECC lists, land records, state verification and exclusion categories. Always confirm on the official portal before applying; the app links to the official source on every card.

As of **2026-12-22**, the rules for the following schemes were checked against official/PIB sources and carry a `verifiedOn` date in `data/schemes.json`:

- Ayushman Bharat PM-JAY — universal cover for age 70+ (PIB / PM-JAY)
- PM MUDRA Yojana — Tarun Plus loan limit raised to ₹20 lakh (PIB)
- PM SVANidhi — street vendors, age 18+, loans up to ₹50,000 (PIB / MoHUA)
- PM Shram Yogi Maandhan — age 18–40, monthly income ≤ ₹15,000 (PIB / Labour Ministry)
- PM Kisan Maandhan — age 18–40, up to 2 hectares (PM-KISAN / DA&FW)
- IGNWPS — widows aged 40–79, BPL, ₹300/month (PIB / NSAP)
- PMKVY 4.0 — age 15–45 (MSDE guidelines)

The remaining schemes are encoded from well-known central-scheme criteria but still need a line-by-line verification pass — that is the single most valuable contribution right now. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Roadmap

- Verify every remaining scheme rule against official sources and add `verifiedOn`.
- Add high-impact **state schemes** with a state selector (most benefits people rely on are state-level).
- Add more languages (Bengali, Marathi, Tamil, Telugu, Kannada, …).
- Let users print a one-page application tracker with CSC/portal links.
- Optional helper mode for frontline workers: compare multiple household members.

## Contributing

Corrections, new schemes with sources, translations and UX improvements are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first — the test suite enforces data integrity (valid ops, known fields, existing documents, bilingual notes, https source links).

```powershell
npm test
```

## License

[MIT](LICENSE)
