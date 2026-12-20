// Shared pieces for the page builders.
import * as H from './hardness.mjs';
import { esc } from './layout.mjs';

export { H };

export const crumbs = (trail) => `<p class="small muted" style="margin:0">${trail.map(([href, label]) => (href ? `<a href="${href}">${esc(label)}</a>` : esc(label))).join(' › ')}</p>`;

export const cards = (links) => `<ul class="grid">${links.map(([href, title, sub]) => `<li><a href="${href}"><b>${esc(title)}</b><span>${esc(sub)}</span></a></li>`).join('')}</ul>`;

export const faqHtml = (items) => (items.length ? `<h2>Questions people ask</h2>${items.map(([q, a]) => `<h3>${esc(q)}</h3><p>${a}</p>`).join('')}` : '');

const plain = (html) => html.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"');

export const faqLd = (items) => ({
  '@type': 'FAQPage',
  mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: plain(a) } })),
});

export const crumbLd = (site, trail) => ({
  '@type': 'BreadcrumbList',
  itemListElement: trail.filter(([href]) => href).map(([href, label], i) => ({ '@type': 'ListItem', position: i + 1, name: label, item: site + href })),
});

/** "15.0 gpg (257 mg/L)" */
export const both = (mgL) => `${H.fmt1(H.toGpg(mgL))} gpg (${H.fmtInt(mgL)} mg/L)`;

/** A class chip for a hardness in mg/L. */
export const chip = (mgL) => { const c = H.classify(mgL); return `<span class="chip k-${c.key}">${c.label}</span>`; };

/** The four-step USGS scale with the class of mgL highlighted, or every class from mgL to hi for a range. */
export function scaleBar(mgL, hi = mgL) {
  const at = (v) => H.CLASSES.indexOf(H.classify(v));
  const a = at(mgL), b = at(hi);
  const ranges = ['0–60', '61–120', '121–180', 'over 180'];
  return `<div class="scale" role="img" aria-label="USGS scale: ${a === b ? H.CLASSES[a].label : `${H.CLASSES[a].label} to ${H.CLASSES[b].label.toLowerCase()}`}">${H.CLASSES.map((c, i) => `<span class="k-${c.key}${i >= a && i <= b ? ' on' : ''}">${c.label}<br>${ranges[i]} mg/L</span>`).join('')}</div>`;
}

export const dateRange = (from, to) => (from.slice(0, 4) === to.slice(0, 4) ? from.slice(0, 4) : `${from.slice(0, 4)}–${to.slice(0, 4)}`);

/** Calculator mount point. Optional starting hardness in mg/L. */
export const calcTool = (mgL) => `<div class="tool" data-tool="softener"${mgL ? ` data-mgl="${Math.round(mgL)}"` : ''}><noscript>The calculator needs JavaScript. The sizing table on <a href="/guides/what-size-water-softener-do-i-need/">this guide</a> works without it.</noscript></div>`;
