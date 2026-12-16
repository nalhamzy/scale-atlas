import { table } from '../layout.mjs';
import { H } from '../parts.mjs';

export default {
  slug: 'grains-per-gallon-to-ppm',
  published: '2026-12-16',
  title: 'Grains per Gallon to PPM Converter (Water Hardness)',
  description: 'Convert water hardness between grains per gallon (gpg) and ppm or mg/L, or from calcium and magnesium on a lab report. 1 gpg = 17.1 ppm.',
  h1: 'Grains per gallon to ppm converter',
  card: '1 gpg = 17.1 ppm, both ways, plus calcium and magnesium',
  lede: `One grain per US gallon is ${H.MGL_PER_GPG.toFixed(3)} mg/L (ppm). Multiply grains per gallon by 17.1 to get ppm; divide ppm by 17.1 to get grains per gallon.`,
  tool: 'convert',
  body: () => `<h2>Conversion table</h2>
${table(['Grains per gallon', 'ppm (mg/L)', 'Class'], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 15, 17, 20, 25, 30].map((g) => [String(g), H.fmtInt(H.toMgL(g)), H.classify(H.toMgL(g)).label]), 'Hardness as calcium carbonate. Classes from the USGS.')}
<h2>Where 17.1 comes from</h2>
<p>A grain is an old unit of mass: 64.79891 milligrams. A US gallon is 3.785411784 liters. So one grain in one gallon is 64.79891 ÷ 3.785411784 = ${H.MGL_PER_GPG.toFixed(3)} mg per liter. Both definitions are in NIST Handbook 44.</p>
<p>Some older UK and Canadian sources use the imperial gallon (4.546 L), where one grain per gallon is about 14.3 mg/L. US softener ratings and US utility reports use the US gallon.</p>
<h2>When a report lists calcium and magnesium instead</h2>
<p>Some reports and lab sheets give calcium and magnesium in mg/L rather than hardness. Convert each to its calcium carbonate equal and add them: hardness = calcium × ${H.CA_FACTOR.toFixed(3)} + magnesium × ${H.MG_FACTOR.toFixed(3)}. The factors are ratios of molar masses. Example: 40 mg/L calcium and 10 mg/L magnesium is ${H.fmtInt(H.hardnessFromCaMg(40, 10))} mg/L, or ${H.fmt1(H.toGpg(H.hardnessFromCaMg(40, 10)))} gpg.</p>
<h2>Other units you may see</h2>
<ul class="list"><li><b>ppb</b> (parts per billion): divide by 1,000 for ppm. Denver Water, for one, publishes hardness in ppb.</li>
<li><b>German degrees (°dH)</b>: 1 °dH = 17.85 mg/L as calcium carbonate (it is defined as 10 mg/L of calcium oxide). Common on European kettles and coffee machines.</li>
<li><b>French degrees (°f)</b>: 1 °f = 10 mg/L as calcium carbonate.</li></ul>`,
  faq: [
    ['How many ppm is 10 grains of hardness?', `${H.fmtInt(H.toMgL(10))} ppm (mg/L).`],
    ['How many grains is 300 ppm?', `${H.fmt1(H.toGpg(300))} grains per gallon.`],
    ['Which unit do softeners use?', 'Grains. A "32,000 grain" softener removes up to 32,000 grains of hardness between regenerations, so you need your hardness in grains per gallon to size one.'],
  ],
  related: ['/guides/water-hardness-chart/', '/guides/how-to-read-a-water-quality-report/', '/water-softener-size-calculator/'],
};
