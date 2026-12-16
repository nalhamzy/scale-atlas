import { table } from '../layout.mjs';
import { H } from '../parts.mjs';

const salt = (people, gpg) => H.sizeSoftener({ people, hardnessGpg: gpg }).saltLbYear;
const bags = (lb) => Math.ceil(lb / 40);

export default {
  slug: 'water-softener-cost',
  published: '2026-12-16',
  title: 'Water Softener Cost to Run: Salt per Year by Hardness',
  description: 'What a water softener costs to run: pounds and bags of salt per year by hardness and household size, from resin capacity, and what drives the price.',
  h1: 'Water softener cost: what it takes to run one',
  card: 'Salt per year by hardness and household, and what drives the price',
  lede: 'The biggest running cost of a salt softener is the salt, and you can work it out: the hardness you remove each year divided by how many grains a pound of salt regenerates. The tables below do it for common households. Multiply the pounds by your local salt price.',
  tool: 'softener',
  shop: ['softener', 'Comparing softeners?'],
  body: () => `<h2>Salt per year</h2>
${table(['Hardness', '2 people', '3 people', '4 people', '5 people'], [5, 10, 15, 20, 25].map((g) => [`${g} gpg`, ...[2, 3, 4, 5].map((p) => { const s = salt(p, g); return `${H.fmtInt(s.low)}–${H.fmtInt(s.high)} lb`; })]), `75 gallons per person a day. Low end: about ${H.fmtInt(H.GRAINS_PER_LB_HALF)} grains per pound of salt (half salt dose). High end: about ${H.fmtInt(H.GRAINS_PER_LB_FULL)} grains per pound (full dose). Source: Alberta Agriculture, <i>Water Softening</i>.`)}
<h2>In 40 lb bags</h2>
${table(['Hardness', '2 people', '3 people', '4 people', '5 people'], [5, 10, 15, 20, 25].map((g) => [`${g} gpg`, ...[2, 3, 4, 5].map((p) => { const s = salt(p, g); return `${bags(s.low)}–${bags(s.high)} bags`; })]), 'Rounded up to whole bags. Real softeners keep a reserve and regenerate a little early, so plan on the upper end.')}
<h2>Why the salt setting matters</h2>
<p>A cubic foot of resin removes about 30,000 grains when it is fully regenerated with about 6 kg (13.2 lb) of salt. Half that salt still brings it back to about two-thirds of its capacity. So a lower salt setting gets more softening out of each pound, at the cost of a bigger tank or more frequent regenerations. That is why a slightly larger softener can be cheaper to run.</p>
<h2>What else it costs</h2>
<ul class="list"><li><b>The unit.</b> Price depends on capacity, the control valve (timer or metered), and whether it is installed for you. A metered valve regenerates only when the water used calls for it, which saves salt over a fixed timer.</li>
<li><b>Installation.</b> A softener needs a bypass, a drain for the backwash and an outlet for the valve. Plumbing work is usually the largest one-off cost after the unit.</li>
<li><b>Water for regeneration.</b> Each regeneration backwashes and rinses the resin to a drain. The amount is in the unit's manual.</li>
<li><b>Potassium chloride.</b> Works in place of salt and adds potassium rather than sodium, but usually costs more per pound.</li>
<li><b>Service.</b> Resin lasts many years on city water; iron and chlorine shorten its life.</li></ul>
<p>We do not print prices here because they change and differ by region. The salt pounds above are the part you can plan precisely.</p>`,
  faq: [
    ['How much salt does a water softener use a month?', `For a family of four at 10 gpg, about ${H.fmtInt(salt(4, 10).low / 12)} to ${H.fmtInt(salt(4, 10).high / 12)} lb a month by our estimate. Harder water or more people use proportionally more.`],
    ['Is a water softener expensive to run?', 'Mostly it is the salt. Electricity for the control valve is small. Use the tables above with your own salt price.'],
    ['Does softer water save money elsewhere?', 'Less scale in water heaters and fixtures, and less soap needed, are the usual reasons people give. How much that is worth depends on how hard your water is.'],
  ],
  related: ['/water-softener-size-calculator/', '/guides/what-size-water-softener-do-i-need/', '/guides/water-softener-vs-filter-vs-conditioner/'],
};
