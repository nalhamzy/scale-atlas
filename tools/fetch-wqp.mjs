// Downloads water hardness samples from the Water Quality Portal (waterqualitydata.us, run by USGS,
// EPA and the National Water Quality Monitoring Council) for every state, and keeps the few columns we use.
//   node tools/fetch-wqp.mjs            # all states not already in data/raw/wqp/
//   node tools/fetch-wqp.mjs AZ NV      # just these (re-downloads them)
// Writes data/raw/wqp/<ST>-sites.json and <ST>-samples.json (gitignored), plus data/raw/wqp/fetch-log.json.
// Then run: node tools/build-data.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { records } from './csv.mjs';
import { STATES } from '../src/states.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.join(ROOT, 'data/raw/wqp');
fs.mkdirSync(DIR, { recursive: true });

export const QUERY = {
  characteristicName: ['Hardness, Ca, Mg', 'Total hardness'],
  sampleMedia: 'Water',
  startDateLo: '01-01-2000',
  providers: ['NWIS', 'STORET'],
};

function url(kind, fips, profile) {
  const u = new URL(`https://www.waterqualitydata.us/data/${kind}/search`);
  u.searchParams.set('statecode', `US:${fips}`);
  for (const [k, v] of Object.entries(QUERY)) for (const x of [].concat(v)) u.searchParams.append(k, x);
  u.searchParams.set('mimeType', 'csv');
  u.searchParams.set('zip', 'no');
  if (profile) u.searchParams.set('dataProfile', profile);
  return u.toString();
}

async function get(u) {
  for (let i = 1; i <= 4; i++) {
    try {
      const r = await fetch(u, { headers: { 'user-agent': 'static-site-data-build (water hardness summary)' }, signal: AbortSignal.timeout(900_000) });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return await r.text();
    } catch (e) {
      console.error(`  try ${i} failed: ${e.message}`);
      await new Promise((res) => setTimeout(res, 5000 * i));
    }
  }
  throw new Error(`gave up on ${u}`);
}

async function one(st) {
  const fips = STATES[st].fips;
  const t0 = Date.now();
  const sites = records(await get(url('Station', fips))).map((s) => ({
    id: s.MonitoringLocationIdentifier, type: s.MonitoringLocationTypeName,
    lat: +s.LatitudeMeasure, lon: +s.LongitudeMeasure, org: s.OrganizationIdentifier,
  }));
  const samples = records(await get(url('Result', fips, 'narrowResult'))).map((r) => ({
    id: r.MonitoringLocationIdentifier, d: r.ActivityStartDate, v: r.ResultMeasureValue,
    u: r['ResultMeasure/MeasureUnitCode'], c: r.CharacteristicName, f: r.ResultSampleFractionText,
    nd: r.ResultDetectionConditionText, a: r.ActivityIdentifier, p: r.ProviderName,
  }));
  fs.writeFileSync(path.join(DIR, `${st}-sites.json`), JSON.stringify(sites));
  fs.writeFileSync(path.join(DIR, `${st}-samples.json`), JSON.stringify(samples));
  console.log(`${st}: ${sites.length} sites, ${samples.length} samples, ${Math.round((Date.now() - t0) / 1000)} s`);
  return { st, sites: sites.length, samples: samples.length, fetched: new Date().toISOString() };
}

const wanted = process.argv.slice(2).map((s) => s.toUpperCase());
const todo = Object.keys(STATES).filter((st) => (wanted.length ? wanted.includes(st) : !fs.existsSync(path.join(DIR, `${st}-samples.json`))));
const logFile = path.join(DIR, 'fetch-log.json');
const log = fs.existsSync(logFile) ? JSON.parse(fs.readFileSync(logFile, 'utf8')) : {};
let next = 0;
async function worker() {
  while (next < todo.length) {
    const st = todo[next++];
    try { log[st] = await one(st); fs.writeFileSync(logFile, JSON.stringify(log, null, 1)); } catch (e) { console.error(`${st}: FAILED ${e.message}`); }
  }
}
await Promise.all([worker(), worker()]);
console.log(`done: ${Object.keys(log).length} states in the log`);
