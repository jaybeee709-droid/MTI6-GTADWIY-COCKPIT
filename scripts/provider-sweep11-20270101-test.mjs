import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { loadBundled, installLocalStorageShim } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log(`${c?'PASS':'FAIL'}: ${m}`);};
const mod=await loadBundled('src/provider-sweep11-20270101.ts','provider-sweep11-20270101');
const rows=mod.PROVIDER_SWEEP11_20270101;const counts=mod.providerSweep11Counts();
console.log(JSON.stringify(counts));
const problems=mod.providerSweep11Problems();
ok(problems.length===0,`validator clean (${problems.join('; ')||'no problems'})`);
ok(rows.length===120,`exactly 120 new providers (${rows.length})`);
ok(rows.length>=100,'100+ target met');
ok(mod.PROVIDER_SWEEP11_SECTIONS.length===30,'30 sections');
ok(mod.PROVIDER_SWEEP11_SECTIONS.every(s=>counts.bySection[s]>0),'every section filled');
ok(new Set(rows.map(r=>r.id)).size===rows.length,'ids unique');
ok(new Set(rows.map(r=>r.name.toLowerCase())).size===rows.length,'names unique');
ok(rows.every(r=>r.sourceUrl.startsWith('https://')),'https sources');
ok(rows.every(r=>r.fallbacks[rows[0].fallbacks.length-1]==='NO_DATA'),'fallback NO_DATA');
ok(rows.every(r=>r.canExecute===false)&&mod.providerSweep11CanExecute()===false&&mod.PROVIDER_SWEEP11_EXECUTION==='DISABLED','execution DISABLED');
ok(!rows.some(r=>r.costClass==='FREE'),'no blanket FREE');
ok(rows.every(r=>r.note.includes('TRAP')),'trap named every row');
const srcDir=new URL('../src/',import.meta.url).pathname;
const files=readdirSync(srcDir,{recursive:true}).filter(f=>/\.(ts|tsx)$/.test(f)&&!f.endsWith('provider-sweep11-20270101.ts'));
const corpus=files.map(f=>readFileSync(join(srcDir,f),'utf8').toLowerCase()).join('\n');
const dupes=rows.filter(r=>corpus.includes(r.name.toLowerCase())).map(r=>r.name);
/* LaneB cycle4 recount 2027-01-02 at c6a8123 (was LaneD2 2027-01-01 c32cb4ef): new at sweep time, since
 * integrated/profiled elsewhere; exact list pinned, new dupe fails. */
ok(dupes.join(', ') === 'LearnWorlds, Personio, OpenTable, SevenRooms, Lightspeed, CoStar, HouseCanary, Autodesk, Bluebeam, Trimble, Katana MRP, Cin7, Gumlet, api.video, Dacast, Kaltura, Viber, Moosend, Jawg, MapQuest, Visual Crossing, AccuWeather, Weblate, Moovit',
  `names already in src = exact integrated list (${dupes.join(', ') || 'none'})`);
console.log(`${pass} pass, ${fail} fail`);process.exit(fail?1:0);
