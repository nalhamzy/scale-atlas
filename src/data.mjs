// Loads the data files made by tools/build-data.mjs and adds the paths the pages use.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { toMgL } from './hardness.mjs';
import { STATES, slugify, stateSlug } from './states.mjs';

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data');
const load = (f) => JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));

export const META = load('meta.json');
export const ZIPS = load('zips.json');
/** Natural water around each ZIP area, and the nearest city with a utility figure (tools/build-data.mjs). */
export const ZIP_AREAS = load('zip-areas.json');
export const SKIPPED = load('skipped.json');
/** Plain names of the monitoring sites listed on city pages (tools/fetch-site-names.mjs). */
export const SITE_NAMES = load('site-names.json');
export const UTILITY_ALL = load('utility-reports.json');

/** Unit factor to mg/L as published by a utility. */
const FACTOR = { 'mg/l': 1, ppm: 1, gpg: null, ppb: 0.001 };
export function utilityMgL(u) {
  const unit = String(u.unit || '').toLowerCase();
  const conv = (x) => (x == null ? null : unit === 'gpg' ? toMgL(x) : FACTOR[unit] != null ? x * FACTOR[unit] : NaN);
  const out = { avg: conv(u.avg), min: conv(u.min), max: conv(u.max) };
  for (const v of Object.values(out)) if (Number.isNaN(v)) throw new Error(`unknown unit ${u.unit} for ${u.city}`);
  // The figure we lead with: the published average, else the middle of the published range.
  out.lead = out.avg ?? (out.min != null && out.max != null ? (out.min + out.max) / 2 : out.min ?? out.max);
  out.leadIsMid = out.avg == null;
  return out;
}

export const statePath = (st) => `/water-hardness/${stateSlug(st)}/`;
export const cityPath = (c) => `${statePath(c.st)}${slugify(c.name)}/`;

export const CITIES = load('cities.json').map((c) => ({
  ...c, path: cityPath(c), stateName: STATES[c.st].name,
  util: c.utility ? utilityMgL(c.utility) : null,
}));

export const STATE_DATA = load('states.json').map((s) => ({
  ...s, path: statePath(s.st), cities: CITIES.filter((c) => c.st === s.st).sort((a, b) => b.pop - a.pop),
}));

/** The headline figure for a city: the utility's own number when we have one, else the nearby-sample median. */
export const headline = (c) => (c.util ? { mgL: c.util.lead, kind: 'utility' } : { mgL: c.wqp.mgL, kind: 'samples' });

/** A link to a monitoring location's page on the Water Quality Portal. */
export const wqpSiteUrl = (s) => `https://www.waterqualitydata.us/provider/${encodeURIComponent(s.prov)}/${encodeURIComponent(s.org)}/${encodeURIComponent(s.id)}/`;
