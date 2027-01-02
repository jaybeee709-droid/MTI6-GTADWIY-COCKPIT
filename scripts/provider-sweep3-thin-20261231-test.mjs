import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { loadBundled, installLocalStorageShim } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log(`${c?'PASS':'FAIL'}: ${m}`);};
const mod=await loadBundled('src/provider-sweep3-thin-20261231.ts','provider-sweep3-thin-20261231');
const rows=mod.PROVIDER_SWEEP3_THIN_20261231;const counts=mod.providerSweep3ThinCounts();
console.log(JSON.stringify(counts));
const problems=mod.providerSweep3ThinProblems();
ok(problems.length===0,`validator clean (${problems.join('; ')||'no problems'})`);
ok(rows.length===77,`exactly 77 new providers (${rows.length})`);
ok(mod.PROVIDER_SWEEP3_THIN_SECTIONS.length===7,'7 thin sections');
ok(mod.PROVIDER_SWEEP3_THIN_SECTIONS.every(s=>counts.bySection[s]>0),'every section filled');
ok(new Set(rows.map(r=>r.id)).size===rows.length,'ids unique');
ok(new Set(rows.map(r=>r.name.toLowerCase())).size===rows.length,'names unique');
ok(rows.every(r=>r.sourceUrl.startsWith('https://')),'https sources');
ok(rows.every(r=>r.fallbacks.at(-1)==='NO_DATA'),'fallback NO_DATA');
ok(rows.every(r=>r.canExecute===false)&&mod.providerSweep3ThinCanExecute()===false&&mod.PROVIDER_SWEEP3_THIN_EXECUTION==='DISABLED','execution DISABLED');
ok(!rows.some(r=>r.costClass==='FREE'),'no blanket FREE');
const srcDir=new URL('../src/',import.meta.url).pathname;
const files=readdirSync(srcDir,{recursive:true}).filter(f=>/\.(ts|tsx)$/.test(f)&&!f.endsWith('provider-sweep3-thin-20261231.ts')&&!f.endsWith('camera-source-sweep-20261231.ts')&&!f.endsWith('earning-source-sweep-20261231.ts')&&!f.endsWith('connector-profiles-batch4.ts') /* same-batch detail catalogs */);
const corpus=files.map(f=>readFileSync(join(srcDir,f),'utf8').toLowerCase()).join('\n');
const dupes=rows.filter(r=>corpus.includes(r.name.toLowerCase())).map(r=>r.name);
/* LaneB cycle4 recount 2027-01-02 at c6a8123 (was LaneD2 2027-01-01 c32cb4ef): new at sweep time, since
 * integrated/profiled elsewhere; exact list pinned, new dupe fails. */
ok(dupes.join(', ') === 'TwelveLabs, Pirate Weather, Met Office DataHub, Meteostat, Telnyx, Vonage, Honeycomb, Northflank',
  `names already in src = exact integrated list (${dupes.join(', ') || 'none'})`);
console.log(`${pass} pass, ${fail} fail`);process.exit(fail?1:0);
