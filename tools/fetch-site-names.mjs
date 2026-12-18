// Downloads the plain names ("Cuyahoga River at Akron OH") of the monitoring sites that city pages list.
//   node tools/build-data.mjs && node tools/fetch-site-names.mjs
// Reads data/cities.json, asks the Water Quality Portal's station service for the sites not named yet,
// and writes data/site-names.json ({ site id: name }). About 25 small requests for a full run.
// Wells are left out: their names are mostly codes, and some carry a landowner's name.
import fs from 'node:fs';
import { records } from './csv.mjs';

const file = new URL('../data/site-names.json', import.meta.url);
const cities = JSON.parse(fs.readFileSync(new URL('../data/cities.json', import.meta.url), 'utf8'));
const names = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
const want = new Set(cities.flatMap((c) => [...(c.wqp.nearest || []), ...(c.wqp.ends || [])].filter((s) => !/well/i.test(s.type)).map((s) => s.id)));
for (const id of Object.keys(names)) if (!want.has(id)) delete names[id];
const todo = [...want].filter((id) => !names[id]);
for (let i = 0; i < todo.length; i += 100) {
  const r = await fetch('https://www.waterqualitydata.us/data/Station/search?mimeType=csv&zip=no', {
    method: 'POST', headers: { 'content-type': 'application/json', 'user-agent': 'static-site-data-build (water hardness summary)' },
    body: JSON.stringify({ siteid: todo.slice(i, i + 100), providers: ['NWIS', 'STORET'] }), signal: AbortSignal.timeout(180_000),
  });
  if (!r.ok) { console.error(`HTTP ${r.status} at ${i}: ${(await r.text()).slice(0, 200)}`); process.exitCode = 1; break; }
  for (const s of records(await r.text())) if (s.MonitoringLocationName) names[s.MonitoringLocationIdentifier] = s.MonitoringLocationName.trim();
  process.stdout.write(`${Math.min(i + 100, todo.length)}/${todo.length} `);
}
fs.writeFileSync(file, JSON.stringify(Object.fromEntries(Object.entries(names).sort()), null, 0).replace(/","/g, '",\n"'));
console.log(`\n${Object.keys(names).length} of ${want.size} sites named`);
