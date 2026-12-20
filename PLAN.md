# Scale Atlas: plan

Source of the idea and score: `C:\Users\PC\Documents\GitHub\IdealIntelligenceMobileApps\research\market-scans\2026-12-15-affiliate-ideas\REPORT.md`, "New sites" 1, "Water hardness by ZIP + softener sizing" (42, Pass).

## Why
- Demand (Google Keyword Planner, US, 2026-12-15): "water softener" 100K–1M a month, "hard water" 10K–100K, "water hardness by zip code" 1K–10K, "water hardness map" 1K–10K, "water softener cost" 1K–10K, "water softener size calculator" 100–1K, "water hardness calculator" 100–1K.
- The city long tail ("phoenix water hardness") has no AI Overview and thin results. Our edge: a dated, sourced number per city, the sizing and the salt per year on the same page.

## What is built (2026-12-17)
- City pages (largest US cities that pass the data rule), state pages, a tile map, ZIP lookup, softener calculator, converter, 8 guides, sources and method page.
- Shopping slots (softener, test kit, filter) render untagged Amazon searches until a program is joined.

## Money (not joined yet; owner decides)
- US Water Systems: 10% residential, 45 days, PayPal, no medical claims (UpPromote).
- Waterdrop: at least 8%, PayPal.
- Clearly Filtered on CJ: 6%, 3-month EPC $82.20, 45 days.
- When one is joined: set `PARTNER_LINKS` on the host for that slot. No brand reviews or "best" lists unless we can test or source them.

## Keep/stop line (from the report)
- **Day 90 after launch:** keep if the last 28 days show at least **5,000 Search Console impressions and 100 clicks**.
- **Month 6:** keep only with at least 1 tracked sale.
- Otherwise freeze: leave it live and stop work.

## Next, if it earns the keep
- Read more utility reports for the next 50 cities (the strongest pages are the ones with a utility figure).
- A dated price table of real softeners, only from a source we can cite.
- Refresh utility figures every summer when new reports come out.

## Run log

### 2026-12-18: quality pass on the city pages (no new pages)
Sampled Akron, New York, Phoenix, Tempe, St. Petersburg, Seattle, Bellevue, Boston, Wichita, Billings. What was wrong or weak and what changed:
- **450 of 473 city pages told people whether they need a softener from river and well samples**, although the same page says those are not the tap. They now say "that depends on your tap" and show three cases (softer site, median, harder site) with the size and salt for each. The flat verdict and the "at home" list stay only where we have the utility's own figure.
- Soft-water cities with a utility figure (New York, Seattle, San Francisco, Portland) were given a 24K softener size. They now say no softener is needed on city water, with no sizing table and no shopping link.
- New York's page said "your water may be anywhere in that range" about river samples, against the utility's own figure. Gone.
- New "Rivers, lakes and wells near <city>" section: share of sites in each hardness class, the softest and hardest named places, wells against rivers, and the city against its state. Counted from the same raw download (`classes`, `ends` in `data/cities.json`); every older figure came out unchanged when rebuilt.
- The sites table shows real names ("Thornton Creek near Seattle, WA") instead of codes, from the portal's station service.
- Suburbs within 40 miles of a city with a utility figure show that figure and link to it. Nearby cities are capped at 100 miles or the same state.
- Home: the 23 cities with the utility's own figure come first, then 12 more large cities, labeled as natural water.
- Sitemap lastmod is set by hand (`UPDATED` in `src/config.mjs`) instead of following the data build date.
- Next best step: read more utility reports. Those 23 pages are far stronger than the other 450.

### 2026-12-20: "does X have hard water?" answered, ZIP lookup for the whole country
- **Every city page opens with the question** "Does <city> have hard water?" and the answer. Yes, No, Not very or It varies only from the utility's own figure; the other 432 cities say plainly that we do not know the tap. State pages repeat the answers for their cities with a utility figure and mark the rest "tap not known".
- **18 more utility figures** (23 to 41), each read on the utility's own site on 2026-12-20: Mesa, Chandler, Scottsdale, Sacramento, Long Beach, Oakland, Irvine, Fresno, Riverside, Aurora, Tampa, Orlando, Fort Wayne, Minneapolis, Omaha, Raleigh, Tulsa, Madison.
- **ZIP lookup** went from 12,062 to 32,000 of 33,791 ZIP areas. Each ZIP area now has its own natural-water figure (16 miles, or 31 where samples are few) plus the nearest utility tap figure within 25 miles.
- Fixed: cities whose published range crosses classes (Long Beach, Los Angeles, San Diego) got one class and one softener verdict from the middle of the range. They now show both ends.
- Could not read (blocked, down or no figure): Milwaukee, Wichita, Henderson, Gilbert, Peoria, Anaheim, Salt Lake City, Kansas City, Cleveland, St. Louis, Cincinnati, Lincoln, St. Paul; Bakersfield's table did not extract cleanly. Good next tries by hand.
