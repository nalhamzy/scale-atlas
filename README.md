# Scale Atlas

US water hardness by city and ZIP code, with a water softener size calculator. A static site: no server, no database, no dependencies.

- One page per covered city (the largest US cities with enough public data), one per state, a hardness map, and a client-side ZIP lookup that covers 32,000 of 33,791 Census ZIP areas.
- Every number shows its source and dates. City figures are either the utility's own published figure (41 large cities) or the median of river, lake and well samples near the city from the Water Quality Portal, clearly labeled as not tap water.
- A softener size calculator, a gpg/ppm converter, and guides.

Plan and keep/stop line: `PLAN.md`.

## Run it

```
npm test               # node --test: the maths, the data helpers, then the whole build and its rules
npm run build          # writes dist/
npm run serve          # http://localhost:8793
```

Needs Node 20 or newer. Nothing to install. The committed files in `data/` are enough to build; the raw downloads are only needed to refresh the data.

## Refresh the data

The raw files live in `data/raw/` (gitignored, about 300 MB).

1. Census files (public domain), into `data/raw/`:
   - https://www2.census.gov/programs-surveys/popest/datasets/2020-2024/cities/totals/sub-est2024.csv
   - https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2024_Gazetteer/2024_Gaz_place_national.zip (unzip)
   - https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2024_Gazetteer/2024_Gaz_zcta_national.zip (unzip)
2. `npm run data:fetch` downloads hardness samples from waterqualitydata.us, one state at a time (about 30 minutes for all states). It skips states already downloaded; `node tools/fetch-wqp.mjs AZ NV` re-downloads named states.
3. `npm run data:build` writes `data/cities.json`, `data/states.json`, `data/zips.json`, `data/zip-areas.json` (natural water around each ZIP area, nearest utility figure), `data/skipped.json` and `data/meta.json`, and prints how many cities passed.
   Then `node tools/fetch-site-names.mjs` fills `data/site-names.json` with the plain names of the rivers and lakes listed (wells keep their ID: their names can be a landowner's).
4. `npm test && npm run build`, look at a few city pages, commit.

The rules (radius, minimum sites and sample days, date floor, site types) are `RULES` at the top of `tools/build-data.mjs` and are printed on `/how-we-calculate/`.

### Utility figures

`data/utility-reports.json` holds figures read by hand from each utility's own water quality report, with the URL, the period, a short verbatim snippet and a public note. To add or update one: read the figure on the utility's own site, copy the value and unit exactly as published, fill `public_period` and `public_note`, and rebuild. Never take a figure from a third-party site. Utilities publish new reports around July each year, so refresh these every summer.

## How it is put together

| File | Job |
|---|---|
| `src/hardness.mjs` | All the maths: units, USGS classes, softener sizing, salt, verdict. Pure functions. The browser loads the same file as `/assets/hardness.js` |
| `assets/app.js` | Browser tools: `softener`, `zip`, `convert` |
| `src/data.mjs` | Loads `data/*.json`, converts utility units, builds page paths |
| `src/places.mjs` | City pages, state pages, the hub and tile map |
| `src/pages.mjs` | Home, calculator, sources and method, about, privacy, 404 |
| `src/guides.mjs` + `src/guides/*.mjs` | Guides; add a file and it is built, linked and in the sitemap |
| `src/layout.mjs` | Page shell, CSS, tables, shopping slots |
| `src/config.mjs` | Site name and URL (one line), shopping slots |
| `src/analytics.mjs` | The studio GA4 tag (G-LGG5NC67BR), same as the other studio sites |
| `src/build.mjs` | Builds `dist/` and enforces the page rules |
| `tools/fetch-wqp.mjs`, `tools/build-data.mjs` | Data download and summary |

## Rules the build enforces

The build refuses to finish if a page has a title over 60 characters, a description over 155 or under 70, a duplicate title or path, not exactly one h1, `undefined`/`NaN`/`null` in the text, a rival site's or a brand's name in the text, or an internal link that goes nowhere. Tests also check: one GA tag per page, no other third-party script, a portal link and dates on every city page, untagged Amazon links with the disclosure, and no health claims.

## Sitemap dates

`UPDATED` in `src/config.mjs` holds the lastmod for the home and city pages, guides use `published`, the rest use `CHECKED`. Change them by hand only when those pages' words or data change; never the build date.

## Settings (environment variables on the host)

| Name | What it does |
|---|---|
| `SITE_URL` | The live address, if not `https://scale-atlas-006c.onrender.com` (or change `url` in `src/config.mjs`) |
| `GSC_TOKEN` | Google Search Console verification tag on the home page |
| `PARTNER_LINKS` | JSON that turns a shopping slot into a sponsored partner link: `{"softener":{"name":"...","url":"https://..."},"test":{...},"filter":{...}}` |

With none set, each slot is a plain Amazon search link with no tag, and the "we may earn a commission" line shows anyway.

## Deploy

Render static site: build command `npm test && npm run build`, publish directory `dist`. Or GitHub Pages: build locally and publish `dist/`. After a deploy, `npm run indexnow` pings Bing and the other IndexNow engines (in Git Bash, prefix path arguments with `MSYS_NO_PATHCONV=1`).

## Limits

- Sample medians describe natural water near a city, not the tap. The page says so every time.
- California has few hardness results in the portal, so most California cities are skipped unless the utility figure exists.
- The download has no USGS (NWIS) results after January 2024 in the profile we download (newer USGS data may need the portal's newer WQX 3.0 download; not checked); state and EPA (STORET) data runs to late 2026.
- Not yet checked on real phones, Safari, or with a screen reader.
