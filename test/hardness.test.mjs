import test from 'node:test';
import assert from 'node:assert/strict';
import * as H from '../src/hardness.mjs';

const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg ?? ''} ${a} vs ${b}`);

test('1 grain per US gallon is 17.118 mg/L (NIST grain and gallon)', () => {
  near(H.MGL_PER_GPG, 17.118, 0.001);
  near(H.toGpg(171.18), 10, 0.001);
  near(H.toMgL(H.toGpg(250)), 250, 1e-9);
});

test('USGS classes: 60 soft, 61 moderate, 120/121, 180/181 boundaries', () => {
  assert.equal(H.classify(0).key, 'soft');
  assert.equal(H.classify(60).key, 'soft');
  assert.equal(H.classify(61).key, 'moderate');
  assert.equal(H.classify(120).key, 'moderate');
  assert.equal(H.classify(121).key, 'hard');
  assert.equal(H.classify(180).key, 'hard');
  assert.equal(H.classify(181).key, 'very');
  assert.equal(H.classify(60.4).key, 'soft');
  assert.equal(H.classify(60.6).key, 'moderate');
  assert.throws(() => H.classify(-1));
  assert.throws(() => H.classify(NaN));
});

test('every class has all four effects', () => {
  for (const c of H.CLASSES) for (const k of ['kettle', 'dishes', 'soap', 'skin']) assert.ok(H.EFFECTS[c.key][k], `${c.key}.${k}`);
});

test('sizing: 4 people x 75 gal x 10 gpg = 3,000 grains/day, 21,000 for 7 days -> 24K', () => {
  const r = H.sizeSoftener({ people: 4, gallons: 75, hardnessGpg: 10, days: 7 });
  assert.equal(r.gallonsPerDay, 300);
  assert.equal(r.grainsPerDay, 3000);
  assert.equal(r.needed, 21000);
  assert.equal(r.size, 24000);
  near(r.lastsDays, 8, 1e-9);
});

test('sizing: iron adds 4 grains per ppm (rule of thumb)', () => {
  const r = H.sizeSoftener({ people: 4, gallons: 75, hardnessGpg: 15, ironPpm: 1, days: 7 });
  assert.equal(r.compGpg, 19);
  assert.equal(r.grainsPerDay, 5700);
  assert.equal(r.needed, 39900);
  assert.equal(r.size, 48000);
  assert.equal(r.ironTooHigh, false);
  assert.equal(H.sizeSoftener({ people: 2, hardnessGpg: 5, ironPpm: 3.5 }).ironTooHigh, true);
});

test('sizing: 8 days, exact fit and over the largest size', () => {
  assert.equal(H.sizeSoftener({ people: 4, gallons: 80, hardnessGpg: 10, days: 8 }).size, 32000); // 25,600
  assert.equal(H.sizeSoftener({ people: 2, gallons: 80, hardnessGpg: 20, days: 7.5 }).size, 24000); // 24,000 exactly
  const big = H.sizeSoftener({ people: 8, gallons: 100, hardnessGpg: 30, days: 7 });
  assert.equal(big.size, null);
  assert.equal(big.lastsDays, null);
});

test('sizing defaults to 75 gallons and 7 days, and refuses nonsense', () => {
  assert.equal(H.sizeSoftener({ people: 1, hardnessGpg: 10 }).needed, 75 * 10 * 7);
  assert.throws(() => H.sizeSoftener({ people: 0, hardnessGpg: 10 }));
  assert.throws(() => H.sizeSoftener({ people: 2, hardnessGpg: -1 }));
  assert.throws(() => H.sizeSoftener({ people: 2, hardnessGpg: 'x' }));
  assert.throws(() => H.sizeSoftener({ people: 2, hardnessGpg: 10, days: 0 }));
});

test('salt: Alberta 30,000 grains per ft3 at about 6 kg; half dose gives two-thirds', () => {
  near(H.SALT_LB_PER_FT3_FULL, 13.23, 0.01);
  near(H.GRAINS_PER_LB_FULL, 2268, 1);
  near(H.GRAINS_PER_LB_HALF, 3024, 1);
  // 3,000 grains/day for a year = 1,095,000 grains
  const r = H.sizeSoftener({ people: 4, gallons: 75, hardnessGpg: 10 });
  near(r.saltLbYear.high, 1095000 / 2268, 1);
  near(r.saltLbYear.low, 1095000 / 3024, 1);
  assert.ok(r.saltLbYear.low < r.saltLbYear.high);
});

test('verdict follows the USGS class, and high iron overrides it', () => {
  assert.equal(H.verdict(40).key, 'no');
  assert.equal(H.verdict(100).key, 'optional');
  assert.equal(H.verdict(150).key, 'worth');
  assert.equal(H.verdict(300).key, 'strong');
  assert.equal(H.verdict(300, 5).key, 'iron');
});

test('sodium added per gpg removed is about 7.9 mg/L (2 Na per Ca, as CaCO3)', () => {
  near(H.SODIUM_MGL_PER_GPG, 7.86, 0.02);
});

test('format helpers', () => {
  assert.equal(H.fmtInt(12345.6), '12,346');
  assert.equal(H.fmt1(9.96), '10.0');
  assert.equal(H.fmtK(32000), '32K');
});

test('calcium and magnesium to hardness: 2.497 and 4.118 (molar masses)', () => {
  near(H.CA_FACTOR, 2.497, 0.001);
  near(H.MG_FACTOR, 4.118, 0.001);
  near(H.hardnessFromCaMg(40, 10), 40 * 2.497 + 10 * 4.118, 0.1);
});
