// City pages, state pages and the all-states hub (with the tile map).
import { SITE, UPDATED } from './config.mjs';
import { CITIES, META, SITE_NAMES, SKIPPED, STATE_DATA, headline, wqpSiteUrl } from './data.mjs';
import { esc, page, shop, table } from './layout.mjs';
import { H, both, calcTool, cards, chip, crumbLd, crumbs, dateRange, faqHtml, faqLd, scaleBar } from './parts.mjs';
import { STATES } from './states.mjs';
import { km } from '../tools/build-data.mjs';

const R = META.rules;
const mi = (k) => Math.round(k * 0.621371);
const radiusMi = mi(R.RADIUS_KM);
export const MIN_STATE_SITES = 20;

/** The headline as text: "15.0 gpg (257 mg/L)" or, for a published range only, "10.0–17.6 gpg (172–302 mg/L)". */
export function headlineText(c) {
  if (c.util && c.util.leadIsMid && c.util.min != null && c.util.max != null) {
    return {
      gpg: `${H.fmt1(H.toGpg(c.util.min))}–${H.fmt1(H.toGpg(c.util.max))} gpg`,
      mgL: `${H.fmtInt(c.util.min)}–${H.fmtInt(c.util.max)} mg/L`,
      ppm: `${H.fmtInt(c.util.min)}–${H.fmtInt(c.util.max)} ppm`,
    };
  }
  const m = headline(c).mgL;
  return { gpg: `${H.fmt1(H.toGpg(m))} gpg`, mgL: `${H.fmtInt(m)} mg/L`, ppm: `${H.fmtInt(m)} ppm` };
}

/** True when the utility gives only a range and its two ends fall in different USGS classes: no single class fits. */
export const spans = (c) => Boolean(c.util && c.util.leadIsMid && c.util.min != null && c.util.max != null && H.classify(c.util.min).key !== H.classify(c.util.max).key);

/** The class in words: "soft", or "moderately hard to very hard" for a range that crosses classes. */
export const classText = (c) => (spans(c) ? `${H.classify(c.util.min).label.toLowerCase()} to ${H.classify(c.util.max).label.toLowerCase()}` : H.classify(headline(c).mgL).label.toLowerCase());
const classChip = (c) => (spans(c) ? `${chip(c.util.min)} to ${chip(c.util.max)}` : chip(headline(c).mgL));

/**
 * The one-word answer to "does this city have hard water?". Only from a utility's own figure.
 * For a city where we have river and well samples only there is no yes or no, so it returns null.
 */
export function hardWord(c) {
  if (!c.util) return null;
  const keys = ['soft', 'moderate', 'hard', 'very'];
  const [lo, hi] = (spans(c) ? [c.util.min, c.util.max] : [headline(c).mgL, headline(c).mgL]).map((v) => keys.indexOf(H.classify(v).key));
  if (hi === 0) return 'No';
  if (lo >= 2) return 'Yes';
  return hi === 1 ? 'Not very' : 'It varies';
}

export const hardQuestion = (c) => `Does ${c.name}, ${c.st} have hard water?`;

/** The answer as one or two sentences (HTML): the utility's figure, or plainly that we do not have one. */
export function hardAnswer(c, tapHref = '#tap') {
  const t = headlineText(c), name = esc(c.name);
  if (c.util) {
    const u = c.util, word = hardWord(c);
    const also = u.avg != null && u.min != null && u.max != null ? `, with results from ${H.fmt1(H.toGpg(u.min))} to ${H.fmt1(H.toGpg(u.max))} gpg` : '';
    const period = /^year not stated/.test(c.utility.public_period) ? 'no year given' : esc(c.utility.public_period);
    return `<b>${word}.</b> Tap water in ${name} is ${classText(c)}: ${t.gpg} (${t.mgL})${u.avg != null ? ' on average' : ''}${also}, by the utility's own figures (${esc(c.utility.utility.replace(/ \([^)]*\)$/, ''))}, ${period}).`;
  }
  const w = c.wqp;
  return `<b>We cannot say for the tap.</b> We have not read a hardness figure from the water utility in ${name}. Natural water (rivers, lakes and wells) within ${radiusMi} miles has a median of ${both(w.mgL)}, which is ${H.classify(w.mgL).label.toLowerCase()} on the USGS scale. Utilities pipe in, blend and treat water, so the tap can be softer or harder: <a href="${tapHref}">check your own tap</a>.`;
}

// A number goes in the title only when it is the utility's own figure. For sample-based cities the
// search result must not read as a tap figure, so the title carries no number and the description says
// plainly that it is nearby natural water.
function cityTitle(c) {
  const t = headlineText(c);
  const opts = c.util ? [
    `${c.name}, ${c.st} Water Hardness: ${t.gpg} (${t.ppm})`,
    `${c.name}, ${c.st} Water Hardness: ${t.gpg}`,
    `${c.name} Water Hardness: ${t.gpg}`,
    `${c.name}, ${c.st} Water Hardness`,
  ] : [
    `${c.name}, ${c.st} Water Hardness: Local Data + Softener Size`,
    `${c.name}, ${c.st} Water Hardness and Softener Size`,
    `${c.name}, ${c.st} Water Hardness`,
  ];
  return opts.find((x) => x.length <= 60) || opts.at(-1).slice(0, 60);
}

function cityDescription(c) {
  const t = headlineText(c), cls = classText(c);
  const opts = c.util ? [
    `${hardQuestion(c)} ${hardWord(c)}: ${t.gpg} (${t.mgL}), ${cls}, by the utility's own figures. What it means at home.`,
    `${hardQuestion(c)} ${hardWord(c)}: ${t.gpg}, ${cls}, by the utility's own figures. What it means at home.`,
    `${c.name}, ${c.stateName} water hardness: ${t.gpg} (${t.mgL}), ${cls}, from the utility report. What it means at home and whether you need a softener.`,
    `${c.name}, ${c.st} water hardness: ${t.gpg} (${t.mgL}), ${cls}, from the utility report. Sources and softener size.`,
    `${c.name}, ${c.st} water hardness: ${t.gpg}, ${cls}. Sources, dates and softener size.`,
  ] : [
    `Rivers, lakes and wells near ${c.name}, ${c.st} have a median hardness of ${t.gpg} (${t.mgL}). Not a tap reading: how to check yours, and softener sizing.`,
    `Water near ${c.name}, ${c.st} has a median hardness of ${t.gpg} (${t.mgL}). Not a tap reading: how to check yours, and softener sizing.`,
    `Water near ${c.name}, ${c.st}: median hardness ${t.gpg}. Not a tap reading: how to check yours.`,
  ];
  return opts.find((x) => x.length <= 155);
}

/** One-line summary for a city card, saying which kind of number it is. */
export const cardLine = (x) => (x.util ? `tap: ${headlineText(x).gpg}, ${classText(x)}` : `area samples: ${headlineText(x).gpg}, ${H.classify(headline(x).mgL).label.toLowerCase()}`);

/** The nearest other city pages, within 100 miles or in the same state. */
const nearestCities = (c, n = 6) => CITIES.filter((x) => x !== c).map((x) => ({ x, d: km(c, x) }))
  .filter(({ x, d }) => d <= 161 || x.st === c.st).sort((a, b) => a.d - b.d).slice(0, n);

/**
 * A monitoring site's name as text. Agencies write them in capitals or code ("CUYAHOGA R AT AKRON OH"),
 * so all-capital names are put in title case; the site ID stays in the link's address. Wells keep their ID
 * as the label: a well's name is usually a code and can be a landowner's name.
 */
export function siteLabel(s) {
  const raw = (SITE_NAMES[s.id] || '').replace(/\s+/g, ' ').replace(/ ?#(?=\d)/g, ' No. ').replace(/[<>]/g, '').trim();
  if (!/[a-z]{3}/i.test(raw) || /well/i.test(s.type || '')) return s.id;
  if (/[a-z]/.test(raw)) return raw;
  return raw.split(' ').map((w) => (/\d/.test(w) ? w : w.toLowerCase())).join(' ').replace(/(^|[\s(\/.-])([a-z])/g, (m, a, b) => a + b.toUpperCase())
    .replace(/\b(Nr|At|Of|The|And|In|On|To|From|Near|Above|Below|Abv|Blw)\b/g, (m) => m.toLowerCase()).replace(/^./, (m) => m.toUpperCase())
    .replace(/\b(Us|Usgs|Nw|Ne|Sw|Se|Wwtp|Ii|Iii)\b/g, (m) => m.toUpperCase())
    .replace(/\b(\d+)(ST|ND|RD|TH)\b/g, (m, n, x) => n + x.toLowerCase())
    .replace(/,? ([A-Z][a-z])\.?$/, (m, st) => (STATES[st.toUpperCase()] ? m.replace(st, st.toUpperCase()) : m));
}
const siteLink = (s) => `<a href="${esc(wqpSiteUrl(s))}" rel="nofollow noopener" target="_blank">${esc(siteLabel(s))}</a>`;
const miles = (k) => (mi(k) ? `${mi(k)} ${mi(k) === 1 ? 'mile' : 'miles'}` : 'under a mile');

/** What the nearby samples show: the share in each class, the softest and hardest places, wells against rivers, and the state. */
function localSection(c) {
  const w = c.wqp, name = esc(c.name), k = w.classes;
  const pct = (n) => { const p = (n / w.sites) * 100; return p > 0 && p < 1 ? 'under 1%' : `${Math.round(p)}%`; };
  const bar = H.CLASSES.map((x) => [x.label, k[x.key]]);
  const ps = [];
  if (w.ends && w.ends[1].mgL > w.ends[0].mgL * 1.3) {
    const [lo, hi] = w.ends;
    ps.push(`Among places sampled on at least 3 days, the softest water is at ${siteLink(lo)} (${esc(lo.type.toLowerCase())}, ${miles(lo.km)} from the city center): ${both(lo.mgL)}. The hardest is at ${siteLink(hi)} (${esc(hi.type.toLowerCase())}, ${miles(hi.km)}): ${both(hi.mgL)}.`);
  }
  if (w.ground && w.surface) {
    const g = w.ground.mgL, s = w.surface.mgL, r = g / s;
    ps.push(r >= 1.2 ? `Wells and springs here run harder than rivers and lakes: ${both(g)} (${w.ground.sites} sites) against ${both(s)} (${w.surface.sites} sites). If you are on a private well, expect the higher end.`
      : r <= 1 / 1.2 ? `Rivers and lakes here run harder than wells and springs: ${both(s)} (${w.surface.sites} sites) against ${both(g)} (${w.ground.sites} sites).`
        : `Wells and springs (${both(g)}, ${w.ground.sites} sites) and rivers and lakes (${both(s)}, ${w.surface.sites} sites) are about equally hard here.`);
  } else if (w.ground) ps.push(`Wells and springs: ${both(w.ground.mgL)} (${w.ground.sites} sites). Too few rivers or lakes were sampled for a figure of their own.`);
  else if (w.surface) ps.push(`Almost all of these samples are from rivers, lakes and canals (${both(w.surface.mgL)}, ${w.surface.sites} sites). Too few wells were sampled to say how hard well water is.`);
  const s = STATE_DATA.find((x) => x.st === c.st);
  if (s && s.sites >= MIN_STATE_SITES) {
    const diff = w.mgL / s.mgL;
    ps.push(`${esc(c.stateName)} as a whole has a median of ${both(s.mgL)} across ${H.fmtInt(s.sites)} sites, so water near ${name} is ${diff >= 1.15 ? `harder than is typical for the state` : diff <= 0.87 ? 'softer than is typical for the state' : 'about typical for the state'}.`);
  }
  return `<h2>Rivers, lakes and wells near ${name}</h2>
${table(bar.map(([l]) => l), [bar.map(([, n]) => `${pct(n)}<br><small class="muted">${H.fmtInt(n)} site${n === 1 ? '' : 's'}</small>`)], `Share of the ${H.fmtInt(w.sites)} monitoring sites within ${radiusMi} miles in each USGS class, by each site's median.`)}
${ps.map((p) => `<p>${p}</p>`).join('\n')}`;
}

const SHORT_VERDICT = { soft: 'No', moderate: 'Probably not', hard: 'Maybe', very: 'Likely yes' };
/** Softener sizes for a home of four at three hardness levels. */
function whatIfTable(levels, caption) {
  const rows = levels.map(([label, v]) => {
    const r = H.sizeSoftener({ people: 4, hardnessGpg: Math.round(H.toGpg(v) * 10) / 10 });
    const cls = H.classify(v);
    return [`${label}<br><small class="muted">${both(v)}</small>`, `${SHORT_VERDICT[cls.key]}<br><small class="muted">${cls.label.toLowerCase()}</small>`, cls.key === 'soft' ? 'none' : r.size ? H.fmtK(r.size) : 'over 80K', cls.key === 'soft' ? '—' : `${H.fmtInt(r.saltLbYear.low)}–${H.fmtInt(r.saltLbYear.high)} lb`];
  });
  return table(['If your tap is like', 'Softener?', 'Size', 'Salt a year'], rows, caption + ' Four people, 75 gallons each a day, regenerating every 7 days, no iron (<a href="/how-we-calculate/">assumptions</a>). Use the calculator for your own household.');
}

const nearbyLevels = (c) => whatIfTable([['Softer site', c.wqp.p25], ['Middle site', c.wqp.mgL], ['Harder site', c.wqp.p75]], 'Middle site: the median. One nearby site in 4 is softer than the softer site, and 1 in 4 is harder than the harder one.');
const rangeLevels = (c) => whatIfTable([['Low end', c.util.min], ['Middle', c.util.lead], ['High end', c.util.max]], 'The two ends and the middle of the range the utility publishes.');

function utilityBlock(c) {
  const u = c.utility, m = c.util;
  const pub = (v) => `${v} ${esc(u.unit === 'gpg' ? 'grains per gallon' : u.unit)}`;
  const parts = [];
  if (u.avg != null) parts.push(`average ${pub(u.avg)}`);
  if (u.min != null && u.max != null) parts.push(`range ${pub(u.min)} to ${pub(u.max)}`);
  const conv = [m.avg != null ? `average ${both(m.avg)}` : '', m.min != null && m.max != null ? `range ${both(m.min)} to ${both(m.max)}` : ''].filter(Boolean).join('; ');
  return `<h3>What the utility publishes</h3>
<p><b>${esc(u.utility)}</b> reports hardness as ${parts.join(', ')}. Period: ${esc(u.public_period)}.${u.unit === 'ppb' ? ' (ppb divided by 1,000 gives mg/L.)' : ''} In both units: ${conv}.</p>
${u.public_note ? `<p class="note">${esc(u.public_note)}</p>` : ''}
<p class="src">Source: <a href="${esc(u.url)}" rel="nofollow noopener" target="_blank">${esc(u.utility)}, its own published figures</a>, read ${esc(u.read_on)}. Utilities update these every year; their latest report wins over this page.</p>`;
}

const TAP_LIST = `<ul class="list"><li>Every community water system must publish an annual water quality report (Consumer Confidence Report). Find yours through the <a href="https://www.epa.gov/ccr/ccr-information-consumers" rel="nofollow noopener" target="_blank">EPA's report finder</a> and look for "hardness" or "calcium".</li>
<li>On a private well, nobody tests for you. A strip or drop test takes two minutes: see <a href="/guides/how-to-test-water-hardness-at-home/">how to test water hardness at home</a>.</li></ul>`;

export function cityPage(c) {
  const h = headline(c), cls = H.classify(h.mgL), w = c.wqp, t = headlineText(c);
  const title = cityTitle(c), description = cityDescription(c);
  const ok = !w.thin; // false only for a utility-figure city with too few nearby samples
  const years = ok ? dateRange(w.from, w.to) : '';
  const differ = ok && c.util && H.classify(c.util.lead).key !== H.classify(w.mgL).key;
  const eff = H.EFFECTS[cls.key];
  const v = H.verdict(h.mgL);
  const gpgR = Math.round(H.toGpg(h.mgL) * 10) / 10; // the calculator starts from this rounded figure too
  const size4 = H.sizeSoftener({ people: 4, hardnessGpg: gpgR });
  const varies = spans(c);
  const soft = cls.key === 'soft' && !varies;
  const near = nearestCities(c);
  const trail = [['/', 'Home'], ['/water-hardness/', 'States'], [`/water-hardness/${c.path.split('/')[2]}/`, c.stateName], [null, c.name]];

  const lead = c.util
    ? `<p class="sub" style="margin:0 0 4px">Published by the utility</p><p class="big">${t.gpg}</p><p class="stat"><b>${t.mgL}</b> <span>${classChip(c)}</span></p>
<p class="sub">${c.util.leadIsMid ? 'Range' : 'Average'} published by ${esc(c.utility.utility)} (${esc(c.utility.public_period)}). ${ok ? `Rivers, lakes and wells within ${radiusMi} miles: median ${both(w.mgL)} across ${w.sites} sites, ${years}.` : ''}</p>`
    : `<p class="sub" style="margin:0 0 4px">Natural water near ${esc(c.name)} (median of nearby samples, not tap)</p><p class="big">${t.gpg}</p><p class="stat"><b>${t.mgL}</b> ${chip(h.mgL)}</p>
<p class="sub">Median of ${w.sites} river, lake and well monitoring sites within ${radiusMi} miles of ${esc(c.name)}, sampled ${years} (${H.fmtInt(w.days)} sample days). This is natural water near the city, not a tap reading.</p>`;

  const sizeRows = [1, 2, 3, 4, 5, 6].map((p) => {
    const r = H.sizeSoftener({ people: p, hardnessGpg: gpgR });
    return [`${p} ${p === 1 ? 'person' : 'people'}`, H.fmtInt(r.grainsPerDay), H.fmtInt(r.needed), r.size ? H.fmtK(r.size) : 'over 80K', `${H.fmtInt(r.saltLbYear.low)}–${H.fmtInt(r.saltLbYear.high)} lb`];
  });

  const siteRows = !ok ? [] : w.nearest.map((s) => [
    siteLink(s), esc(s.type), mi(s.km) ? `${mi(s.km)} mi` : 'under 1 mi', H.fmtInt(s.n), dateRange(s.from, s.to), H.fmtInt(s.mgL),
  ]);
  // The closest covered city whose utility figure we have read: tap water, though from another system.
  const peer = c.util ? null : CITIES.filter((x) => x.util).map((x) => ({ x, d: km(c, x) })).sort((a, b) => a.d - b.d)[0];

  const faq = [
    [hardQuestion(c), hardAnswer(c)], // shown at the top of the page, not again in the list below
    soft && c.util
      ? [`Do I need a water softener in ${c.name}?`, `Not on city water. At ${t.gpg} there is almost nothing for a softener to remove. A private well is different: test it first.`]
      : [`What size water softener do I need in ${c.name}?`, c.util
        ? `At ${H.fmt1(H.toGpg(h.mgL))} grains per gallon${varies ? ', the middle of the published range' : ''}, a family of four using 75 gallons each a day removes about ${H.fmtInt(size4.grainsPerDay)} grains a day, so about ${H.fmtInt(size4.needed)} grains between weekly regenerations. ${size4.size ? `The smallest common size that covers it is ${H.fmtK(size4.size)}.` : 'That is more than the common home sizes; ask a water treatment pro.'}`
        : `It depends on your tap, so get that number first. ${soft ? `If it matched the median of nearby natural water (${both(w.mgL)}), you would not need one.` : `If it matched the median of nearby natural water (${both(w.mgL)}), a family of four would need about ${H.fmtInt(size4.needed)} grains between weekly regenerations${size4.size ? `, so a ${H.fmtK(size4.size)} unit` : ', more than the common home sizes'}.${cls.key === 'moderate' ? ' At that level a softener is a comfort choice, not a need.' : ''}`}`],
    ...(ok && w.ground ? [[`How hard is well water near ${c.name}?`, `The ${w.ground.sites} wells and springs with samples within ${radiusMi} miles have a median of ${both(w.ground.mgL)}, ${H.classify(w.ground.mgL).label.toLowerCase()} on the USGS scale${c.util ? `, against ${t.gpg} published for the city supply` : ''}. Wells a short distance apart can differ a lot, so test your own.`]] : []),
  ];

  const body = `${crumbs(trail)}
<h1>${esc(c.name)}, ${c.st} water hardness</h1>
<h2 style="margin-top:14px">${esc(hardQuestion(c))}</h2>
<p>${hardAnswer(c)}</p>
<div class="card">${lead}${varies ? scaleBar(c.util.min, c.util.max) : scaleBar(h.mgL)}</div>
${c.util ? `<h2>What ${varies ? 'that' : `${cls.label.toLowerCase()} water`} means at home</h2>
${varies ? `<ul class="list">${[['At the low end', c.util.min], ['At the high end', c.util.max]].map(([l, x]) => { const e = H.EFFECTS[H.classify(x).key]; return `<li><b>${l}, ${both(x)}:</b> ${e.kettle} ${e.soap}</li>`; }).join('')}</ul>` : `<ul class="list"><li><b>Kettle and coffee maker:</b> ${eff.kettle}</li><li><b>Dishwasher:</b> ${eff.dishes}</li><li><b>Soap and cleaning:</b> ${eff.soap}</li><li><b>Shower:</b> ${eff.skin}</li></ul>`}
<h2>Do you need a water softener in ${esc(c.name)}?</h2>
${varies ? `<p>${hardWord(c) === 'Yes' ? 'Probably: the whole published range is hard water' : 'It depends on the water that reaches you'}. The utility gives a range, not one number, so test your tap or ask the utility before you buy.</p>
${rangeLevels(c)}
<p>The calculator starts from the middle of the range, ${H.fmt1(gpgR)} gpg. Put in your own figure when you have it.</p>` : `<p><span class="chip k-${cls.key}">${cls.label}</span> ${esc(v.text)}${soft && ok && H.classify(w.p75).key !== 'soft' ? ` That is for city water. On a private well nearby it can be different: a quarter of the sampled sites within ${radiusMi} miles are above ${both(w.p75)}.` : ''}</p>`}
${soft ? '<p>On a well, or curious? Put in your own reading.</p>' : ''}
${calcTool(h.mgL)}
${soft || varies ? '' : table(['Household', 'Grains a day', 'Grains a week', 'Smallest common size', 'Salt a year'], sizeRows, `At ${H.fmt1(gpgR)} gpg${c.util.leadIsMid ? ' (the middle of the published range)' : ''}, 75 gallons per person a day, regenerating every 7 days. Salt: low end at a half salt dose, high end at a full dose (<a href="/how-we-calculate/">assumptions</a>). No iron.`)}
${soft ? '' : shop('softener', 'Comparing softeners?')}` : `<h2>Do you need a water softener in ${esc(c.name)}?</h2>
<p>That depends on your tap, and this page only shows the natural water around the city. Find your tap figure first (see <a href="#tap">check your own tap</a>), then compare:</p>
${nearbyLevels(c)}
${peer && peer.d <= 64 ? `<p class="info">The nearest city where we have read the utility's own tap figure is <a href="${peer.x.path}">${esc(peer.x.name)}, ${peer.x.st}</a>, ${mi(peer.d)} miles away: ${headlineText(peer.x).gpg}${peer.x.wqp.thin ? '' : `, against ${H.fmt1(H.toGpg(peer.x.wqp.mgL))} gpg in the natural water around it`}. That is a different water system${peer.x.wqp.thin ? ', so yours can differ' : ', but it shows how far apart tap and natural water can be'}.</p>` : ''}
<p>The calculator starts from the middle site, ${H.fmt1(gpgR)} gpg. Put in your own tap figure when you have it.</p>
${calcTool(h.mgL)}
${shop('softener', 'Comparing softeners?')}
<h2 id="tap">Check your own tap</h2>
${TAP_LIST}
${shop('test', 'Want to test it yourself?')}`}
${c.util ? `<h2>Where the tap figure comes from</h2>${utilityBlock(c)}` : ''}
${ok ? `${localSection(c)}
${w.mgL > 500 ? `<p class="info">Over 500 mg/L is very mineralized water. Some rivers and deep wells are naturally like this, and water suppliers often draw from other sources or treat it, so the tap can be much softer than this median.</p>` : ''}
${differ ? `<p class="info">The utility figure and the nearby samples fall in different classes. That is common: many cities pipe water from distant reservoirs, blend sources or soften at the plant. For your tap, trust the utility report or a home test.</p>` : ''}
${table(['Site (opens the portal)', 'Type', 'Distance', 'Sample days', 'Years', 'Median mg/L'], siteRows, `The ${w.nearest.length} nearest of ${w.sites} sites. Hardness as calcium carbonate.`, 'sites')}
<p class="src">From the Water Quality Portal (run by USGS, EPA and the National Water Quality Monitoring Council), downloaded ${META.wqp.fetchedTo}: ${H.fmtInt(w.days)} sample days at ${w.sites} sites within ${radiusMi} miles of the city center, from ${w.orgs} ${w.orgs === 1 ? 'agency' : 'agencies'}, ${years}. We take each site's median, then the median across sites. <a href="/how-we-calculate/">Method</a>.</p>` : `<p>The <a href="https://www.waterqualitydata.us/" rel="nofollow noopener" target="_blank">Water Quality Portal</a> has hardness samples from only ${w.sites} ${w.sites === 1 ? 'site' : 'sites'} within ${radiusMi} miles of ${esc(c.name)}, below our minimum of ${R.MIN_SITES} sites and ${R.MIN_DAYS} sample days, so this page shows the utility figure only.</p>`}
${c.util ? `<h2 id="tap">Check your own tap</h2>
${TAP_LIST}
${shop('test', 'Want to test it yourself?')}` : ''}
${near.length ? `<h2>Nearby cities</h2>
${cards(near.map(({ x, d }) => [x.path, `${x.name}, ${x.st}`, `${cardLine(x)} · ${mi(d)} mi`]))}` : ''}
<p class="small"><a href="/water-hardness/${c.path.split('/')[2]}/">All covered cities in ${esc(c.stateName)}</a> · <a href="/guides/water-hardness-chart/">What the numbers mean</a> · <a href="/water-softener-size-calculator/">Softener size calculator</a></p>
${faqHtml(faq.slice(1))}`;

  return {
    path: c.path, title, description, published: UPDATED.cities,
    html: page({
      path: c.path, title, description, body, nav: '/water-hardness/', tool: true,
      jsonld: { '@context': 'https://schema.org', '@graph': [
        {
          '@type': 'Dataset', name: `Water hardness near ${c.name}, ${c.st}`,
          description: !ok ? `Water hardness (as calcium carbonate) of ${c.name}, ${c.stateName}, as published by ${c.utility.utility}.` : `Median water hardness (as calcium carbonate) of ${w.sites} monitoring sites within ${R.RADIUS_KM} km of ${c.name}, ${c.stateName}, from Water Quality Portal samples ${years}${c.util ? `, with the figure published by ${c.utility.utility}` : ''}.`,
          url: SITE.url + c.path, ...(ok ? { temporalCoverage: `${w.from}/${w.to}` } : {}),
          spatialCoverage: { '@type': 'Place', name: `${c.name}, ${c.stateName}`, geo: { '@type': 'GeoCoordinates', latitude: c.lat, longitude: c.lon } },
          variableMeasured: 'Water hardness as CaCO3 (mg/L)',
          isBasedOn: [...(ok ? ['https://www.waterqualitydata.us/'] : []), ...(c.utility ? [c.utility.url] : [])],
          creator: { '@type': 'Organization', name: SITE.name },
        },
        faqLd(faq), crumbLd(SITE.url, trail),
      ] },
    }),
  };
}

// ---- states

export const statePages = () => STATE_DATA.filter((s) => s.sites >= MIN_STATE_SITES || s.cities.length);
const stateStats = (s) => s.sites >= MIN_STATE_SITES;

export function statePage(s) {
  const title0 = `${s.name} Water Hardness by City`;
  const title = `${title0}${(title0 + ' (Map + Data)').length <= 60 ? ' (Map + Data)' : ''}`;
  const tapCities = s.cities.filter((c) => c.util);
  const count = `${s.cities.length} ${s.cities.length === 1 ? 'city' : 'cities'}`;
  const lead0 = tapCities[0] && `${hardQuestion(tapCities[0])} ${hardWord(tapCities[0])}: ${headlineText(tapCities[0]).gpg} at the tap.`;
  const description = [
    ...(lead0 ? [`${lead0} ${s.name} water hardness for ${count}, with the source for each number.`, `${lead0} ${s.name} water hardness for ${count}, with sources.`] : []),
    `${s.name} water hardness for ${count}: grains per gallon, mg/L, the USGS class and the source for each, plus softener sizing.`,
  ].find((x) => x.length <= 155);
  const skipped = SKIPPED.filter((x) => x.st === s.st).slice(0, 15);
  const trail = [['/', 'Home'], ['/water-hardness/', 'States'], [null, s.name]];
  const rows = s.cities.map((c) => {
    return [`<a href="${c.path}">${esc(c.name)}</a>`, c.util ? `${hardWord(c)} <small class="muted">(tap)</small>` : '<span class="muted">tap not known</span>', headlineText(c).gpg, headlineText(c).mgL, classChip(c), c.util ? 'utility, tap water' : `${c.wqp.sites} nearby sites, not tap`];
  });
  const body = `${crumbs(trail)}
<h1>${esc(s.name)} water hardness by city</h1>
${stateStats(s) ? `<p class="lead">Across ${H.fmtInt(s.sites)} river, lake and well monitoring sites in ${esc(s.name)} (${dateRange(s.from, s.to)}), the median is <b>${both(s.mgL)}</b>, which the USGS scale calls ${H.classify(s.mgL).label.toLowerCase()}. The middle half of sites run ${both(s.p25)} to ${both(s.p75)}.${s.ground ? ` Wells and springs: ${both(s.ground.mgL)}.` : ''}${s.surface ? ` Rivers and lakes: ${both(s.surface.mgL)}.` : ''}</p>
${scaleBar(s.mgL)}` : `<p class="lead">Fewer than ${MIN_STATE_SITES} monitoring sites in ${esc(s.name)} have hardness samples, too few for a statewide figure. The cities below use sites within ${radiusMi} miles, which can lie across the state line, or the utility's own report.</p>`}
${tapCities.length ? `<h2>Tap water: cities with a utility figure</h2>
${tapCities.map((c) => `<h3>${esc(hardQuestion(c))}</h3>\n<p>${hardAnswer(c)} <a href="${c.path}">More on ${esc(c.name)} water</a></p>`).join('\n')}` : ''}
${s.cities.length ? `<h2>${tapCities.length ? 'All covered cities' : 'Cities'}</h2>${table(['City', 'Hard water?', 'Grains per gallon', 'mg/L (ppm)', 'Class', 'Source'], rows, 'We answer "hard water?" only from the utility\'s own tap figure. The other rows are medians of rivers, lakes and wells near the city, not tap readings. Open a city for dates, sites and links.')}` : `<p class="info">No ${esc(s.name)} city among the ${R.TOP_CITIES} largest in the US has enough nearby samples for a page yet.</p>`}
${skipped.length ? `<h2>Cities left out</h2><p>These cities are among the ${R.TOP_CITIES} largest in the US, but fewer than ${R.MIN_SITES} monitoring sites or ${R.MIN_DAYS} sample days lie within ${radiusMi} miles, so we show no number rather than a shaky one: ${skipped.map((x) => esc(x.name)).join(', ')}.</p>` : ''}
<h2>Size a softener</h2>
<p>Know your number? The <a href="/water-softener-size-calculator/">softener size calculator</a> turns it into grains per day, a tank size and salt per year. New to the units? See <a href="/guides/grains-per-gallon-to-ppm/">grains per gallon to ppm</a>.</p>
${shop('test', 'Not sure of your number?')}`;
  return {
    path: s.path, title, description, published: UPDATED.states,
    html: page({ path: s.path, title, description, body, nav: '/water-hardness/', jsonld: { '@context': 'https://schema.org', '@graph': [...(tapCities.length ? [faqLd(tapCities.map((c) => [hardQuestion(c), hardAnswer(c)]))] : []), crumbLd(SITE.url, trail)] } }),
  };
}

// ---- hub with the tile map

const TILES = [
  ['AK', 0, 0], ['ME', 0, 10], ['WI', 1, 5], ['VT', 1, 9], ['NH', 1, 10],
  ['WA', 2, 0], ['ID', 2, 1], ['MT', 2, 2], ['ND', 2, 3], ['MN', 2, 4], ['IL', 2, 5], ['MI', 2, 6], ['NY', 2, 8], ['MA', 2, 9],
  ['OR', 3, 0], ['NV', 3, 1], ['WY', 3, 2], ['SD', 3, 3], ['IA', 3, 4], ['IN', 3, 5], ['OH', 3, 6], ['PA', 3, 7], ['NJ', 3, 8], ['CT', 3, 9], ['RI', 3, 10],
  ['CA', 4, 0], ['UT', 4, 1], ['CO', 4, 2], ['NE', 4, 3], ['MO', 4, 4], ['KY', 4, 5], ['WV', 4, 6], ['VA', 4, 7], ['MD', 4, 8], ['DE', 4, 9],
  ['AZ', 5, 1], ['NM', 5, 2], ['KS', 5, 3], ['AR', 5, 4], ['TN', 5, 5], ['NC', 5, 6], ['SC', 5, 7], ['DC', 5, 8],
  ['OK', 6, 3], ['LA', 6, 4], ['MS', 6, 5], ['AL', 6, 6], ['GA', 6, 7],
  ['HI', 7, 0], ['TX', 7, 3], ['FL', 7, 8],
];

export function tileMap() {
  const by = new Map(STATE_DATA.map((s) => [s.st, s]));
  const at = new Map(TILES.map(([st, r, c]) => [`${r},${c}`, st]));
  let cells = '';
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 11; c++) {
      const st = at.get(`${r},${c}`);
      if (!st) { cells += '<i></i>'; continue; }
      const s = by.get(st);
      cells += s && s.sites >= MIN_STATE_SITES
        ? `<a class="k-${H.classify(s.mgL).key}" href="${s.path}" title="${esc(s.name)}: median ${H.fmtInt(s.mgL)} mg/L">${st}</a>`
        : `<i class="k-none" style="visibility:visible" title="${esc(STATES[st].name)}: not enough data">${st}</i>`;
    }
  }
  return `<div class="tiles" role="img" aria-label="Map of US states colored by median water hardness of monitoring sites">${cells}</div>
<div class="legend">${H.CLASSES.map((c) => `<span class="chip k-${c.key}">${c.label}</span>`).join('')}</div>
<p class="cap">Each state is colored by the median of its river, lake and well monitoring sites (Water Quality Portal, ${META.rules.FROM.slice(0, 4)} on). Cities inside a state can differ a lot.</p>`;
}

export function hubPage() {
  const p = '/water-hardness/';
  const title = 'Water Hardness Map: Every US State and City We Cover';
  const description = `A water hardness map of the US by state, with ${CITIES.length} city pages: grains per gallon, mg/L, the USGS class and the source and dates for every number.`;
  const rows = statePages().map((s) => [`<a href="${s.path}">${esc(s.name)}</a>`, stateStats(s) ? H.fmt1(H.toGpg(s.mgL)) : '—', stateStats(s) ? H.fmtInt(s.mgL) : '—', stateStats(s) ? chip(s.mgL) : 'too few sites', H.fmtInt(s.sites), String(s.cities.length)]);
  const body = `${crumbs([['/', 'Home'], [null, 'States']])}
<h1>Water hardness map of the US</h1>
<p class="lead">Pick a state for its cities, or type any ZIP code for the water around it. Every number links back to the samples or the utility report it came from.</p>
<div class="tool" data-tool="zip"><noscript>The ZIP lookup needs JavaScript. Pick your state below instead.</noscript></div>
${tileMap()}
${table(['State', 'Median gpg', 'Median mg/L', 'Class', 'Sites', 'City pages'], rows, `Medians of monitoring-site medians, samples from ${META.rules.FROM.slice(0, 4)} on. Not tap water.`)}
<p class="small">How the numbers are made, and what they are not: <a href="/how-we-calculate/">sources and method</a>.</p>`;
  return { path: p, title, description, published: UPDATED.states, html: page({ path: p, title, description, body, nav: p, tool: true }) };
}

export { cityTitle, nearestCities };
