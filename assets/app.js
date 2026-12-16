// The browser tools. Each <div class="tool" data-tool="..."> gets its form.
// All maths comes from /assets/hardness.js (the same file the build uses: src/hardness.mjs).
import * as H from '/assets/hardness.js';

const $ = (sel, el = document) => el.querySelector(sel);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const num = (el) => { const v = parseFloat(String(el.value).replace(',', '.')); return Number.isFinite(v) ? v : NaN; };
const both = (mgL) => `${H.fmt1(H.toGpg(mgL))} gpg (${H.fmtInt(mgL)} mg/L)`;
const chip = (mgL) => { const c = H.classify(mgL); return `<span class="chip k-${c.key}">${c.label}</span>`; };
const field = (id, label, input) => `<div class="f"><label for="${id}">${label}</label>${input}</div>`;
let uid = 0;

const TOOLS = {
  softener(el) {
    const p = `s${++uid}`;
    const start = Number(el.dataset.mgl) || '';
    el.innerHTML = `<h2>Softener size calculator</h2>
<div class="fields">
${field(`${p}h`, 'Hardness', `<input id="${p}h" inputmode="decimal" value="${start ? H.fmt1(H.toGpg(start)) : ''}" placeholder="e.g. 12">`)}
${field(`${p}u`, 'Unit', `<select id="${p}u"><option value="gpg">grains per gallon</option><option value="mgl">mg/L (ppm)</option></select>`)}
${field(`${p}p`, 'People at home', `<input id="${p}p" inputmode="numeric" value="4">`)}
${field(`${p}g`, 'Gallons per person a day', `<input id="${p}g" inputmode="decimal" value="${H.DEFAULT_GALLONS}">`)}
${field(`${p}i`, 'Iron, mg/L (ppm)', `<input id="${p}i" inputmode="decimal" value="0">`)}
${field(`${p}d`, 'Days between regenerations', `<select id="${p}d"><option>7</option><option>8</option></select>`)}
</div>
<div class="res" aria-live="polite"></div>`;
    const res = $('.res', el);
    const run = () => {
      const hv = num($(`#${p}h`)), unit = $(`#${p}u`).value;
      const people = num($(`#${p}p`)), gallons = num($(`#${p}g`)), iron = num($(`#${p}i`)) || 0, days = num($(`#${p}d`));
      if (!(hv >= 0) || !(people >= 1) || !(gallons > 0) || !(iron >= 0)) { res.innerHTML = '<p class="note">Enter your hardness, the number of people and gallons per person.</p>'; return; }
      const gpg = unit === 'gpg' ? hv : H.toGpg(hv);
      const r = H.sizeSoftener({ people: Math.round(people), gallons, hardnessGpg: gpg, ironPpm: iron, days });
      const v = H.verdict(H.toMgL(gpg), iron);
      res.innerHTML = `<p class="big">${r.size ? `${H.fmtK(r.size)} grains` : 'Over 80K grains'}</p>
<p class="sub">${r.size ? `The smallest common size that covers ${H.fmtInt(r.needed)} grains for ${days} days. It lasts about ${H.fmt1(r.lastsDays)} days between regenerations.` : `You need ${H.fmtInt(r.needed)} grains for ${days} days, more than common home units hold. Ask a water treatment pro about a larger or twin-tank system.`}</p>
<p class="stat" style="margin-top:10px">${chip(H.toMgL(gpg))} <span>${both(H.toMgL(gpg))}</span></p>
<ul class="list"><li>Grains removed a day: <b>${H.fmtInt(r.grainsPerDay)}</b> (${Math.round(people)} × ${H.fmt1(gallons)} gal × ${H.fmt1(r.compGpg)} gpg${iron ? `, including ${H.fmt1(iron * H.IRON_GRAINS_PER_PPM)} gpg for iron` : ''})</li>
<li>Salt a year: <b>${H.fmtInt(r.saltLbYear.low)}–${H.fmtInt(r.saltLbYear.high)} lb</b>, about ${Math.ceil(r.saltLbYear.low / 40)}–${Math.ceil(r.saltLbYear.high / 40)} bags of 40 lb (half to full salt dose)</li></ul>
<p><b>Do you need one?</b> ${esc(v.text)}</p>
${r.ironTooHigh ? '<p class="warn">Iron this high fouls softener resin. Treat the iron first.</p>' : ''}`;
    };
    el.addEventListener('input', run);
    el.addEventListener('change', (e) => {
      if (e.target.id === `${p}u`) {
        const h = $(`#${p}h`), v = num(h);
        if (v >= 0) h.value = e.target.value === 'gpg' ? H.fmt1(H.toGpg(v)) : String(Math.round(H.toMgL(v)));
      }
      run();
    });
    run();
  },

  zip(el) {
    const p = `z${++uid}`;
    el.innerHTML = `<h2>Look up a ZIP code</h2>
<form class="row" style="margin:0">${field(`${p}z`, 'ZIP code', `<input id="${p}z" inputmode="numeric" autocomplete="postal-code" maxlength="5" pattern="[0-9]{5}" placeholder="e.g. 85004">`)}<button class="btn p" type="submit">Look up</button></form>
<div class="res" aria-live="polite"><p class="note">We match your ZIP to the nearest city we cover. Only its first three digits leave your browser, to fetch a small data file.</p></div>`;
    const res = $('.res', el);
    $('form', el).addEventListener('submit', async (e) => {
      e.preventDefault();
      const z = $(`#${p}z`).value.trim();
      if (!/^\d{5}$/.test(z)) { res.innerHTML = '<p class="note">Enter a 5-digit ZIP code.</p>'; return; }
      res.innerHTML = '<p class="note">Looking up…</p>';
      let data = null;
      try { const r = await fetch(`/zip/${z.slice(0, 3)}.json`); if (r.ok) data = await r.json(); } catch {}
      const hit = data && data.z[z];
      if (!hit) {
        res.innerHTML = `<p>No covered city within 25 miles of ZIP ${esc(z)}. We only show cities with enough public data. Check your utility's annual water quality report, <a href="/guides/how-to-test-water-hardness-at-home/">test at home</a>, or <a href="/water-hardness/">browse by state</a>.</p>`;
        return;
      }
      const [path, label, mgL, kind] = data.c[hit[0]];
      const miles = Math.round(hit[1] * 0.621371);
      res.innerHTML = `<p class="sub">Nearest covered city: ${miles < 1 ? 'under a mile' : `about ${miles} mile${miles === 1 ? '' : 's'}`} from the middle of ZIP ${esc(z)}</p>
<p class="big"><a href="${esc(path)}">${esc(label)}</a></p>
<p class="stat">${chip(mgL)} <b>${both(mgL)}</b></p>
<p class="note">${kind === 'u' ? 'From the city utility\'s published water quality report.' : 'Median of river, lake and well samples near the city, not a tap reading.'} A ZIP code does not tell us your utility: <a href="${esc(path)}">open the city page</a> for sources and dates.</p>`;
    });
  },

  convert(el) {
    const p = `c${++uid}`;
    el.innerHTML = `<h2>Converter</h2>
<div class="fields">
${field(`${p}g`, 'Grains per gallon', `<input id="${p}g" inputmode="decimal" value="10">`)}
${field(`${p}m`, 'ppm (mg/L)', `<input id="${p}m" inputmode="decimal">`)}
</div>
<h3 class="small muted" style="margin:16px 0 6px">From calcium and magnesium (mg/L)</h3>
<div class="fields">
${field(`${p}ca`, 'Calcium', `<input id="${p}ca" inputmode="decimal">`)}
${field(`${p}mg`, 'Magnesium', `<input id="${p}mg" inputmode="decimal">`)}
</div>
<div class="res" aria-live="polite"></div>`;
    const g = $(`#${p}g`), m = $(`#${p}m`), ca = $(`#${p}ca`), mg = $(`#${p}mg`), res = $('.res', el);
    const show = (mgL) => { res.innerHTML = mgL >= 0 ? `<p class="stat">${chip(mgL)} <b>${both(mgL)}</b></p>` : ''; };
    g.addEventListener('input', () => { const v = num(g); m.value = v >= 0 ? String(Math.round(H.toMgL(v))) : ''; show(H.toMgL(v)); });
    m.addEventListener('input', () => { const v = num(m); g.value = v >= 0 ? H.fmt1(H.toGpg(v)) : ''; show(v); });
    const fromCaMg = () => {
      const a = num(ca) || 0, b = num(mg) || 0;
      if (!(a > 0 || b > 0)) return;
      const h = H.hardnessFromCaMg(a, b);
      m.value = String(Math.round(h)); g.value = H.fmt1(H.toGpg(h)); show(h);
    };
    ca.addEventListener('input', fromCaMg); mg.addEventListener('input', fromCaMg);
    m.value = String(Math.round(H.toMgL(10))); show(H.toMgL(10));
  },
};

for (const el of document.querySelectorAll('[data-tool]')) {
  const t = TOOLS[el.dataset.tool];
  if (t) t(el);
}
