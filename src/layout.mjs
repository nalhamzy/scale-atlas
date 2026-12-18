import { GA_SNIPPET } from './analytics.mjs';
import { MONEY, SITE, SLOTS } from './config.mjs';

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const CSS = `
:root{--bg:#f7f8fa;--fg:#17212b;--mut:#56636f;--line:#d9dee4;--card:#fff;--acc:#1d5fa8;--acc2:#c2571a;--soft:#e8eff7;--c0:#2e8b57;--c1:#3f8fc0;--c2:#d68a1c;--c3:#c0392b;--c0b:#e3f3ea;--c1b:#e2eff8;--c2b:#fbefdc;--c3b:#f9e3e0}
@media (prefers-color-scheme:dark){:root{--bg:#10161c;--fg:#e9eef3;--mut:#a3b0bc;--line:#2b3742;--card:#18212a;--acc:#7db7f0;--acc2:#f3a35c;--soft:#1d2a36;--c0:#6fd19a;--c1:#7fc0ea;--c2:#f0b860;--c3:#ff8f85;--c0b:#173524;--c1b:#17304a;--c2b:#3a2c12;--c3b:#3f1f1c}}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--fg);font:17px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
a{color:var(--acc)}
a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid var(--acc2);outline-offset:2px}
.skip{position:absolute;left:-999px}.skip:focus{left:8px;top:8px;background:var(--card);padding:8px;z-index:9}
header.top{display:flex;flex-wrap:wrap;gap:4px 18px;align-items:center;justify-content:space-between;max-width:860px;margin:0 auto;padding:12px 16px}
.brand{font-weight:800;font-size:20px;color:var(--fg);text-decoration:none;display:flex;gap:8px;align-items:center}
.brand svg{width:28px;height:28px}
nav{display:flex;overflow-x:auto;white-space:nowrap;scrollbar-width:none;max-width:100%}nav a{margin-right:16px;font-size:15px;color:var(--mut);text-decoration:none;padding:6px 0}nav a[aria-current]{color:var(--fg);font-weight:600}
main{max-width:860px;margin:0 auto;padding:0 16px 28px}
h1{font-size:29px;line-height:1.2;margin:10px 0 8px}h2{font-size:22px;line-height:1.25;margin:32px 0 8px}h3{font-size:17px;margin:20px 0 6px}
.lead{color:var(--mut);margin:4px 0 16px;font-size:18px}
.card,.tool{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px;margin:16px 0}
.tool{min-height:200px}.tool h2{margin:0 0 10px;font-size:19px}
.fields{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px 12px;align-items:end}
.f label{display:block;font-size:14px;color:var(--mut);margin-bottom:3px}
.f input,.f select{width:100%;font:inherit;font-size:17px;padding:9px 10px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--fg);min-height:44px}
.row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:12px 0 0}
.btn{appearance:none;border:1px solid var(--line);background:var(--card);color:var(--fg);border-radius:10px;padding:9px 14px;font:inherit;font-size:15px;cursor:pointer;text-decoration:none;display:inline-block;min-height:44px}
.btn.p{background:var(--acc);border-color:var(--acc);color:#fff;font-weight:600}@media (prefers-color-scheme:dark){.btn.p{color:#10161c}}
.res{margin-top:14px;border-top:1px solid var(--line);padding-top:12px}
.big{font-size:30px;font-weight:800;line-height:1.15;margin:0}
.sub{color:var(--mut);margin:4px 0 0;font-size:15px}
.stat{display:flex;flex-wrap:wrap;gap:6px 18px;align-items:baseline}
.chip{display:inline-block;font-size:13px;font-weight:700;border-radius:99px;padding:2px 10px;white-space:nowrap}
.k-soft{background:var(--c0b);color:var(--c0)}.k-moderate{background:var(--c1b);color:var(--c1)}.k-hard{background:var(--c2b);color:var(--c2)}.k-very{background:var(--c3b);color:var(--c3)}
.scale{display:grid;grid-template-columns:repeat(4,1fr);gap:3px;margin:14px 0 4px;font-size:12px;text-align:center}
.scale span{padding:5px 2px;border-radius:6px;color:var(--mut)}.scale span.on{font-weight:800;color:var(--fg);outline:2px solid var(--fg)}
.note{font-size:15px;color:var(--mut);margin:8px 0 0}
.warn{background:var(--c2b);border-radius:10px;padding:10px 12px;font-size:15px;margin:12px 0}
.info{background:var(--soft);border-radius:10px;padding:10px 12px;font-size:15px;margin:12px 0}
.tw{overflow-x:auto;margin:10px 0}
table{border-collapse:collapse;width:100%;font-size:15px}td,th{border-bottom:1px solid var(--line);padding:7px 8px;text-align:right;white-space:nowrap}table.sites th[scope=row]{white-space:normal;min-width:11em}
th:first-child,td:first-child{text-align:left}thead th{font-size:13px;color:var(--mut);font-weight:600;vertical-align:bottom;white-space:normal}
table.txt td,table.txt th{text-align:left;white-space:normal;vertical-align:top}
.cap{font-size:13px;color:var(--mut);margin:-4px 0 12px}
.list{padding-left:20px}.list li{margin:5px 0}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px;padding:0;list-style:none}
.grid a{display:block;height:100%;border:1px solid var(--line);border-radius:12px;padding:12px 14px;background:var(--card);text-decoration:none;color:var(--fg)}
.grid a b{color:var(--acc);display:block}.grid a span{font-size:14px;color:var(--mut)}
.cols{columns:3 180px;padding-left:18px;font-size:15px}.cols li{margin:3px 0;break-inside:avoid}
.muted{color:var(--mut)}.small{font-size:14px}
.tiles{display:grid;grid-template-columns:repeat(11,1fr);gap:3px;max-width:560px;margin:12px 0}
.tiles a,.tiles i{aspect-ratio:1;display:flex;align-items:center;justify-content:center;border-radius:5px;font-size:11px;font-weight:700;text-decoration:none;color:var(--fg);font-style:normal}
.tiles i{visibility:hidden}.tiles .k-none{background:var(--soft);color:var(--mut)}
.legend{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 12px}
.shop{font-size:15px;border:1px dashed var(--line);border-radius:10px;padding:10px 12px;margin:14px 0}
.src{font-size:14px;color:var(--mut)}
footer{max-width:860px;margin:0 auto;padding:20px 16px 40px;border-top:1px solid var(--line);color:var(--mut);font-size:14px}
footer a{color:var(--mut)}
@media (max-width:420px){.tiles{gap:2px}.tiles a{font-size:9px;border-radius:3px}h1{font-size:26px}}
@media print{header.top,footer,.row,.noprint,nav,.shop{display:none!important}body{background:#fff;color:#000}}
`;

const BRAND_SVG = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 2C11 9 6 14 6 20a10 10 0 0 0 20 0c0-6-5-11-10-18z" fill="#1d5fa8"/><path d="M9 21h14M10 25h12M12 17h8" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>';

const NAV = [['/', 'ZIP lookup'], ['/water-hardness/', 'By state'], ['/water-softener-size-calculator/', 'Softener size'], ['/guides/', 'Guides'], ['/how-we-calculate/', 'Sources']];

/** Plain Amazon search link for a generic product type. No affiliate tag. */
export const amazonSearch = (query) => `https://www.amazon.com/s?k=${encodeURIComponent(query).replace(/%20/g, '+')}`;

/**
 * Shopping line for one product slot (softener, test, filter). A partner link when the owner has
 * set one in PARTNER_LINKS, otherwise a plain untagged Amazon search. The disclosure always shows.
 */
export function shop(key, lead) {
  const slot = SLOTS[key];
  if (!slot) throw new Error(`no shop slot ${key}`);
  const p = MONEY.partners[key];
  const link = p && /^https:\/\//.test(p.url || '')
    ? `<a href="${esc(p.url)}" rel="sponsored nofollow noopener" target="_blank" data-slot="${key}">${esc(p.name)}</a>`
    : `<a href="${esc(amazonSearch(slot.query))}" rel="nofollow noopener" target="_blank" data-slot="${key}">${esc(slot.label)} (Amazon search)</a>`;
  return `<p class="shop noprint">${esc(lead)} ${link}. <span class="muted small">We may earn a commission from some links on this site. It never changes a number we show.</span></p>`;
}

export function table(head, rows, caption, cls = '') {
  return `<div class="tw"><table${cls ? ` class="${cls}"` : ''}><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>${caption ? `<p class="cap">${caption}</p>` : ''}`;
}

/**
 * Full HTML page. o: path, title, description, body, nav, tool (load the browser script), noindex, jsonld.
 */
export function page(o) {
  const url = SITE.url + o.path;
  const navHtml = NAV.map(([href, label]) => `<a href="${href}"${o.nav === href ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  return `<!doctype html>
<html lang="en-US">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${GA_SNIPPET}<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.description)}">
<link rel="canonical" href="${esc(url)}">
${o.noindex ? '<meta name="robots" content="noindex">' : '<meta name="robots" content="max-image-preview:large">'}
${SITE.gscToken && o.path === '/' ? `<meta name="google-site-verification" content="${esc(SITE.gscToken)}">\n` : ''}<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(SITE.name)}">
<meta property="og:title" content="${esc(o.title)}">
<meta property="og:description" content="${esc(o.description)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${SITE.url}/assets/og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#1d5fa8">
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/icon-180.png">
<link rel="manifest" href="/manifest.webmanifest">
<style>${CSS}</style>
${o.tool ? '<link rel="modulepreload" href="/assets/hardness.js">\n<script type="module" src="/assets/app.js"></script>\n' : ''}${o.jsonld ? `<script type="application/ld+json">${JSON.stringify(o.jsonld).replace(/</g, '\\u003c')}</script>\n` : ''}</head>
<body>
<a class="skip" href="#main">Skip to the content</a>
<header class="top"><a class="brand" href="/">${BRAND_SVG}${esc(SITE.name)}</a><nav aria-label="Main">${navHtml}</nav></header>
<main id="main">
${o.body}
</main>
<footer>
<p>${esc(SITE.name)} shows water hardness from public water-quality samples and from utilities' own published reports, with the source and dates on every page. Samples of rivers, lakes and wells are not the same as your tap: check your utility's annual water quality report or test your water. <a href="/how-we-calculate/">Sources and method</a>.</p>
<p><a href="/about/">About</a> · <a href="/privacy/">Privacy</a> · <a href="/water-hardness/">All states</a> · <a href="/guides/">Guides</a> · © ${esc(SITE.owner)}</p>
</footer>
</body>
</html>
`;
}
