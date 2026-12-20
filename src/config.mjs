// Site settings. Environment variables (set on the host) override the defaults.

export const SITE = {
  name: 'Scale Atlas',
  tagline: 'Water hardness by city and ZIP, and the softener size that fits',
  // The one line to change when the site gets its own domain (or set SITE_URL on the host).
  url: (process.env.SITE_URL || 'https://scale-atlas-006c.onrender.com').replace(/\/$/, ''),
  gscToken: process.env.GSC_TOKEN || '', // Google Search Console meta-tag verification
  owner: 'Ideal Intelligence',
  contact: 'support@idealailabs.com',
};

/** Date the maths, sources and page text were last checked. */
export const CHECKED = '2026-12-17';

/**
 * Sitemap lastmod per page type: the day the words or data on those pages last really changed. Change by hand,
 * never from the build date. Guides use their own `published`; pages without a key here use CHECKED.
 */
export const UPDATED = { home: '2026-12-20', cities: '2026-12-20', states: '2026-12-20', method: '2026-12-20' };

export const INDEXNOW_KEY = '6746124b3636bd5c853503b9d3fea4f4';

/**
 * Shopping links, one slot per product type. Today every slot is a plain Amazon search with NO tag.
 * When the owner joins a program, set PARTNER_LINKS on the host, e.g.
 *   {"softener":{"name":"...","url":"https://..."},"test":{...},"filter":{...}}
 * and that slot becomes a rel="sponsored" link. The disclosure line shows either way.
 * If an Amazon Associates tag is ever added to amazonSearch(), the Associates line must be added too.
 */
export const SLOTS = {
  softener: { label: 'Water softeners', query: 'water softener whole house' },
  test: { label: 'Water hardness test strips', query: 'water hardness test strips' },
  filter: { label: 'Water filters', query: 'whole house water filter' },
};

export const MONEY = {
  partners: (() => { try { return JSON.parse(process.env.PARTNER_LINKS || '{}'); } catch { return {}; } })(),
};
