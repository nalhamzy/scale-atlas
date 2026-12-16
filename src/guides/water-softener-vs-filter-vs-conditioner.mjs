import { table } from '../layout.mjs';
import { H } from '../parts.mjs';

export default {
  slug: 'water-softener-vs-filter-vs-conditioner',
  published: '2026-12-16',
  title: 'Water Softener vs Filter vs Conditioner: Which Does What',
  description: 'A softener removes hardness, a carbon filter does not, and a salt-free conditioner leaves the hardness reading the same. What each does and when to use it.',
  h1: 'Water softener vs filter vs salt-free conditioner',
  card: 'Which one removes hardness, and which one does not',
  lede: 'They solve different problems. A salt softener takes calcium and magnesium out. A carbon filter takes out taste, odor and chlorine but leaves the hardness. A salt-free conditioner changes how the minerals behave but does not remove them, so a hardness test reads the same after it.',
  shop: ['filter', 'Looking at filters?'],
  body: () => `<h2>Side by side</h2>
${table(['', 'Salt softener (ion exchange)', 'Carbon filter', 'Salt-free conditioner', 'Reverse osmosis'], [
    ['Lowers the hardness reading', 'Yes, to near zero', 'No', 'No', 'Yes, at the tap it serves'],
    ['Chlorine taste and odor', 'No', 'Yes', 'No', 'Yes (with its carbon stage)'],
    ['Needs salt', 'Yes', 'No', 'No', 'No'],
    ['Drain needed', 'Yes', 'Cartridge: no. Backwashing tank: yes', 'Usually no', 'Yes'],
    ['Typical place', 'Whole house', 'Whole house or one tap', 'Whole house', 'Kitchen sink'],
  ], '', 'txt')}
<h2>Salt softeners</h2>
<p>Water runs through resin beads that hold sodium (or potassium). The beads swap it for calcium and magnesium. When the beads are full, the softener rinses them with brine and starts again. This is the only common whole-house option that actually lowers hardness. Size it with the <a href="/water-softener-size-calculator/">calculator</a>.</p>
<p>The swap adds sodium: about ${H.fmt1(H.SODIUM_MGL_PER_GPG)} mg/L for every grain per gallon removed, from the chemistry. At 15 gpg that is about ${H.fmtInt(15 * H.SODIUM_MGL_PER_GPG)} mg/L. Potassium chloride can replace salt. Many homes leave one cold tap unsoftened for drinking and cooking.</p>
<h2>Carbon filters</h2>
<p>Activated carbon traps chlorine and many taste and odor compounds. It does not remove dissolved calcium or magnesium in any useful amount. If your problem is scale and spots, a carbon filter will not fix it. Filters and softeners are often installed together, filter first.</p>
<h2>Salt-free conditioners</h2>
<p>These units (sold as template-assisted crystallization, TAC, or similar names) aim to turn the hardness into tiny crystals that are less likely to stick as scale. The calcium and magnesium stay in the water, so a hardness test gives the same number before and after, and soap still behaves as it does in hard water. Whether they reduce scale enough depends on the unit and the water; ask for independent test data for the model you are considering.</p>
<h2>Reverse osmosis</h2>
<p>A membrane removes most dissolved minerals, hardness included, but slowly. It is usually a single kitchen tap for drinking water. On very hard water, a softener ahead of it is often recommended to protect the membrane.</p>`,
  faq: [
    ['Does a water filter remove hardness?', 'A carbon filter does not. Reverse osmosis does, at the tap it serves. To lower hardness for the whole house you need an ion-exchange softener.'],
    ['Do salt-free water softeners work?', 'They do not soften in the sense of removing hardness: the test reading stays the same. Some are designed to reduce scale build-up instead. Ask for independent test results for the specific model.'],
    ['Can I have both a softener and a filter?', 'Yes, and it is common: a sediment or carbon filter first, then the softener.'],
  ],
  related: ['/guides/water-softener-cost/', '/water-softener-size-calculator/', '/guides/signs-of-hard-water/'],
};
