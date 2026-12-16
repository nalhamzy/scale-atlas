// All the water hardness maths. Pure functions, no imports.
// The build uses this file for every number it prints, and the browser loads the same file as
// /assets/hardness.js, so a page and the calculator can never disagree.
//
// Sources (also listed on /how-we-calculate/):
//  - Grain and gallon: 1 grain = 64.79891 mg and 1 US gallon = 3.785411784 L (NIST Handbook 44,
//    Appendix C), so 1 grain per US gallon = 17.118 mg/L. Hardness is expressed as calcium carbonate.
//  - Categories: USGS Water Science School, "Hardness of Water": 0-60 mg/L soft, 61-120 moderately
//    hard, 121-180 hard, more than 180 very hard (as calcium carbonate).
//  - Resin and salt: Alberta Agriculture and Forestry, "Water Softening" (Agdex 716(D32), revised
//    2011, reviewed 2017): one cubic foot of typical high-capacity resin removes about 30,000 grains;
//    about 6 kg of salt fully regenerates each cubic foot; a half dose regenerates it to about
//    two-thirds of its capacity.
//  - Water use: US EPA WaterSense, "Statistics and Facts": an average of 82 gallons a day per person
//    at home. We default to 75 and let people change it.
//  - Iron: 4 grains of capacity per mg/L of iron is a common industry rule of thumb, not a standard.

export const MG_PER_GRAIN = 64.79891;
export const L_PER_GALLON = 3.785411784;
export const MGL_PER_GPG = MG_PER_GRAIN / L_PER_GALLON; // 17.118 mg/L per grain per gallon

/** mg/L (ppm) as CaCO3 -> grains per US gallon. */
export const toGpg = (mgL) => mgL / MGL_PER_GPG;
/** grains per US gallon -> mg/L (ppm) as CaCO3. */
export const toMgL = (gpg) => gpg * MGL_PER_GPG;

/** USGS hardness classes (mg/L as CaCO3). Upper bounds are inclusive. */
export const CLASSES = [
  { key: 'soft', label: 'Soft', max: 60 },
  { key: 'moderate', label: 'Moderately hard', max: 120 },
  { key: 'hard', label: 'Hard', max: 180 },
  { key: 'very', label: 'Very hard', max: Infinity },
];

/** The USGS class for a hardness in mg/L. Values between two whole numbers round to the nearest. */
export function classify(mgL) {
  if (!(mgL >= 0)) throw new RangeError('hardness must be a number >= 0');
  const r = Math.round(mgL);
  return CLASSES.find((c) => r <= c.max);
}

/** What the class means around the house. Plain, practical, no health claims. */
export const EFFECTS = {
  soft: {
    kettle: 'Little or no white scale in a kettle.',
    dishes: 'Dishwashers and glassware stay clear without extra help.',
    soap: 'Soap and shampoo lather easily; it is easy to use too much.',
    skin: 'Showers rinse clean; some people find soft water feels slippery.',
  },
  moderate: {
    kettle: 'A light film of scale builds up in kettles over a few weeks.',
    dishes: 'Some spotting on glasses; rinse aid helps.',
    soap: 'Soap lathers fairly well, with a little soap scum.',
    skin: 'Most people notice little difference in the shower.',
  },
  hard: {
    kettle: 'Kettles and coffee makers scale up and need regular descaling.',
    dishes: 'White spots and film on glasses; dishwasher salt or rinse aid helps.',
    soap: 'Soap scum on tubs and shower glass; you need more soap and detergent.',
    skin: 'Many people say hair and skin feel less clean after a shower, because soap leaves a residue.',
  },
  very: {
    kettle: 'Heavy scale in kettles, water heaters and on faucet aerators.',
    dishes: 'Cloudy glasses and scale inside the dishwasher are common.',
    soap: 'Lots of soap scum; soap and detergent work noticeably worse.',
    skin: 'Many people say hair feels dull and skin less clean, because soap leaves a residue.',
  },
};

// ---- softener sizing

/** Common nominal sizes of home softeners, in grains. */
export const SIZES = [24000, 32000, 48000, 64000, 80000];
/** Rule of thumb: extra grains of capacity per mg/L (ppm) of iron. */
export const IRON_GRAINS_PER_PPM = 4;
/** Above this much iron (mg/L) a plain softener is the wrong tool (Alberta: up to about 3 mg/L). */
export const IRON_LIMIT = 3;
export const DEFAULT_GALLONS = 75;
export const DEFAULT_DAYS = 7;

/** Resin and salt (Alberta Agriculture). */
export const GRAINS_PER_FT3 = 30000;
export const SALT_LB_PER_FT3_FULL = 6 / 0.45359237; // 6 kg = 13.23 lb
/** Grains removed per lb of salt at a full dose, and at a half dose (two-thirds capacity). */
export const GRAINS_PER_LB_FULL = GRAINS_PER_FT3 / SALT_LB_PER_FT3_FULL; // about 2,268
export const GRAINS_PER_LB_HALF = (GRAINS_PER_FT3 * 2 / 3) / (SALT_LB_PER_FT3_FULL / 2); // about 3,024

/**
 * Size a softener.
 *   people, gallons (per person per day), hardnessGpg, ironPpm, days (between regenerations)
 * Returns grains per day, compensated hardness, capacity needed, the smallest common size that covers
 * it (null when over the largest), days that size actually lasts, and yearly salt in lb (low = half
 * salt dose, high = full salt dose).
 */
export function sizeSoftener({ people, gallons = DEFAULT_GALLONS, hardnessGpg, ironPpm = 0, days = DEFAULT_DAYS }) {
  for (const [k, v] of Object.entries({ people, gallons, hardnessGpg, ironPpm, days })) {
    if (!(typeof v === 'number' && Number.isFinite(v) && v >= 0)) throw new RangeError(`${k} must be a number >= 0`);
  }
  if (people < 1 || gallons <= 0 || days <= 0) throw new RangeError('people, gallons and days must be positive');
  const compGpg = hardnessGpg + ironPpm * IRON_GRAINS_PER_PPM;
  const gallonsPerDay = people * gallons;
  const grainsPerDay = gallonsPerDay * compGpg;
  const needed = grainsPerDay * days;
  const size = SIZES.find((s) => s >= needed) ?? null;
  const lastsDays = size && grainsPerDay > 0 ? size / grainsPerDay : null;
  const grainsYear = grainsPerDay * 365;
  return {
    compGpg, gallonsPerDay, grainsPerDay, needed, size, lastsDays,
    saltLbYear: { low: grainsYear / GRAINS_PER_LB_HALF, high: grainsYear / GRAINS_PER_LB_FULL },
    ironTooHigh: ironPpm > IRON_LIMIT,
  };
}

/** Pounds of salt per year at a full dose for a given hardness and household (used by city pages). */
export const saltRange = (people, gallons, hardnessGpg) => sizeSoftener({ people, gallons, hardnessGpg }).saltLbYear;

/**
 * Do you even need a softener? Verdict by hardness alone (iron changes it).
 * Returns { key: 'no' | 'optional' | 'worth' | 'strong', text }.
 */
export function verdict(mgL, ironPpm = 0) {
  const c = classify(mgL).key;
  if (ironPpm > IRON_LIMIT) return { key: 'iron', text: `Your iron reading is over ${IRON_LIMIT} mg/L. A softener alone is not the right tool; look at an iron filter first, then size a softener for the hardness.` };
  if (c === 'soft') return { key: 'no', text: 'No. Soft water gains nothing from a softener.' };
  if (c === 'moderate') return { key: 'optional', text: 'Probably not. Moderately hard water mostly means a little more descaling and rinse aid. A softener is a comfort choice here, not a need.' };
  if (c === 'hard') return { key: 'worth', text: 'Maybe. Hard water leaves scale and soap scum. Many households at this level choose a softener; cheaper fixes (descaler, rinse aid, a shower filter for the feel) may be enough for some.' };
  return { key: 'strong', text: 'Likely yes. Very hard water scales water heaters, kettles and fixtures quickly and makes soap work worse. This is the level where softeners pay their way most clearly.' };
}

/** Sodium a salt softener adds, in mg/L, for each grain per gallon of hardness it removes (2 Na+ per Ca2+). */
export const SODIUM_MGL_PER_GPG = (MGL_PER_GPG / 100.0869) * 2 * 22.98977;

// ---- small formatting helpers shared with the browser
export const fmtInt = (x) => Math.round(x).toLocaleString('en-US');
export const fmt1 = (x) => (Math.round(x * 10) / 10).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
export const fmtK = (grains) => `${Math.round(grains / 1000)}K`;

/**
 * Total hardness (mg/L as CaCO3) from calcium and magnesium in mg/L, for reports that list them
 * separately. Factors are molar-mass ratios: CaCO3 / Ca = 100.0869 / 40.078 = 2.497 and
 * CaCO3 / Mg = 100.0869 / 24.305 = 4.118.
 */
export const CA_FACTOR = 100.0869 / 40.078;
export const MG_FACTOR = 100.0869 / 24.305;
export const hardnessFromCaMg = (ca, mg) => ca * CA_FACTOR + mg * MG_FACTOR;
