# Contributing to Sahayak

Thanks for helping make welfare schemes easier to find. The most valuable contributions are **verified rule corrections** and **new schemes with sources**.

## Ground rules

1. **Every rule needs a source.** Use the official ministry/portal URL in `sourceUrl`, not a news article or aggregator.
2. **Prefer honesty over precision.** If a scheme's real criteria are more complex than the rule engine can express (SECC lists, state verification, exclusion categories), encode a simplified proxy and add a short `note` / `noteHi` explaining the simplification.
3. **Update `verifiedOn`** (YYYY-MM-DD) when you have checked a scheme's rules against the official source today. Otherwise leave it out.
4. **Both languages.** `nameHi`, `summaryHi`, `benefitHi` are required. If you add a `note`, add `noteHi` too.
5. **No personal data** in the repository.

## Adding or editing a scheme

Edit `data/schemes.json`. A scheme looks like this:

```json
{
  "id": "my-scheme",
  "name": "My Scheme",
  "nameHi": "मेरी योजना",
  "category": "Health",
  "level": "Central",
  "summary": "One-line description in English.",
  "summaryHi": "एक पंक्ति में हिंदी विवरण।",
  "benefit": "What the person gets",
  "benefitHi": "व्यक्ति को क्या मिलता है",
  "applyUrl": "https://example.gov.in",
  "sourceUrl": "https://example.gov.in/eligibility",
  "verifiedOn": "2026-12-22",
  "documents": ["aadhaar", "income_certificate"],
  "rules": [
    { "field": "age", "op": "gte", "value": 18 },
    { "any": [
      { "field": "gender", "op": "eq", "value": "female" },
      { "field": "socialCategory", "op": "in", "value": ["sc", "st"] }
    ]}
  ]
}
```

### Rule grammar

- Simple rule: `{ "field", "op", "value" }` with `op` in `eq`, `neq`, `in`, `gte`, `lte`, `exists`.
- `{ "any": [ ... ] }` passes when at least one child passes (OR).
- `{ "all": [ ... ] }` passes when every child passes (AND). A scheme's `rules` array is already an AND.
- Every `field` must have a matching question in `data/questions.json`. The test suite fails if a rule references an unknown field or if a question is unused.
- Every document id must exist in `data/documents.json`.

### New question?

Add it to a section in `data/questions.json` with `label` and `fact` in English and Hindi. `select` questions need `value` + `label.en` / `label.hi` options. The web form and CLI are generated from this file, so no UI code is needed.

### New document?

Add `{ "id", "en", "hi" }` to `data/documents.json`.

## Verify your change

```powershell
npm test        # builds docs/index.html, then runs engine, data-integrity and build tests
npm start       # serves the local web UI at http://localhost:4173
node src/cli.js examples/profile.json
node src/cli.js --lang hi examples/senior.json
```

`docs/index.html` is generated. Do not edit it by hand; run `npm run build` (or `npm test`) and commit the rebuilt file, because GitHub Pages serves from `docs/`.

## Adding a language

The web UI strings live in `STR` inside `src/web/app.js`. Scheme content is in `data/schemes.json` keyed by `*Hi` fields today — a general language refactor is welcome. Keep the existing English and Hindi behaviour intact.

## Reporting outdated rules

Open an issue with the scheme id, the current rule in `data/schemes.json`, what the official source says, and the source URL + date. Small, well-sourced fixes are merged fastest.
