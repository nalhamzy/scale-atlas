import { table } from '../layout.mjs';
import { H } from '../parts.mjs';

const size = (people, gpg, days = 7) => { const r = H.sizeSoftener({ people, hardnessGpg: gpg, days }); return r.size ? H.fmtK(r.size) : 'over 80K'; };

export default {
  slug: 'what-size-water-softener-do-i-need',
  published: '2026-12-16',
  title: 'What Size Water Softener Do I Need? Chart by Hardness',
  description: 'Water softener size chart by household size and hardness in grains per gallon, with the formula, worked examples, and how iron changes the answer.',
  h1: 'What size water softener do I need?',
  card: 'A size chart by people and hardness, with worked examples',
  lede: 'Multiply people by gallons per person per day by hardness in grains per gallon. That is the grains a softener removes each day. A week of it is the capacity to buy, rounded up to the next common size.',
  tool: 'softener',
  shop: ['softener', 'Comparing softeners?'],
  body: () => `<h2>Size chart (7 days between regenerations)</h2>
${table(['Hardness', '1', '2', '3', '4', '5', '6', '8 people'], [3, 5, 7, 10, 12, 15, 20, 25, 30].map((g) => [`${g} gpg`, ...[1, 2, 3, 4, 5, 6, 8].map((p) => size(p, g))]), '75 gallons per person a day, no iron. Sizes are nominal grains: 24K, 32K, 48K, 64K, 80K.')}
<h2>Three worked examples</h2>
<ol class="list">
<li><b>Couple, city water at 8 gpg.</b> 2 × 75 × 8 = 1,200 grains a day; 8,400 a week. A ${size(2, 8)} unit is the smallest common size, and it lasts about ${Math.round(24000 / 1200)} days between regenerations, so set it to regenerate by water use rather than by the calendar.</li>
<li><b>Family of four, 15 gpg.</b> 4 × 75 × 15 = 4,500 grains a day; 31,500 a week. That is just under 32K, so ${size(4, 15)}.</li>
<li><b>Family of five on a well, 20 gpg and 1 mg/L iron.</b> Compensated hardness 20 + 4 × 1 = 24 gpg. 5 × 75 × 24 = 9,000 grains a day; 63,000 a week: ${H.fmtK(H.sizeSoftener({ people: 5, hardnessGpg: 20, ironPpm: 1 }).size)}.</li></ol>
<h2>Things that change the answer</h2>
<ul class="list"><li><b>Water use.</b> 75 gallons per person is a default. Your water bill gives the real figure: divide gallons per month by 30 and by the people in the house.</li>
<li><b>Iron.</b> A rule of thumb adds 4 gpg for each mg/L of iron. Above about ${H.IRON_LIMIT} mg/L, treat the iron separately.</li>
<li><b>Salt setting.</b> The nominal size is at the highest salt setting. At a lower, more salt-efficient setting a unit removes less, about two-thirds at half salt. If you plan to run it lean, go one size up.</li>
<li><b>Flow rate.</b> Big households with many bathrooms also need a unit that can pass enough water at once. That is a separate rating (gallons per minute) on the spec sheet.</li></ul>`,
  faq: [
    ['What size water softener for a family of 4?', `At 10 gpg, ${size(4, 10)}; at 15 gpg, ${size(4, 15)}; at 20 gpg, ${size(4, 20)} (75 gallons per person, 7 days).`],
    ['Is a 48,000 grain softener too big?', 'Not if your grains per week are near it. If a 48K unit would last more than about two weeks between regenerations, a smaller one, or a metered valve, suits you better.'],
    ['How often should a softener regenerate?', 'About once a week is the usual aim. Metered valves regenerate when the capacity is nearly used, whatever the day.'],
  ],
  related: ['/water-softener-size-calculator/', '/guides/water-softener-cost/', '/guides/how-to-test-water-hardness-at-home/'],
};
