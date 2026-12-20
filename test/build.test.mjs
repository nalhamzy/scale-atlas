import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { build } from '../src/build.mjs';
import * as H from '../src/hardness.mjs';
import { SITE } from '../src/config.mjs';
import { hardQuestion, hardWord, siteLabel } from '../src/places.mjs';
import { CITIES, META, UTILITY_ALL, headline, utilityMgL } from '../src/data.mjs';
import { cleanName, km, median, quantile, siteGroup } from '../tools/build-data.mjs';
import { records } from '../tools/csv.mjs';

const out = fs.mkdtempSync(path.join(os.tmpdir(), 'scale-atlas-'));
const result = await build({ out, quiet: true });
const read = (rel) => fs.readFileSync(path.join(out, rel), 'utf8');
const visible = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ');

test('the build passes its own page rules', () => {
  assert.deepEqual(result.problems, []);
  assert.ok(result.ok);
});

test('every page is written, has a canonical link, the GA tag once, and is in the sitemap', () => {
  const sitemap = read('sitemap.xml');
  for (const pg of result.pages) {
    const html = read(path.join(pg.path, 'index.html'));
    assert.ok(html.includes(`<link rel="canonical" href="${SITE.url}${pg.path}">`), pg.path);
    assert.ok(sitemap.includes(`<loc>${SITE.url}${pg.path}</loc>`), pg.path);
    assert.equal(html.match(/googletagmanager\.com\/gtag\/js\?id=G-LGG5NC67BR/g)?.length, 1, pg.path);
    assert.ok(html.includes('og:image') && html.includes('rel="icon"'), pg.path);
  }
  assert.ok(fs.existsSync(path.join(out, '404.html')));
  assert.ok(!sitemap.includes('404'));
  assert.ok(read('robots.txt').includes(`Sitemap: ${SITE.url}/sitemap.xml`));
});

test('no third-party script besides Google Analytics', () => {
  for (const pg of result.pages) {
    for (const m of pg.html.matchAll(/<script[^>]*src="([^"]+)"/g)) {
      assert.ok(m[1].startsWith('/assets/') || m[1].startsWith('https://www.googletagmanager.com/'), `${pg.path}: ${m[1]}`);
    }
  }
});

test('a page per covered city, a few hundred of them, each with a source and dates', () => {
  assert.ok(CITIES.length >= 200, `only ${CITIES.length} cities`);
  for (const c of CITIES) {
    const html = read(path.join(c.path, 'index.html'));
    if (c.wqp.thin) assert.ok(c.util, `${c.slug}: thin samples and no utility figure`);
    else assert.ok(c.wqp.sites >= META.rules.MIN_SITES && c.wqp.days >= META.rules.MIN_DAYS, c.slug);
    if (!c.wqp.thin) assert.ok(html.includes('waterqualitydata.us/provider/'), `${c.slug}: no portal site links`);
    assert.ok(html.includes('not tap') || html.includes('not a tap') || c.util, `${c.slug}: no tap caveat`);
    if (c.util) assert.ok(html.includes(c.utility.url.replace(/&/g, '&amp;')), `${c.slug}: no utility link`);
    assert.match(visible(html), /\d{4}/, c.slug);
  }
});

test('a city page shows the same numbers the data file holds', () => {
  const c = CITIES.find((x) => !x.util) || CITIES[0];
  const html = visible(read(path.join(c.path, 'index.html')));
  assert.ok(html.includes(`${H.fmtInt(c.wqp.mgL)} mg/L`), c.slug);
  assert.ok(html.includes(`${H.fmt1(H.toGpg(headline(c).mgL))} gpg`), c.slug);
  assert.ok(html.includes(H.classify(headline(c).mgL).label), c.slug);
});

test('a city without a utility figure gets no flat yes or no about a softener, only "if your tap is like"', () => {
  for (const c of CITIES.filter((x) => !x.util)) {
    const html = read(path.join(c.path, 'index.html'));
    assert.ok(html.includes('That depends on your tap') && html.includes('If your tap is like'), c.slug);
    assert.ok(!html.includes('water means at home'), c.slug);
    const k = c.wqp.classes;
    assert.equal(k.soft + k.moderate + k.hard + k.very, c.wqp.sites, `${c.slug}: class counts`);
  }
  const nyc = read('water-hardness/new-york/new-york/index.html');
  assert.ok(!nyc.includes('Comparing softeners?') && !nyc.includes('Smallest common size'), 'no softener sizing for soft city water');
});

test('monitoring-site names: readable, and wells show their ID only', () => {
  const s = CITIES.flatMap((c) => c.wqp.nearest || []);
  for (const x of s.filter((y) => /well/i.test(y.type))) assert.equal(siteLabel(x), x.id);
  assert.ok(s.filter((x) => siteLabel(x) !== x.id).length > 1000);
});

test('utility figures convert from their published unit', () => {
  for (const u of UTILITY_ALL.filter((x) => x.found)) {
    const m = utilityMgL(u);
    assert.ok(m.lead > 0 && m.lead < 1000, `${u.city}: ${m.lead}`);
    assert.ok(u.url.startsWith('https://') && u.public_period && u.public_note, u.city);
  }
  const denver = UTILITY_ALL.find((u) => u.city === 'Denver' && u.found);
  if (denver) assert.ok(Math.abs(utilityMgL(denver).avg - 105.009) < 0.01);
  const sa = UTILITY_ALL.find((u) => u.city === 'San Antonio' && u.found);
  if (sa) assert.ok(Math.abs(utilityMgL(sa).min - H.toMgL(15)) < 0.01);
});

test('ZIP files point at real city pages', () => {
  const files = fs.readdirSync(path.join(out, 'zip'));
  assert.ok(files.length > 50);
  const paths = new Set(result.pages.map((p) => p.path));
  for (const f of files.slice(0, 40)) {
    const d = JSON.parse(read(`zip/${f}`));
    for (const [p, , mgL, kind, answer] of d.c) { assert.ok(paths.has(p), p); assert.ok(mgL > 0); assert.ok(kind === 's' ? answer === undefined : kind === 'u' && answer.startsWith('<b>')); }
    for (const [zip, [i, d1, t, d2, area]] of Object.entries(d.z)) {
      assert.ok(zip.startsWith(f.slice(0, 3)));
      assert.ok(i === -1 || d.c[i]); assert.ok(d1 <= META.rules.ZIP_KM && d2 <= META.rules.ZIP_KM);
      assert.ok(t === -1 || d.c[t][3] === 'u', `${zip}: a tap figure must come from a utility`);
      if (area) {
        const [, med, lo, hi, sites, from, to, g, gn, s, sn] = area;
        assert.ok(lo <= med && med <= hi && sites >= META.rules.MIN_SITES && from <= to, zip);
        assert.equal(gn + sn, sites, zip);
        assert.ok((!g || gn >= META.rules.MIN_GROUP_SITES) && (!s || sn >= META.rules.MIN_GROUP_SITES), zip);
      }
    }
  }
});

test('the ZIP lookup covers most of the country, and Portland, OR comes out right', () => {
  assert.ok(META.census.zipsArea > 30000, `${META.census.zipsArea}`);
  const d = JSON.parse(read('zip/972.json')), [, , t, , area] = d.z['97201'];
  assert.equal(d.c[t][1], 'Portland, OR');
  assert.match(d.c[t][4], /^<b>No\.<\/b> Tap water in Portland is soft/);
  assert.equal(area[0], 0);
});

test('every city page asks "does it have hard water?" first; only a utility figure gets a yes or no', () => {
  for (const c of CITIES) {
    const html = read(path.join(c.path, 'index.html'));
    const first = html.match(/<h2[^>]*>(.*?)<\/h2>\s*<p>(.*?)<\/p>/s);
    assert.equal(first[1], hardQuestion(c), c.slug);
    assert.equal(html.match(new RegExp(`<h[23][^>]*>${first[1].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}<`, 'g')).length, 1, `${c.slug}: question shown twice`);
    if (c.util) assert.ok(['Yes', 'No', 'Not very', 'It varies'].some((w) => first[2].startsWith(`<b>${w}.</b>`)), c.slug);
    else { assert.ok(first[2].startsWith('<b>We cannot say for the tap.</b>'), c.slug); assert.equal(hardWord(c), null); }
  }
  const by = (slug) => CITIES.find((c) => c.slug === slug);
  assert.equal(hardWord(by('portland-or')), 'No');
  assert.equal(hardWord(by('mesa-az')), 'Yes');
  assert.equal(hardWord(by('tampa-fl')), 'Yes');
  assert.equal(hardWord(by('austin-tx')), 'Not very');
  assert.equal(hardWord(by('long-beach-ca')), 'It varies');
});

test('state pages answer for cities with a utility figure and say "tap not known" for the rest', () => {
  const or = read('water-hardness/oregon/index.html');
  assert.ok(or.includes('<h3>Does Portland, OR have hard water?</h3>') && or.includes('<b>No.</b> Tap water in Portland is soft'));
  assert.ok(or.includes('tap not known') && !or.includes('Does Eugene'));
});

test('shopping links: untagged Amazon searches with the disclosure, no sponsored links by default', () => {
  let count = 0;
  for (const pg of result.pages) {
    assert.ok(!pg.html.includes('rel="sponsored'), pg.path);
    const links = [...pg.html.matchAll(/<a href="(https:\/\/www\.amazon\.com\/[^"]*)"([^>]*)>/g)];
    count += links.length;
    for (const [, href, attrs] of links) {
      assert.match(href, /^https:\/\/www\.amazon\.com\/s\?k=[^&]+$/, pg.path);
      assert.ok(attrs.includes('rel="nofollow noopener"'), pg.path);
    }
    if (links.length) assert.ok(pg.html.includes('We may earn a commission'), `${pg.path}: link without disclosure`);
  }
  assert.ok(count > 0);
});

test('no health or medical claims, no "best" rankings', () => {
  const bad = /\b(eczema|dermatitis|kidney stones?|cures?|treats? (skin|hair)|heart disease|cancer|best water softener|top \d+ (softeners|filters)|#1)\b/i;
  for (const pg of result.pages) { const m = bad.exec(visible(pg.html)); assert.ok(!m, `${pg.path}: "${m && m[0]}"`); }
});

test('every guide is linked from the guides hub, the home page and another page; JSON-LD parses', () => {
  const hub = read('guides/index.html'), home = read('index.html');
  assert.ok(result.guides.length >= 6);
  for (const g of result.guides) {
    const href = `href="/guides/${g.slug}/"`;
    assert.ok(hub.includes(href) && home.includes(href), g.slug);
    assert.ok(result.pages.some((pg) => !['/', '/guides/', `/guides/${g.slug}/`].includes(pg.path) && pg.html.includes(href)), `no other page links ${g.slug}`);
  }
  for (const pg of result.pages) {
    const m = pg.html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    if (m) assert.equal(JSON.parse(m[1])['@context'], 'https://schema.org', pg.path);
  }
  const city = read(path.join(CITIES[0].path, 'index.html'));
  assert.ok(city.includes('"@type":"Dataset"') && city.includes('"@type":"FAQPage"'));
});

test('the browser script only calls functions hardness.mjs exports, and ships the same file', () => {
  const app = fs.readFileSync(new URL('../assets/app.js', import.meta.url), 'utf8');
  for (const m of app.matchAll(/\bH\.([A-Za-z_]\w*)/g)) assert.ok(m[1] in H, `hardness.mjs has no export "${m[1]}"`);
  assert.equal(read('assets/hardness.js'), fs.readFileSync(new URL('../src/hardness.mjs', import.meta.url), 'utf8'));
});

test('data helpers: median, quartile, distance, site types, names, CSV', () => {
  assert.equal(median([3, 1, 2]), 2);
  assert.equal(median([4, 1, 2, 3]), 2.5);
  assert.equal(quantile([0, 10, 20, 30, 40], 0.25), 10);
  assert.ok(Math.abs(km({ lat: 33.4484, lon: -112.074 }, { lat: 32.2226, lon: -110.9747 }) - 172) < 3); // Phoenix-Tucson ~172 km
  assert.equal(siteGroup('Well'), 'ground');
  assert.equal(siteGroup('River/Stream'), 'surface');
  assert.equal(siteGroup('Stream: Tidal stream'), null);
  assert.equal(siteGroup('Estuary'), null);
  assert.equal(siteGroup('Facility: Water-supply treatment plant'), null);
  assert.equal(cleanName('Phoenix city'), 'Phoenix');
  assert.equal(cleanName('Nashville-Davidson metropolitan government (balance)'), 'Nashville');
  assert.equal(cleanName('Indianapolis city (balance)'), 'Indianapolis');
  assert.equal(cleanName('Louisville/Jefferson County metro government (balance)'), 'Louisville');
  assert.deepEqual(records('a,b\n1,"x, ""y"""\n'), [{ a: '1', b: 'x, "y"' }]);
});

test.after(() => fs.rmSync(out, { recursive: true, force: true }));
