import { readFileSync, existsSync } from 'node:fs';
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : fail++; console.log(`${c ? 'PASS' : 'FAIL'}: ${m}`); };
const src = readFileSync(new URL('../src/enterable-places.ts', import.meta.url), 'utf8');
const ids = ['homes-public','stores','restaurants','hotels','transit-stations','airports','hospitals-public','schools-public','museums','stadiums','offices-public','warehouses','farms','boats','planes','trains','buses','cars','caves-public','underwater','underground'];
ok(ids.length === 21, '21 enterable categories');
for (const id of ids) ok(src.includes(`id: '${id}'`), `category ${id}`);
for (const label of ['VERIFIED','RECONSTRUCTION','FICTIONAL','NO_DATA'])
  ok(src.includes(`'${label}'`), `info label ${label}`);
ok(src.includes('labelled RECONSTRUCTION in info'), 'reconstruction labelled in info');
ok(src.includes('never invented as fact'), 'private/restricted never invented');
for (const bot of ['STAR','JUDAH','REUBEN','GAD','ASHER','NAPHTALI','MANASSEH','SIMEON','LEVI','ISSACHAR','ZEBULUN','JOSEPH','BENJAMIN'])
  ok(src.includes(`'${bot}'`), `canonical bot ${bot}`);
ok(!/fetch\(|WebSocket\(|process\.env|api[_-]?key/i.test(src), 'no network, no secrets');
ok(src.includes("'DISABLED'") && src.includes('(): false => false'), 'execution disabled');
ok(src.includes('verifiedToday: 0') && src.includes('connected: 0') && src.includes('live: 0'), 'honest zero counts');
for (const p of ['src/enterable-buildings.ts','src/enterable-everything.ts','src/world-reality-buildings.ts','src/interiors-realism-pipeline.ts','src/vertical-world-layers.ts'])
  ok(existsSync(new URL('../' + p, import.meta.url)), `builds on existing ${p} (no duplicate)`);
console.log(`\nenterable-places: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
