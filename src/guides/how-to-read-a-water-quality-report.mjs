import { table } from '../layout.mjs';
import { H } from '../parts.mjs';

export default {
  slug: 'how-to-read-a-water-quality-report',
  published: '2026-12-16',
  title: 'How to Read a Water Quality Report and Find Hardness',
  description: 'Where to find your water quality report (Consumer Confidence Report), where hardness hides in it, and how to read its units: ppm, mg/L, grains or ppb.',
  h1: 'How to read a water quality report (and find the hardness)',
  card: 'Find your report, find the hardness line, read the units',
  lede: 'Every community water system in the US must send customers a yearly water quality report, also called a Consumer Confidence Report (CCR). Hardness is rarely in the main table, because it has no health limit. Here is where to look.',
  shop: ['test', 'Report has no hardness?'],
  body: () => `<h2>1. Find your report</h2>
<ul class="list"><li>Search your utility's website for "water quality report" or "CCR". It is usually published by July 1 for the year before.</li>
<li>The EPA keeps a <a href="https://www.epa.gov/ccr/ccr-information-consumers" rel="nofollow noopener" target="_blank">page for finding your local report</a>.</li>
<li>Your water bill names your utility. Renters can ask the landlord or building manager.</li>
<li>On a private well there is no report; you have to <a href="/guides/how-to-test-water-hardness-at-home/">test</a>.</li></ul>
<h2>2. Find the hardness line</h2>
<p>The main table covers regulated contaminants with health limits. Hardness is usually in a second table called something like "unregulated", "secondary", "other parameters", "aesthetic" or "mineral analysis". Look for "Hardness", "Total hardness", "Hardness as CaCO3", or for calcium and magnesium listed on their own. Some utilities put hardness only on a FAQ page.</p>
<h2>3. Read the columns</h2>
${table(['Column', 'Meaning'], [
    ['Average', 'The mean of the samples that year. The best single number for sizing a softener.'],
    ['Range / Low–High', 'Lowest and highest result. A wide range often means the utility uses more than one source.'],
    ['Sample year', 'The year the samples were taken, usually the year before the report.'],
    ['Units', 'ppm, mg/L, grains per gallon, or sometimes ppb (see below).'],
  ], '', 'txt')}
<h2>4. Convert the units</h2>
<ul class="list"><li><b>ppm or mg/L</b>: the same thing. Divide by ${H.MGL_PER_GPG.toFixed(1)} for grains per gallon.</li>
<li><b>Grains per gallon</b>: ready for a softener calculator.</li>
<li><b>ppb</b>: divide by 1,000 for ppm. 105,000 ppb is 105 ppm.</li>
<li><b>Calcium and magnesium only</b>: hardness = calcium × ${H.CA_FACTOR.toFixed(3)} + magnesium × ${H.MG_FACTOR.toFixed(3)}. The <a href="/guides/grains-per-gallon-to-ppm/">converter</a> does it for you.</li></ul>
<h2>5. If there are several plants</h2>
<p>Large utilities often list each treatment plant or source separately, and the numbers can differ a lot (Los Angeles and San Diego both publish per-source figures that span more than one hardness class). Your supply depends on where you live in the system; many utilities have a service-area map. If you cannot tell, size a softener for the higher figure or test your tap.</p>`,
  faq: [
    ['Why is hardness not in my water quality report?', 'It is not required: hardness has no federal health limit, so many utilities leave it out of the CCR. Check the utility\'s FAQ or call its water quality line, or test the tap.'],
    ['Is the report the same as my tap?', 'It reflects the system. Old pipes, a home softener or a private well change what reaches your glass.'],
    ['What is a Consumer Confidence Report?', 'The yearly water quality report every US community water system must give its customers under EPA rules.'],
  ],
  related: ['/guides/grains-per-gallon-to-ppm/', '/guides/how-to-test-water-hardness-at-home/', '/water-hardness/'],
};
