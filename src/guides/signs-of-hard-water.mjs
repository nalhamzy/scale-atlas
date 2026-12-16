import { H } from '../parts.mjs';

export default {
  slug: 'signs-of-hard-water',
  published: '2026-12-16',
  title: 'Signs of Hard Water: 8 Things to Look For at Home',
  description: 'The signs of hard water around the house: kettle scale, spotty glasses, soap scum, crusty faucets and more, and how to confirm it with a real number.',
  h1: 'Signs of hard water',
  card: 'Scale, spots, soap scum: what hard water looks like',
  lede: 'Hard water leaves the same clues in most homes. None of them gives you a number, but two or three together are a good reason to look up your area or test.',
  shop: ['test', 'Want a number?'],
  body: () => `<h2>What to look for</h2>
<ol class="list">
<li><b>White crust in the kettle.</b> Heating drives calcium carbonate out of the water as scale. It is the classic sign.</li>
<li><b>Spots and film on glasses</b> after the dishwasher, especially when they dry in the air.</li>
<li><b>Soap scum</b> on tubs, tiles and shower glass. Soap reacts with calcium and magnesium to form a sticky residue.</li>
<li><b>Soap and shampoo that do not lather</b> well, so you use more.</li>
<li><b>Crusty faucet aerators and shower heads</b> with white or green-white deposits that slow the flow.</li>
<li><b>Laundry that feels stiff</b> or looks dull; detergent works less well in hard water.</li>
<li><b>A water heater that rumbles or pops.</b> Scale settles at the bottom of tank heaters and water trapped under it boils in bursts.</li>
<li><b>White marks on dark pans and cars</b> washed with tap water.</li></ol>
<h2>Confirm it with a number</h2>
<p>Look up your <a href="/">ZIP code</a> for the hardness near you and where it comes from, then read your utility's annual water quality report, or <a href="/guides/how-to-test-water-hardness-at-home/">test at home</a>. On the USGS scale, anything over 120 mg/L (${H.fmt1(H.toGpg(120))} gpg) is hard and over 180 mg/L (${H.fmt1(H.toGpg(180))} gpg) is very hard.</p>
<h2>Cheap fixes before a softener</h2>
<ul class="list"><li>Descale the kettle and coffee maker with a citric acid or vinegar solution.</li>
<li>Use rinse aid in the dishwasher.</li>
<li>Soak aerators and shower heads in vinegar.</li>
<li>Squeegee shower glass after use.</li></ul>
<p>If you are doing these every week, a softener may be worth it. The <a href="/water-softener-size-calculator/">calculator</a> gives a verdict for your number.</p>`,
  faq: [
    ['Is hard water bad for you?', 'Hardness is not a health problem under US drinking-water rules; there is no health limit for it. It is a nuisance: scale, spots and soap scum.'],
    ['Can hard water damage appliances?', 'Scale builds up in water heaters, kettles, coffee makers and dishwashers. The USGS notes that scale can shorten equipment life and raise water heating costs.'],
    ['Why is my water hard but my neighbor\'s is not?', 'Different sources. A home on a private well and a home on city water can get very different water, even on the same street.'],
  ],
  related: ['/guides/how-to-test-water-hardness-at-home/', '/guides/water-hardness-chart/', '/guides/water-softener-vs-filter-vs-conditioner/'],
};
