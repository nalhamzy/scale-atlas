import { table } from '../layout.mjs';
import { H } from '../parts.mjs';

export default {
  slug: 'how-to-test-water-hardness-at-home',
  published: '2026-12-16',
  title: 'How to Test Water Hardness at Home: 4 Ways Compared',
  description: 'Test water hardness at home with strips, a drop kit or a soap test, or use your utility report or a lab: how each works and how exact it is.',
  h1: 'How to test water hardness at home',
  card: 'Strips, drop kits, the soap test, the utility report and lab tests',
  lede: 'You have four ways to get a number: read your utility report, dip a test strip, count drops with a titration kit, or send a sample to a lab. A soap test in a bottle tells you soft or hard, but not how hard.',
  shop: ['test', 'Need a kit?'],
  body: () => `<h2>The options</h2>
${table(['Method', 'What you get', 'Good for'], [
    ['Utility water quality report', 'An average or range for the system, once a year', 'City water; free'],
    ['Test strip', 'A color band, usually in steps (0, 50, 120, 250, 425 ppm or similar)', 'A quick check; good enough to pick a softener class'],
    ['Drop (titration) kit', 'Drops counted until the color changes; each drop is often 1 gpg or 10–20 ppm', 'Wells and softener checks; the closest to a lab at home'],
    ['Lab test', 'An exact number, plus iron and other items if you order them', 'Private wells, iron problems, before buying a large system'],
    ['Soap shake test', 'Soft or hard, no number', 'When nothing else is at hand'],
  ], '', 'txt')}
<h2>Test strips, step by step</h2>
<ol class="list"><li>Run the cold tap for a few seconds and fill a clean glass. If you have a softener, take the sample from a tap before it (often an outdoor tap) to see the raw water, and from the kitchen to check the softener.</li>
<li>Dip the strip for the time on the label, usually 1 to 2 seconds, and shake it once.</li>
<li>Compare the color to the chart in good light within the time on the label.</li>
<li>Write down the number and the unit. If the chart is in ppm, divide by 17.1 for grains per gallon, or use the <a href="/guides/grains-per-gallon-to-ppm/">converter</a>.</li></ol>
<p>Strips read in steps, so a result between two colors means "somewhere between". For sizing a softener, take the higher step.</p>
<h2>Drop kits</h2>
<p>A titration kit adds a reagent one drop at a time to a measured sample until the color changes, usually from red or pink to blue. You count the drops; the kit says what each drop is worth. Shake after every drop and count carefully: being off by one drop is the main error.</p>
<h2>The soap shake test</h2>
<p>Fill a clear bottle a third full, add 10 drops of plain liquid soap (no detergent), close it and shake for 10 seconds. Lots of lasting foam and clear water means soft water. Little foam and cloudy, milky water means hard. It cannot give a number, so use it only to decide whether a real test is worth it.</p>
<h2>Reading the result</h2>
<p>Put the number on the USGS scale: up to 60 mg/L (3.5 gpg) is soft, 61 to 120 moderately hard, 121 to 180 hard, and over 180 (10.5 gpg) very hard. Then run it through the <a href="/water-softener-size-calculator/">softener size calculator</a>, which also tells you if a softener is worth it at all.</p>
<p>On a private well, also test for iron. Iron uses up softener capacity, and above about ${H.IRON_LIMIT} mg/L it needs its own treatment.</p>`,
  faq: [
    ['How accurate are water hardness test strips?', 'They read in steps, so they tell you the band you are in rather than an exact number. That is enough to choose between softener sizes. For an exact figure, use a drop kit or a lab.'],
    ['Does boiling water tell me if it is hard?', 'White scale in a kettle is a strong hint of hard water, but it gives no number.'],
    ['Should I test before and after a softener?', 'Yes. Raw water tells you what size you need. Softened water should test close to zero; if it does not, the softener needs salt, a regeneration or service.'],
  ],
  related: ['/guides/how-to-read-a-water-quality-report/', '/guides/grains-per-gallon-to-ppm/', '/guides/signs-of-hard-water/', '/water-softener-size-calculator/'],
};
