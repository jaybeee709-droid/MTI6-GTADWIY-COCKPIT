import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../src/exterior-town-fill.ts', import.meta.url), 'utf8');
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : (fail++, console.log('FAIL', m)); };
for (const n of ['Trulia','HotPads','Zillow','Redfin','Realtor.com','Rentals.com','Apartments.com','Rightmove','Idealista'])
  ok(src.includes(n), `platform ${n}`);
ok((src.match(/P\('/g) || []).length >= 15, '>=15 platforms');
ok((src.match(/H\('/g) || []).length >= 12, '>=12 hunt categories');
ok(src.includes('OFFICIAL_LINK_ONLY'), 'link out only');
ok(src.includes('no scraping') || src.includes('No scraping'), 'no scraping');
ok(src.includes('RECONSTRUCTION'), 'reconstruction label');
ok(src.includes("townCount: 'UNKNOWN'"), 'counts UNKNOWN');
ok(src.includes("rateLimit: 'UNKNOWN'"), 'rateLimit UNKNOWN');
ok(src.includes("'NO_DATA']"), 'fallback NO_DATA');
ok(src.includes("EXECUTION = 'DISABLED'"), 'execution disabled');
ok(!/api[_-]?key\s*[:=]\s*['"][^'"]+['"]/i.test(src), 'no secret values');
console.log(`exterior-town-fill: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
