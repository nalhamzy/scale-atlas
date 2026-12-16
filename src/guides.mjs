// Guides: one file per guide in src/guides/. Add a file and it is built, linked and in the sitemap.
// A guide module exports default { slug, published, title, description, h1, card, lede, tool?, shop?, body(), faq, related }.
//   tool     optional browser tool to embed under the intro ('softener' or 'convert')
//   shop     optional [slot, lead] for one shopping line (slot: softener | test | filter)
//   related  paths of pages to link at the end
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { SITE } from './config.mjs';
import { page, shop } from './layout.mjs';
import { cards, crumbLd, crumbs, faqHtml, faqLd } from './parts.mjs';

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'guides');

export async function loadGuides() {
  const out = [];
  for (const f of fs.readdirSync(DIR).filter((x) => x.endsWith('.mjs')).sort()) {
    const g = (await import(pathToFileURL(path.join(DIR, f)).href)).default;
    out.push({ ...g, file: f });
  }
  return out.sort((a, b) => (a.published < b.published ? 1 : a.published > b.published ? -1 : a.slug.localeCompare(b.slug)));
}

export function guideProblems(g) {
  const e = [];
  for (const k of ['slug', 'published', 'title', 'description', 'h1', 'lede', 'body', 'faq', 'related']) if (g[k] == null) e.push(`missing ${k}`);
  if (g.slug && g.file !== `${g.slug}.mjs`) e.push(`file name must be ${g.slug}.mjs`);
  if (g.published && !/^\d{4}-\d{2}-\d{2}$/.test(g.published)) e.push('published must be YYYY-MM-DD');
  return e;
}

export function guidePage(g, titleOf) {
  const p = `/guides/${g.slug}/`;
  const trail = [['/', 'Home'], ['/guides/', 'Guides'], [null, g.h1]];
  const body = `${crumbs(trail)}
<h1>${g.h1}</h1>
<p class="lead">${g.lede}</p>
${g.tool ? `<div class="tool" data-tool="${g.tool}"><noscript>This tool needs JavaScript.</noscript></div>` : ''}
${g.body()}
${g.shop ? shop(...g.shop) : ''}
${faqHtml(g.faq)}
<h2>Next</h2>
${cards(g.related.map((href) => [href, ...titleOf(href)]))}`;
  return {
    path: p, title: g.title, description: g.description, published: g.published,
    html: page({
      path: p, title: g.title, description: g.description, body, nav: '/guides/', tool: !!g.tool,
      jsonld: { '@context': 'https://schema.org', '@graph': [
        { '@type': 'Article', headline: g.h1, datePublished: g.published, dateModified: g.updated || g.published, author: { '@type': 'Organization', name: SITE.name }, publisher: { '@type': 'Organization', name: SITE.name }, mainEntityOfPage: SITE.url + p },
        ...(g.faq.length ? [faqLd(g.faq)] : []), crumbLd(SITE.url, [['/', 'Home'], ['/guides/', 'Guides'], [p, g.h1]]),
      ] },
    }),
  };
}

export function guidesHub(guides) {
  const p = '/guides/';
  const title = 'Hard Water Guides: Testing, Units, Softeners, Costs';
  const description = 'Plain guides to hard water: what the numbers mean, grains vs ppm, how to test at home, softener sizing and running cost, and softener vs filter.';
  const body = `<h1>Hard water guides</h1>
<p class="lead">Each guide answers one question, with the numbers worked out.</p>
${cards(guides.map((g) => [`/guides/${g.slug}/`, g.h1, g.card || g.description]))}`;
  return { path: p, title, description, html: page({ path: p, title, description, body, nav: p }) };
}
