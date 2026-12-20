// Home, the calculator page, sources and method, about, privacy and the 404.
import { CHECKED, SITE, UPDATED } from './config.mjs';
import { CITIES, META, SKIPPED, UTILITY_ALL, headline } from './data.mjs';
import { esc, page, shop, table } from './layout.mjs';
import { H, both, calcTool, cards, faqHtml, faqLd } from './parts.mjs';
import { cardLine, statePages, tileMap } from './places.mjs';

const READ = UTILITY_ALL.map((u) => u.read_on).filter(Boolean).sort();

const R = META.rules;
const c = META.wqp.counts;

export function homePage(guides) {
  const path = '/';
  const title = 'Water Hardness by ZIP Code and City + Softener Sizing';
  const description = `Look up water hardness for ${H.fmtInt(META.census.zipsArea)} ZIP codes and ${CITIES.length} cities: grains per gallon, ppm, the source and dates, and the softener size you need.`;
  const byPop = [...CITIES].sort((a, b) => b.pop - a.pop);
  const utilityCities = byPop.filter((x) => x.util), others = byPop.filter((x) => !x.util).slice(0, 12);
  const card = (x) => [x.path, `${x.name}, ${x.st}`, cardLine(x)];
  const faq = [
    ['Where do the numbers come from?', `Two places. For ${META.utilities} large cities we read the hardness figure the water utility publishes. For cities and ZIP areas we also summarize river, lake and well samples from the Water Quality Portal (USGS, EPA and state agencies) within ${Math.round(R.RADIUS_KM * 0.621)} miles. Each page says which is which, with dates and links.`],
    ['Is a nearby sample the same as my tap?', 'No. Utilities may pipe water from far away, blend sources or soften it. Use the samples as a guide to the local geology, and use your utility\'s annual water quality report or a home test for your tap.'],
    ['Can a ZIP code tell me how hard my tap water is?', `Not on its own. Two homes in one ZIP code can have different utilities, or one can be on a well. The lookup gives two things: the natural water within ${Math.round(R.RADIUS_KM * 0.621)} miles of the middle of your ZIP area (${Math.round(R.ZIP_WIDE_KM * 0.621)} miles where samples are few), and the tap figure of the nearest city whose utility publishes one, if it is within ${Math.round(R.ZIP_KM * 0.621)} miles. It covers ${H.fmtInt(META.census.zipsArea)} of the ${H.fmtInt(META.census.zctas)} Census ZIP areas.`],
    ['What counts as hard water?', 'The USGS scale, in mg/L as calcium carbonate: 0 to 60 soft, 61 to 120 moderately hard, 121 to 180 hard, over 180 very hard. One grain per gallon is 17.1 mg/L. More in <a href="/guides/water-hardness-chart/">the hardness chart</a>.'],
    ['Why is my city missing?', `We only publish a city when at least ${R.MIN_SITES} monitoring sites and ${R.MIN_DAYS} sample days lie within ${Math.round(R.RADIUS_KM * 0.621)} miles, or when we have read the utility's own figure. ${SKIPPED.length} of the ${R.TOP_CITIES} largest cities did not pass, and we would rather show nothing than a shaky number.`],
  ];
  const body = `<h1>Water hardness by ZIP code</h1>
<p class="lead">Type any US ZIP code to see how hard the water around it is, and the nearest city tap figure we have, with the source of each number.</p>
<div class="tool" data-tool="zip"><noscript>The ZIP lookup needs JavaScript. Pick your state on the <a href="/water-hardness/">state list</a> instead.</noscript></div>
<h2>Does your city have hard water?</h2>
<p class="small muted">Tap water, from each utility's own published figures.</p>
${cards(utilityCities.map(card))}
<h2>More large cities</h2>
<p class="small muted">For these we show rivers, lakes and wells near the city, not the tap.</p>
${cards(others.map(card))}
<p><a href="/water-hardness/">All ${CITIES.length} cities by state</a></p>
<h2>Hardness map</h2>
${tileMap()}
<h2>Size a softener</h2>
<p>Household size, water use and hardness give grains per day; a week of that is the capacity to buy. The calculator also says when a softener is not worth it.</p>
${calcTool()}
${shop('test', 'Testing your own water?')}
<h2>Guides</h2>
${cards(guides.map((g) => [`/guides/${g.slug}/`, g.h1, g.card || '']))}
${faqHtml(faq)}`;
  return {
    path, title, description, published: UPDATED.home,
    html: page({
      path, title, description, body, nav: '/', tool: true,
      jsonld: { '@context': 'https://schema.org', '@graph': [
        { '@type': 'WebSite', name: SITE.name, url: SITE.url + '/' },
        { '@type': 'WebApplication', name: 'Water softener size calculator', url: SITE.url + '/water-softener-size-calculator/', applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
        faqLd(faq),
      ] },
    }),
  };
}

export function calculatorPage() {
  const path = '/water-softener-size-calculator/';
  const title = 'Water Softener Size Calculator: Grains, Tank, Salt';
  const description = 'Work out the water softener size you need from household size, water use, hardness and iron, plus regeneration days and salt per year.';
  const rows = [5, 10, 15, 20, 25].map((g) => [`${g} gpg (${H.fmtInt(H.toMgL(g))} mg/L)`, ...[2, 3, 4, 5, 6].map((p) => { const r = H.sizeSoftener({ people: p, hardnessGpg: g }); return r.size ? H.fmtK(r.size) : 'over 80K'; })]);
  const faq = [
    ['How do you calculate water softener size?', `People × gallons per person per day × hardness in grains per gallon = grains per day. Multiply by the days you want between regenerations (7 is typical) and pick the next common size up. Example: 4 people × 75 gallons × 10 gpg = 3,000 grains a day, or 21,000 a week, so a 24K unit.`],
    ['What about iron?', `A common rule of thumb adds 4 grains per gallon of capacity for each mg/L (ppm) of iron. It is a rule of thumb, not a standard. Above about ${H.IRON_LIMIT} mg/L of iron, a softener is the wrong tool on its own (Alberta Agriculture, <i>Water Softening</i>); treat the iron first.`],
    ['Why 75 gallons per person?', 'The EPA puts average home use at 82 gallons per person a day, including outdoor use that does not need softening. 75 is a middle value; change it if you know your own use from a water bill.'],
    ['Is a bigger softener better?', 'Up to a point. A bigger tank regenerates less often and can run at a lower salt dose, which uses salt more efficiently. Too big, and the resin sits for weeks between regenerations. Seven to eight days is the usual aim.'],
  ];
  const body = `<h1>Water softener size calculator</h1>
<p class="lead">Enter your household and your hardness. You get grains per day, the capacity for a regeneration about once a week, the common size that covers it, and salt per year.</p>
${calcTool()}
${shop('softener', 'Comparing softeners?')}
<h2>Sizes at a glance</h2>
${table(['Hardness', '2 people', '3 people', '4 people', '5 people', '6 people'], rows, 'Smallest common size (24K, 32K, 48K, 64K, 80K grains) for 75 gallons per person a day and 7 days between regenerations, no iron.')}
<h2>How it works</h2>
<ol class="list"><li><b>Compensated hardness</b> = hardness in gpg + ${H.IRON_GRAINS_PER_PPM} × iron in mg/L (rule of thumb).</li>
<li><b>Grains per day</b> = people × gallons per person per day × compensated hardness.</li>
<li><b>Capacity needed</b> = grains per day × days between regenerations (7 or 8 days).</li>
<li><b>Size</b> = the smallest of 24K, 32K, 48K, 64K and 80K that is at least the capacity needed.</li>
<li><b>Salt per year</b> = grains per day × 365, divided by about ${H.fmtInt(H.GRAINS_PER_LB_FULL)} grains per pound at a full salt dose, or ${H.fmtInt(H.GRAINS_PER_LB_HALF)} at a half dose. Both come from one cubic foot of resin removing about 30,000 grains on about 6 kg (13.2 lb) of salt, and a half dose giving about two-thirds of that (Alberta Agriculture, <i>Water Softening</i>).</li></ol>
<p>Nominal sizes are the most a unit removes at its highest salt setting. Real softeners keep a reserve and regenerate a little early, so expect to use somewhat more salt than the estimate. Don't know your hardness? <a href="/">Look it up by ZIP code</a> or <a href="/guides/how-to-test-water-hardness-at-home/">test it</a>.</p>
${faqHtml(faq)}`;
  return {
    path, title, description,
    html: page({ path, title, description, body, nav: path, tool: true, jsonld: { '@context': 'https://schema.org', '@graph': [
      { '@type': 'WebApplication', name: 'Water softener size calculator', url: SITE.url + path, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
      faqLd(faq),
    ] } }),
  };
}

export function methodPage() {
  const path = '/how-we-calculate/';
  const title = 'Sources and Method: How We Get Each Hardness Number';
  const description = 'Where every water hardness number on this site comes from: Water Quality Portal samples, utility reports, Census data, and the softener maths.';
  const utilRows = UTILITY_ALL.map((u) => [`${esc(u.city)}, ${u.state}`, u.found ? `<a href="${esc(u.url)}" rel="nofollow noopener" target="_blank">${esc(u.utility)}</a>` : '—', u.found ? esc(u.public_period) : 'not used: no figure we could read on the utility\'s own site']);
  const body = `<h1>Sources and method</h1>
<p class="lead">Every number on this site comes from a public dataset or a utility's own published report. Nothing is estimated by hand. Where we only have river and well samples for a city, we do not say whether its tap water is hard. This page lists the sources, the rules, and what the numbers are not.</p>
<h2>1. Samples near each city</h2>
<p><b>Source:</b> the <a href="https://www.waterqualitydata.us/" rel="nofollow noopener" target="_blank">Water Quality Portal</a>, run by the U.S. Geological Survey, the U.S. Environmental Protection Agency and the National Water Quality Monitoring Council. It holds samples from USGS and from state, tribal and local agencies. Downloaded ${META.wqp.fetchedFrom === META.wqp.fetchedTo ? META.wqp.fetchedTo : `${META.wqp.fetchedFrom} to ${META.wqp.fetchedTo}`}, one state at a time.</p>
<p><b>What we asked for:</b> characteristic "Hardness, Ca, Mg" or "Total hardness", sample medium water, samples from ${R.FROM} on, from USGS (NWIS) and the EPA's WQX database (STORET).</p>
<p><b>What we kept:</b> ${H.fmtInt(c.keptSamples)} of ${H.fmtInt(c.rawSamples)} results, at ${H.fmtInt(c.keptSites)} sites in ${c.states} states and DC. We dropped results that were not detected, not in mg/L, under ${R.MIN_MGL} mg/L (placeholder values such as 0.999 and results in other units turn up there), above ${H.fmtInt(R.MAX_MGL)} mg/L, or from sites without a location, and every result from estuaries, tidal water, the ocean, wetlands, outfalls and facilities. We kept wells, springs, streams, rivers, lakes, reservoirs and canals.</p>
<p><b>How a city's number is made:</b></p>
<ol class="list"><li>One value per site per day (the median when a day has several).</li>
<li>Each site's figure is the median of its days.</li>
<li>A city takes every site within ${R.RADIUS_KM} km (${Math.round(R.RADIUS_KM * 0.621)} miles) of its Census internal point.</li>
<li>The city's figure is the median of those site figures, so one busy station cannot outvote the rest. We also give the middle half of the site figures (25th to 75th percentile), and separate medians for wells and for surface water where at least ${R.MIN_GROUP_SITES} sites of each kind exist.</li>
<li><b>Minimum:</b> a city is published only with at least ${R.MIN_SITES} sites and ${R.MIN_DAYS} sample days in the circle. ${SKIPPED.length} of the ${R.TOP_CITIES} largest cities fall short and get no page.</li></ol>
<p><b>What it is not:</b> these are samples of natural water, mostly taken for river and groundwater monitoring. They are not tap water. A city may pipe its water from a reservoir far away, mix sources, or soften it at the plant. Treat a sample median as a guide to the local water, and your utility's report or a home test as the answer for your tap.</p>
<h2>2. Utility reports</h2>
<p>For the largest cities we looked for the hardness figure in the utility's own annual water quality report or official water-quality page, read on the utility's or city's own website. Where we found one, it leads the city page and answers "does this city have hard water?", with the period, the unit as published and the link. Where a utility gives only a range across its plants or sources, we show the range; if the range crosses classes, the answer is "it varies". Utilities update their reports each year; their newest report wins over this site.</p>
${table(['City', 'Utility source', 'Period'], utilRows, `Read ${READ[0]} to ${READ.at(-1)}. "Not used" means we could not read a figure on the utility's own site.`, 'txt')}
<h2>3. Cities and ZIP codes</h2>
<p>City list and population: U.S. Census Bureau, Vintage 2024 population estimates for incorporated places (the ${R.TOP_CITIES} largest). City points: Census 2024 Gazetteer, places.</p>
<p>ZIP lookup: Census 2024 Gazetteer, ZIP Code Tabulation Areas. Each ZIP area gets its own figure by the same rule as a city: every site within ${R.RADIUS_KM} km (${Math.round(R.RADIUS_KM * 0.621)} miles) of its internal point, or ${R.ZIP_WIDE_KM} km (${Math.round(R.ZIP_WIDE_KM * 0.621)} miles) when the smaller circle has too few, with the same minimum of ${R.MIN_SITES} sites and ${R.MIN_DAYS} sample days. ${H.fmtInt(META.census.zipsArea)} of ${H.fmtInt(META.census.zctas)} ZIP areas pass. It also shows the nearest city with a utility tap figure within ${R.ZIP_KM} km (${Math.round(R.ZIP_KM * 0.621)} miles), for ${H.fmtInt(META.census.zipsTap)} ZIP areas. A ZIP code does not tell us your utility.</p>
<h2>4. Units and classes</h2>
<ul class="list"><li>Hardness is given as calcium carbonate. mg/L and ppm are the same thing in water.</li>
<li>1 grain = 64.79891 mg and 1 US gallon = 3.785411784 L (NIST Handbook 44, Appendix C), so 1 grain per gallon = ${H.MGL_PER_GPG.toFixed(3)} mg/L.</li>
<li>Classes from the USGS Water Science School, <a href="https://www.usgs.gov/special-topics/water-science-school/science/hardness-water" rel="nofollow noopener" target="_blank">Hardness of Water</a>: 0–60 mg/L soft, 61–120 moderately hard, 121–180 hard, over 180 very hard.</li></ul>
<h2>5. Softener maths</h2>
<ul class="list"><li>Water use default: 75 gallons per person a day. The EPA's <a href="https://www.epa.gov/watersense/statistics-and-facts" rel="nofollow noopener" target="_blank">WaterSense statistics</a> give 82 gallons a day per person at home, which includes outdoor use.</li>
<li>Iron: ${H.IRON_GRAINS_PER_PPM} extra grains per gallon for each mg/L of iron, a common industry rule of thumb, not a standard. Above about ${H.IRON_LIMIT} mg/L, a softener alone is not enough.</li>
<li>Resin and salt: about 30,000 grains per cubic foot of resin on about 6 kg of salt, and two-thirds of that on a half dose (Alberta Agriculture and Forestry, <i>Water Softening</i>, Agdex 716(D32)). We do not show salt prices; multiply the pounds by your local price.</li>
<li>Sodium: a salt softener swaps each unit of hardness for sodium, about ${H.fmt1(H.SODIUM_MGL_PER_GPG)} mg/L of sodium for each grain per gallon removed (from the chemistry: two sodium ions per calcium ion).</li>
<li>All of this is one tested file, <code>src/hardness.mjs</code>; the browser runs the same file.</li></ul>
<p class="small muted">Last checked ${UPDATED.method}.</p>`;
  return {
    path, title, description, published: UPDATED.method,
    html: page({ path, title, description, body, nav: path, jsonld: { '@context': 'https://schema.org', '@graph': [{
      '@type': 'Dataset', name: 'US city water hardness summaries', description: `Median water hardness near ${CITIES.length} US cities from Water Quality Portal samples (${R.FROM.slice(0, 4)} on), plus utility-published figures for ${META.utilities} cities.`,
      url: SITE.url + path, isBasedOn: 'https://www.waterqualitydata.us/', creator: { '@type': 'Organization', name: SITE.name }, variableMeasured: 'Water hardness as CaCO3 (mg/L)', spatialCoverage: 'United States',
    }] } }),
  };
}

export function aboutPage() {
  const path = '/about/';
  const title = `About ${SITE.name}`;
  const description = `${SITE.name} shows US water hardness by city and ZIP from public data and utility reports, and sizes water softeners with a tested formula.`;
  const body = `<h1>About ${esc(SITE.name)}</h1>
<p>${esc(SITE.name)} is a small free site by ${esc(SITE.owner)}. It answers two questions: how hard is the water where I live, and what size softener (if any) do I need?</p>
<p>Most hardness numbers online come without a date or a source. Here every number has both. When we cannot back a city with enough data, we leave it out. The method is on <a href="/how-we-calculate/">sources and method</a>.</p>
<p>We do not sell water treatment and we do not rank brands. Some shopping links may earn us a commission later; that never changes a number.</p>
<p>Found a mistake, or have your utility's newer report? Email <a href="mailto:${SITE.contact}">${SITE.contact}</a>.</p>`;
  return { path, title, description, html: page({ path, title, description, body }) };
}

export function privacyPage() {
  const path = '/privacy/';
  const title = `Privacy: ${SITE.name}`;
  const description = `What ${SITE.name} collects: Google Analytics page views without ad storage, and nothing you type into the calculator or ZIP box is sent to us.`;
  const body = `<h1>Privacy</h1>
<p>Last updated ${CHECKED}.</p>
<h2>What we collect</h2>
<p>We use Google Analytics 4 to count page views and see which pages help people. It records the page address, the referring page, your browser and device type, and your approximate location (from your IP address, which Google does not store for us). We have turned off Google signals and ad personalization, and ad storage is denied everywhere. In the European Economic Area, the UK and Switzerland, analytics cookies are off and Google receives cookieless pings only. Elsewhere, Google Analytics sets first-party cookies (<code>_ga</code>, <code>_ga_*</code>) to tell visits apart.</p>
<h2>What we do not collect</h2>
<p>The ZIP lookup and the calculator run in your browser. The ZIP box downloads a small public data file for the first three digits of the ZIP code you typed; the number itself, your household size and your results are not sent to us or to Google. There are no accounts, no forms and no ads.</p>
<h2>Links to other sites</h2>
<p>Links to utilities, government sources and shops take you to their sites, under their own privacy rules.</p>
<h2>Contact</h2>
<p><a href="mailto:${SITE.contact}">${SITE.contact}</a></p>`;
  return { path, title, description, html: page({ path, title, description, body }) };
}

export function notFoundPage() {
  const path = '/404.html';
  const title = `Page not found: ${SITE.name}`;
  const description = 'This page does not exist. Look up water hardness by ZIP code or pick your state from the list of every covered US city.';
  const body = `<h1>Page not found</h1><p>Try the <a href="/">ZIP lookup</a> or <a href="/water-hardness/">pick your state</a>.</p>`;
  return { path, title, description, html: page({ path, title, description, body, noindex: true }) };
}

export { statePages };
