// Turns the downloaded raw files into the small data files the site is built from.
//   node tools/fetch-wqp.mjs     (first: downloads data/raw/wqp/*)
//   node tools/build-data.mjs    (writes data/cities.json, states.json, zips.json, zip-areas.json and meta.json in data/)
//
// Raw inputs (data/raw/, gitignored; see README for the download links):
//   sub-est2024.csv                Census Vintage 2024 population estimates for incorporated places
//   2024_Gaz_place_national.txt    Census 2024 Gazetteer, places (internal point lat/lon)
//   2024_Gaz_zcta_national.txt     Census 2024 Gazetteer, ZIP Code Tabulation Areas (internal point)
//   wqp/<ST>-sites.json, wqp/<ST>-samples.json   from tools/fetch-wqp.mjs
// Hand-entered input (committed): data/utility-reports.json (figures read from each utility's own report).
//
// The rules (also printed on /how-we-calculate/):
//   - Samples from 2000 on, water medium, characteristic "Hardness, Ca, Mg" or "Total hardness",
//     unit mg/L (hardness is reported as calcium carbonate), detected values only, 2 <= value <= 3000.
//   - Only wells, springs, streams, rivers, lakes, reservoirs and canals. No estuaries, tidal water,
//     ocean, wetlands, outfalls or facilities.
//   - One value per site per day (the median if a day has several). Each site gets the median of its days.
//   - A city uses every site within RADIUS_KM of its Census internal point. Its figure is the median of
//     the site medians, so one busy monitoring station cannot outvote the rest.
//   - A city gets a page only with at least MIN_SITES sites and MIN_DAYS sample-days.
//   - A ZIP area gets a figure by the same rule around its own internal point: RADIUS_KM first, and
//     ZIP_WIDE_KM only when the smaller circle has too few sites.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { records } from './csv.mjs';
import { classify } from '../src/hardness.mjs';
import { FIPS_TO_ST, STATES, slugify } from '../src/states.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const RAW = path.join(ROOT, 'data/raw');
const OUT = path.join(ROOT, 'data');

export const RULES = { RADIUS_KM: 25, MIN_SITES: 5, MIN_DAYS: 30, TOP_CITIES: 500, ZIP_KM: 40, ZIP_WIDE_KM: 50, MIN_GROUP_SITES: 3, FROM: '2000-01-01', MAX_MGL: 3000, MIN_MGL: 2 };

const GROUND = /well|spring|subsurface|aquifer/i;
const SURFACE = /stream|river|lake|reservoir|impoundment|canal|ditch|channel/i;
const EXCLUDE = /estuar|tidal|ocean|sea\b|wetland|facility|storm|sewer|outfall|waste|seep|land|atmosph|pipe/i;
export const siteGroup = (type) => (!type || EXCLUDE.test(type) ? null : GROUND.test(type) ? 'ground' : SURFACE.test(type) ? 'surface' : null);

export const median = (xs) => {
  const a = [...xs].sort((x, y) => x - y), m = a.length >> 1;
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
};
export const quantile = (xs, q) => {
  const a = [...xs].sort((x, y) => x - y), i = (a.length - 1) * q, lo = Math.floor(i), hi = Math.ceil(i);
  return a[lo] + (a[hi] - a[lo]) * (i - lo);
};
export function km(a, b) {
  const R = 6371.0088, r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r, dLon = (b.lon - a.lon) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// Census names: "Phoenix city" -> "Phoenix"; consolidated governments get their common name.
const NAME_FIX = {
  'Nashville-Davidson': 'Nashville', 'Louisville/Jefferson County': 'Louisville', 'Lexington-Fayette': 'Lexington',
  'Augusta-Richmond County': 'Augusta', 'Athens-Clarke County': 'Athens', 'Macon-Bibb County': 'Macon',
  'Boise City': 'Boise', 'Columbus-Muscogee': 'Columbus', 'Butte-Silver Bow': 'Butte', 'Anaconda-Deer Lodge County': 'Anaconda',
};
export function cleanName(n) {
  let s = n.replace(/\s*\((balance|remainder)\)$/i, '')
    .replace(/\s+(city and borough|consolidated government|metropolitan government|metro government|unified government|urban county|city|town|village|municipality|borough|township|CDP)$/i, '')
    .replace(/\s+(consolidated government|metropolitan government|metro government|unified government)$/i, '')
    .trim();
  return NAME_FIX[s] || s;
}

function main() {
  // ---- cities: Census population + gazetteer point
  const pop = records(fs.readFileSync(path.join(RAW, 'sub-est2024.csv'), 'latin1'))
    .filter((r) => r.SUMLEV === '162' && FIPS_TO_ST[r.STATE]);
  const gaz = new Map(records(fs.readFileSync(path.join(RAW, '2024_Gaz_place_national.txt'), 'utf8'), '\t')
    .map((r) => [r.GEOID, { lat: +r.INTPTLAT, lon: +r.INTPTLONG }]));
  const cities = pop.map((r) => ({ geoid: r.STATE + r.PLACE, census: r.NAME, name: cleanName(r.NAME), st: FIPS_TO_ST[r.STATE], pop: +r.POPESTIMATE2024 }))
    .sort((a, b) => b.pop - a.pop).slice(0, RULES.TOP_CITIES)
    .map((c) => ({ ...c, ...gaz.get(c.geoid) }))
    .filter((c) => Number.isFinite(c.lat));

  // ---- sites: one summary per monitoring location
  const log = JSON.parse(fs.readFileSync(path.join(RAW, 'wqp/fetch-log.json'), 'utf8'));
  const sites = [];
  const counts = { rawSamples: 0, keptSamples: 0, rawSites: 0, keptSites: 0, states: 0, units: {}, dropped: {} };
  const drop = (why) => { counts.dropped[why] = (counts.dropped[why] || 0) + 1; };
  for (const st of Object.keys(STATES)) {
    const f = path.join(RAW, `wqp/${st}-samples.json`);
    if (!fs.existsSync(f)) { console.warn(`missing ${st}: run tools/fetch-wqp.mjs`); continue; }
    counts.states++;
    const meta = new Map(JSON.parse(fs.readFileSync(path.join(RAW, `wqp/${st}-sites.json`), 'utf8')).map((s) => [s.id, s]));
    counts.rawSites += meta.size;
    const days = new Map(); // id -> Map(date -> [values])
    const prov = new Map();
    for (const s of JSON.parse(fs.readFileSync(f, 'utf8'))) {
      counts.rawSamples++;
      const m = meta.get(s.id);
      if (!m || !Number.isFinite(m.lat) || !Number.isFinite(m.lon) || (m.lat === 0 && m.lon === 0)) { drop('no site location'); continue; }
      if (!siteGroup(m.type)) { drop('site type'); continue; }
      if (s.nd) { drop('not detected'); continue; }
      if (!/^(mg\/l|ppm)/i.test(s.u || '')) { drop('unit'); counts.units[s.u || '(none)'] = (counts.units[s.u || '(none)'] || 0) + 1; continue; }
      const v = Number(s.v);
      if (!Number.isFinite(v) || v < RULES.MIN_MGL || v > RULES.MAX_MGL) { drop('value'); continue; } // under 2 mg/L is a placeholder (e.g. .999) or a different unit, not natural water
      if (!s.d || s.d < RULES.FROM) { drop('date'); continue; }
      counts.keptSamples++;
      if (!days.has(s.id)) days.set(s.id, new Map());
      const dm = days.get(s.id);
      if (!dm.has(s.d)) dm.set(s.d, []);
      dm.get(s.d).push(v);
      prov.set(s.id, s.p);
    }
    for (const [id, dm] of days) {
      const m = meta.get(id);
      const dates = [...dm.keys()].sort();
      sites.push({
        id, st, org: m.org, prov: prov.get(id), type: m.type, group: siteGroup(m.type),
        lat: m.lat, lon: m.lon, n: dm.size, mgL: median([...dm.values()].map(median)),
        from: dates[0], to: dates[dates.length - 1],
      });
    }
  }
  counts.keptSites = sites.length;

  // ---- spatial grid (1 degree cells) for the radius search
  const grid = new Map();
  const cell = (lat, lon) => `${Math.floor(lat)},${Math.floor(lon)}`;
  for (const s of sites) { const k = cell(s.lat, s.lon); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(s); }
  const near = (p, radius) => {
    const out = [];
    for (let a = Math.floor(p.lat) - 1; a <= Math.floor(p.lat) + 1; a++) {
      for (let o = Math.floor(p.lon) - 2; o <= Math.floor(p.lon) + 2; o++) {
        for (const s of grid.get(`${a},${o}`) || []) { const d = km(p, s); if (d <= radius) out.push({ ...s, km: d }); }
      }
    }
    return out.sort((x, y) => x.km - y.km);
  };

  const utility = JSON.parse(fs.readFileSync(path.join(OUT, 'utility-reports.json'), 'utf8'));
  const summarize = (list) => {
    const vals = list.map((s) => s.mgL);
    return { sites: list.length, days: list.reduce((t, s) => t + s.n, 0), mgL: Math.round(median(vals)) };
  };

  const kept = [], skipped = [], usedSlugs = new Set();
  for (const c of cities) {
    const list = near(c, RULES.RADIUS_KM);
    const days = list.reduce((t, s) => t + s.n, 0);
    const u0 = utility.find((x) => x.found && x.state === c.st && x.city === c.name) || null;
    const thin = list.length < RULES.MIN_SITES || days < RULES.MIN_DAYS;
    if (thin && u0) { // the utility's own figure is enough for a page; the samples are not shown
      let slug0 = `${slugify(c.name)}-${c.st.toLowerCase()}`;
      usedSlugs.add(slug0);
      kept.push({ slug: slug0, name: c.name, census: c.census, st: c.st, pop: c.pop, geoid: c.geoid, lat: +c.lat.toFixed(4), lon: +c.lon.toFixed(4), wqp: { thin: true, sites: list.length, days }, utility: u0 });
      continue;
    }
    if (thin) {
      skipped.push({ name: c.name, st: c.st, pop: c.pop, sites: list.length, days, why: `${list.length} sites / ${days} sample-days within ${RULES.RADIUS_KM} km` });
      continue;
    }
    let slug = `${slugify(c.name)}-${c.st.toLowerCase()}`;
    if (usedSlugs.has(slug)) slug += `-${c.geoid}`;
    usedSlugs.add(slug);
    const vals = list.map((s) => s.mgL);
    const g = list.filter((s) => s.group === 'ground'), w = list.filter((s) => s.group === 'surface');
    const u = utility.find((x) => x.found && x.state === c.st && x.city === c.name) || null;
    const brief = (s) => ({ id: s.id, org: s.org, prov: s.prov, type: s.type, km: +s.km.toFixed(1), n: s.n, mgL: Math.round(s.mgL), from: s.from, to: s.to });
    const classes = { soft: 0, moderate: 0, hard: 0, very: 0 };
    for (const v of vals) classes[classify(v).key]++;
    // The softest and hardest places sampled on at least 3 days, so one odd sample cannot be an extreme.
    const steady = list.filter((s) => s.n >= 3).sort((x, y) => x.mgL - y.mgL);
    kept.push({
      slug, name: c.name, census: c.census, st: c.st, pop: c.pop, geoid: c.geoid, lat: +c.lat.toFixed(4), lon: +c.lon.toFixed(4),
      wqp: {
        sites: list.length, days, mgL: Math.round(median(vals)),
        p25: Math.round(quantile(vals, 0.25)), p75: Math.round(quantile(vals, 0.75)),
        from: list.map((s) => s.from).sort()[0], to: list.map((s) => s.to).sort().at(-1),
        orgs: new Set(list.map((s) => s.org)).size,
        ground: g.length >= RULES.MIN_GROUP_SITES ? summarize(g) : null,
        surface: w.length >= RULES.MIN_GROUP_SITES ? summarize(w) : null,
        classes, ends: steady.length >= 4 ? [brief(steady[0]), brief(steady.at(-1))] : null,
        nearest: list.slice(0, 8).map(brief),
      },
      utility: u,
    });
  }

  // ---- states: every kept site in the state
  const states = Object.entries(STATES).map(([st, s]) => {
    const list = sites.filter((x) => x.st === st);
    if (!list.length) return { st, name: s.name, sites: 0 };
    const vals = list.map((x) => x.mgL);
    return {
      st, name: s.name, sites: list.length, days: list.reduce((t, x) => t + x.n, 0),
      mgL: Math.round(median(vals)), p25: Math.round(quantile(vals, 0.25)), p75: Math.round(quantile(vals, 0.75)),
      from: list.map((x) => x.from).sort()[0], to: list.map((x) => x.to).sort().at(-1),
      ground: list.filter((x) => x.group === 'ground').length >= RULES.MIN_GROUP_SITES ? summarize(list.filter((x) => x.group === 'ground')) : null,
      surface: list.filter((x) => x.group === 'surface').length >= RULES.MIN_GROUP_SITES ? summarize(list.filter((x) => x.group === 'surface')) : null,
    };
  });

  // ---- ZIPs: nearest covered city within ZIP_KM of the ZCTA internal point
  const zcta = records(fs.readFileSync(path.join(RAW, '2024_Gaz_zcta_national.txt'), 'utf8'), '\t');
  const cgrid = new Map();
  for (const c of kept) { const k = cell(c.lat, c.lon); if (!cgrid.has(k)) cgrid.set(k, []); cgrid.get(k).push(c); }
  const zips = {};
  for (const z of zcta) {
    const p = { lat: +z.INTPTLAT, lon: +z.INTPTLONG };
    let best = null;
    for (let a = Math.floor(p.lat) - 1; a <= Math.floor(p.lat) + 1; a++) {
      for (let o = Math.floor(p.lon) - 2; o <= Math.floor(p.lon) + 2; o++) {
        for (const c of cgrid.get(`${a},${o}`) || []) { const d = km(p, c); if (d <= RULES.ZIP_KM && (!best || d < best.d)) best = { c, d }; }
      }
    }
    if (best) zips[z.GEOID] = [best.c.slug, Math.round(best.d)];
  }

  // ---- ZIPs: the natural water around each ZIP area itself, and the nearest city with a utility figure
  //      areas[zip] = [miles code 0|1 (RADIUS_KM | ZIP_WIDE_KM), median, p25, p75, sites, first year, last year,
  //                    wells median|0, wells sites, rivers and lakes median|0, rivers and lakes sites]  or 0 when too few
  //      tap[zip] = [city slug, km], only within ZIP_KM
  const areas = {}, tap = {};
  const withUtility = kept.filter((c) => c.utility);
  for (const z of zcta) {
    const p = { lat: +z.INTPTLAT, lon: +z.INTPTLONG };
    const wide = near(p, RULES.ZIP_WIDE_KM);
    const enough = (l) => l.length >= RULES.MIN_SITES && l.reduce((t, s) => t + s.n, 0) >= RULES.MIN_DAYS;
    const small = wide.filter((s) => s.km <= RULES.RADIUS_KM);
    const list = enough(small) ? small : enough(wide) ? wide : null;
    if (!list) areas[z.GEOID] = 0;
    else {
      const vals = list.map((s) => s.mgL);
      const side = (g) => { const l = list.filter((s) => s.group === g); return l.length >= RULES.MIN_GROUP_SITES ? [Math.round(median(l.map((s) => s.mgL))), l.length] : [0, l.length]; };
      let from = '9999', to = '0000';
      for (const s of list) { if (s.from < from) from = s.from; if (s.to > to) to = s.to; }
      areas[z.GEOID] = [list === small ? 0 : 1, Math.round(median(vals)), Math.round(quantile(vals, 0.25)), Math.round(quantile(vals, 0.75)), list.length, +from.slice(0, 4), +to.slice(0, 4), ...side('ground'), ...side('surface')];
    }
    let best = null;
    for (const c of withUtility) { if (Math.abs(c.lat - p.lat) > 1) continue; const d = km(p, c); if (d <= RULES.ZIP_KM && (!best || d < best.d)) best = { c, d }; }
    if (best) tap[z.GEOID] = [best.c.slug, Math.round(best.d)];
  }

  const meta = {
    built: new Date().toISOString().slice(0, 10), rules: RULES,
    wqp: { fetched: Object.values(log).map((x) => x.fetched.slice(0, 10)).sort(), counts },
    census: { cities: cities.length, zctas: zcta.length, zipsCovered: Object.keys(zips).length, zipsArea: Object.values(areas).filter(Boolean).length, zipsTap: Object.keys(tap).length },
    cities: kept.length, skipped: skipped.length, utilities: kept.filter((c) => c.utility).length,
  };
  meta.wqp.fetchedFrom = meta.wqp.fetched[0];
  meta.wqp.fetchedTo = meta.wqp.fetched.at(-1);
  delete meta.wqp.fetched;

  fs.writeFileSync(path.join(OUT, 'cities.json'), JSON.stringify(kept, null, 0).replace(/\},\{"slug"/g, '},\n{"slug"'));
  fs.writeFileSync(path.join(OUT, 'skipped.json'), JSON.stringify(skipped, null, 1));
  fs.writeFileSync(path.join(OUT, 'states.json'), JSON.stringify(states, null, 1));
  fs.writeFileSync(path.join(OUT, 'zips.json'), JSON.stringify(zips));
  fs.writeFileSync(path.join(OUT, 'zip-areas.json'), JSON.stringify({ areas, tap }).replace(/\],"/g, '],\n"'));
  fs.writeFileSync(path.join(OUT, 'meta.json'), JSON.stringify(meta, null, 1));
  console.log(`cities ${kept.length} kept, ${skipped.length} skipped; ${counts.keptSites} sites, ${counts.keptSamples} of ${counts.rawSamples} samples kept; ${Object.keys(zips).length} ZIPs mapped; ${meta.utilities} utility figures`);
  console.log('dropped:', counts.dropped, 'other units:', Object.entries(counts.units).sort((a, b) => b[1] - a[1]).slice(0, 8));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
