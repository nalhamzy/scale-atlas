import { CITIES, headline } from '../data.mjs';
import { esc, table } from '../layout.mjs';
import { H, chip } from '../parts.mjs';
import { headlineText } from '../places.mjs';

const lead = (c) => headline(c).mgL;
const counts = () => H.CLASSES.map((k) => CITIES.filter((c) => H.classify(lead(c)).key === k.key).length);
const ranked = () => [...CITIES].sort((a, b) => lead(b) - lead(a));
const row = (c) => [`<a href="${c.path}">${esc(c.name)}, ${c.st}</a>`, headlineText(c).gpg, headlineText(c).mgL, chip(lead(c)), c.util ? 'utility report' : 'nearby samples'];

export default {
  slug: 'water-hardness-chart',
  published: '2026-12-16',
  title: 'Water Hardness Chart: gpg, ppm and What Each Level Means',
  description: 'Water hardness chart in grains per gallon and ppm (mg/L) on the USGS scale, what each level does at home, and the hardest and softest US cities we cover.',
  h1: 'Water hardness chart: what the numbers mean',
  card: 'The USGS scale in gpg and ppm, and what each level does at home',
  lede: 'Water hardness is the calcium and magnesium dissolved in water, written as the amount of calcium carbonate it equals. US reports use either milligrams per liter (mg/L, the same as ppm) or grains per gallon (gpg). This chart puts both side by side.',
  body: () => {
    const n = counts();
    const r = ranked();
    return `<h2>The chart</h2>
${table(['Class (USGS)', 'mg/L or ppm', 'Grains per gallon', 'Cities we cover'], H.CLASSES.map((c, i) => {
    const lo = i ? H.CLASSES[i - 1].max + 1 : 0;
    return [chip(c.max === Infinity ? 999 : c.max), c.max === Infinity ? `over ${H.CLASSES[i - 1].max}` : `${lo}–${c.max}`, c.max === Infinity ? `over ${H.fmt1(H.toGpg(H.CLASSES[i - 1].max))}` : `${H.fmt1(H.toGpg(lo))}–${H.fmt1(H.toGpg(c.max))}`, String(n[i])];
  }), `Classes from the USGS Water Science School. One grain per gallon = ${H.MGL_PER_GPG.toFixed(1)} mg/L. City counts use each city's headline figure on this site.`)}
<h2>What each level does at home</h2>
${table(['Class', 'Kettle', 'Dishes', 'Soap'], H.CLASSES.map((c) => [c.label, H.EFFECTS[c.key].kettle, H.EFFECTS[c.key].dishes, H.EFFECTS[c.key].soap]), '', 'txt')}
<p>Hard water is not a safety problem in the drinking-water rules; the EPA has no health limit for hardness. It is a nuisance: scale, spots and soap scum. That is why the question is usually "is a softener worth it", which the <a href="/water-softener-size-calculator/">calculator</a> answers with a verdict.</p>
<h2>Hardest cities we cover</h2>
${table(['City', 'gpg', 'mg/L', 'Class', 'Source'], r.slice(0, 10).map(row))}
<h2>Softest cities we cover</h2>
${table(['City', 'gpg', 'mg/L', 'Class', 'Source'], r.slice(-10).reverse().map(row), 'Utility figures are from the utility\'s own report; the rest are medians of river, lake and well samples near the city, not tap readings.')}`;
  },
  faq: [
    ['Is 7 grains per gallon hard water?', `7 gpg is ${H.fmtInt(H.toMgL(7))} mg/L, which the USGS calls ${H.classify(H.toMgL(7)).label.toLowerCase()}.`],
    ['Is 200 ppm hard water?', `Yes. 200 ppm is ${H.fmt1(H.toGpg(200))} grains per gallon, in the USGS "very hard" class (over 180).`],
    ['Are ppm and mg/L the same?', 'For water, yes. One liter of water weighs about a kilogram, so one milligram per liter is one part per million.'],
  ],
  related: ['/guides/grains-per-gallon-to-ppm/', '/guides/signs-of-hard-water/', '/water-hardness/', '/water-softener-size-calculator/'],
};
