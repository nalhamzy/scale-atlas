// Builds the static site into dist/. No network, no dependencies.
//   node src/build.mjs
//   OUT=some/dir node src/build.mjs    # another output folder
// It refuses to finish (exit 1) if a page breaks a rule: title over 60 or description over 155 / under
// 70 characters, duplicate titles or paths, not exactly one h1, undefined/NaN on a page, a rival's or
// brand's name in the text, an internal link that goes nowhere, or inline CSS over 15 KB.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CHECKED, INDEXNOW_KEY, SITE } from './config.mjs';
import { CSS } from './layout.mjs';
import { CITIES, ZIPS, ZIP_AREAS, headline } from './data.mjs';
import { guidePage, guideProblems, guidesHub, loadGuides } from './guides.mjs';
import { cityPage, hardAnswer, headlineText, hubPage, statePage, statePages } from './places.mjs';
import * as P from './pages.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Rival sites and brand names stay off the site. Checked against the visible text of every page and the browser script.
export const BANNED = /hard ?water ?map|tap ?water ?data|water ?hardness ?lab|culligan|kinetico|rainsoft|ecowater|\bmorton\b|diamond crystal|whirlpool|us water systems|waterdrop|clearly filtered|aquasana|\bpelican\b|springwell|\bfleck\b|\bclack\b|\bhach\b|lamotte|aquachek|amazon basics/i;

export async function build({ out = path.join(ROOT, 'dist'), quiet = false } = {}) {
  const log = quiet ? () => {} : console.log;
  const problems = [];
  const today = new Date().toISOString().slice(0, 10);
  const all = await loadGuides();
  for (const g of all) for (const e of guideProblems(g)) problems.push(`guide ${g.file}: ${e}`);
  const guides = all.filter((g) => g.published && g.published <= today && !guideProblems(g).length);

  const titles = new Map([['/', ['ZIP code lookup', 'Hardness near you']], ['/water-softener-size-calculator/', ['Softener size calculator', 'Grains, tank size, salt']], ['/water-hardness/', ['Hardness map by state', 'Every state and city we cover']]]);
  for (const g of guides) titles.set(`/guides/${g.slug}/`, [g.h1, g.card || '']);
  const titleOf = (href) => { const t = titles.get(href); if (!t) problems.push(`related link ${href} has no page`); return t || [href, '']; };

  const states = statePages();
  const pages = [
    P.homePage(guides), P.calculatorPage(), hubPage(),
    ...states.map(statePage), ...CITIES.map(cityPage),
    guidesHub(guides), ...guides.map((g) => guidePage(g, titleOf)),
    P.methodPage(), P.aboutPage(), P.privacyPage(),
  ];
  const notFound = P.notFoundPage();

  // ---- page rules
  const seen = new Map(), paths = new Set();
  for (const pg of pages) { if (paths.has(pg.path)) problems.push(`two pages at ${pg.path}`); paths.add(pg.path); }
  for (const pg of [...pages, notFound]) {
    if (pg.title.length > 60) problems.push(`${pg.path}: title ${pg.title.length} chars: ${pg.title}`);
    if (!pg.description || pg.description.length > 155) problems.push(`${pg.path}: description ${pg.description?.length} chars`);
    else if (pg.description.length < 70) problems.push(`${pg.path}: description only ${pg.description.length} chars`);
    if (seen.has(pg.title)) problems.push(`${pg.path}: same title as ${seen.get(pg.title)}`);
    seen.set(pg.title, pg.path);
    const text = pg.html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '');
    if (/\bundefined\b|\bNaN\b|\[object Object\]|Infinity|\bnull\b/.test(text.replace(/<[^>]+>/g, ' '))) problems.push(`${pg.path}: undefined/NaN/null on the page`);
    if ((pg.html.match(/<h1[\s>]/g) || []).length !== 1) problems.push(`${pg.path}: needs exactly one h1`);
    const brand = BANNED.exec(text.replace(/<a href="https:\/\/www\.waterqualitydata\.us[^>]*>[^<]*<\/a>/g, '').replace(/href="[^"]*"/g, '')); // monitoring-site IDs can name a lake
    if (brand) problems.push(`${pg.path}: banned name "${brand[0]}" in the text`);
    for (const m of pg.html.matchAll(/href="(\/[^"#]*)(#[^"]*)?"/g)) {
      const href = m[1];
      if (href.startsWith('/assets/') || href === '/manifest.webmanifest') continue;
      if (!paths.has(href)) problems.push(`${pg.path}: link to ${href} goes nowhere`);
    }
  }
  const cssBytes = Buffer.byteLength(CSS);
  if (cssBytes > 15000) problems.push(`inline CSS is ${cssBytes} bytes`);
  for (const f of ['assets/app.js', 'src/hardness.mjs']) {
    const brand = BANNED.exec(fs.readFileSync(path.join(ROOT, f), 'utf8'));
    if (brand) problems.push(`${f}: banned name "${brand[0]}"`);
  }

  if (problems.length) {
    console.error('BUILD REFUSED:\n- ' + problems.slice(0, 60).join('\n- ') + (problems.length > 60 ? `\n- ...and ${problems.length - 60} more` : ''));
    if (!quiet) process.exitCode = 1;
    return { ok: false, problems, pages };
  }

  // ---- write
  fs.rmSync(out, { recursive: true, force: true });
  const write = (rel, body) => { const f = path.join(out, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, body); };
  for (const pg of [...pages, notFound]) write(pg.path === '/404.html' ? '404.html' : path.join(pg.path, 'index.html'), pg.html);
  for (const f of fs.readdirSync(path.join(ROOT, 'assets'))) write(path.join('assets', f), fs.readFileSync(path.join(ROOT, 'assets', f)));
  write('favicon.ico', fs.readFileSync(path.join(ROOT, 'assets/favicon.ico'))); // Googlebot asks for this path whatever the page says
  write('assets/hardness.js', fs.readFileSync(path.join(ROOT, 'src/hardness.mjs')));

  // ZIP lookup files: /zip/<first 3 digits>.json = {
  //   c: [[path, label, mgL, kind 'u' | 's', answer HTML when kind is 'u']],
  //   z: { zip: [nearest city index | -1, km, nearest city with a utility figure | -1, km, area | 0] } }
  // area is the row from data/zip-areas.json (see tools/build-data.mjs). Every Census ZIP area is listed.
  const bySlug = new Map(CITIES.map((c) => [c.slug, c]));
  const groups = new Map();
  for (const [zip, area] of Object.entries(ZIP_AREAS.areas)) {
    const k = zip.slice(0, 3);
    if (!groups.has(k)) groups.set(k, { idx: new Map(), c: [], z: {} });
    const g = groups.get(k);
    const at = (hit) => {
      if (!hit) return [-1, 0];
      const [slug, d] = hit, c = bySlug.get(slug);
      if (!c) throw new Error(`ZIP data names unknown city ${slug}: run npm run data:build`);
      if (!g.idx.has(slug)) { g.idx.set(slug, g.c.length); g.c.push([c.path, `${c.name}, ${c.st}`, Math.round(headline(c).mgL), ...(c.util ? ['u', hardAnswer(c)] : ['s'])]); }
      return [g.idx.get(slug), d];
    };
    g.z[zip] = [...at(ZIPS[zip]), ...at(ZIP_AREAS.tap[zip]), area];
  }
  for (const [k, g] of groups) write(`zip/${k}.json`, JSON.stringify({ c: g.c, z: g.z }));

  write(`${INDEXNOW_KEY}.txt`, INDEXNOW_KEY);
  write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /zip/\n\nSitemap: ${SITE.url}/sitemap.xml\n`);
  write('manifest.webmanifest', JSON.stringify({ name: SITE.name, short_name: SITE.name, start_url: '/', display: 'standalone', background_color: '#f7f8fa', theme_color: '#1d5fa8', icons: [{ src: '/assets/icon-180.png', sizes: '180x180', type: 'image/png' }, { src: '/assets/icon.svg', sizes: 'any', type: 'image/svg+xml' }] }));
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((pg) => `  <url><loc>${SITE.url}${pg.path}</loc><lastmod>${pg.published || CHECKED}</lastmod></url>`).join('\n')}\n</urlset>\n`);

  log(`built ${pages.length} pages (${CITIES.length} cities, ${states.length} states, ${guides.length} guides), ${groups.size} ZIP files; css ${cssBytes} B`);
  return { ok: true, problems, pages, guides, states, zipFiles: groups.size };
}

export { headlineText };

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await build({ out: process.env.OUT ? path.resolve(process.env.OUT) : undefined });
}
