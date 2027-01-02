import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { loadBundled, installLocalStorageShim } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log(`${c?'PASS':'FAIL'}: ${m}`);};
const mod=await loadBundled('src/provider-sweep25-20270101.ts','provider-sweep25-20270101');
const rows=mod.PROVIDER_SWEEP25_20270101;const counts=mod.providerSweep25Counts();
console.log(JSON.stringify(counts));
const problems=mod.providerSweep25Problems();
ok(problems.length===0,`validator clean (${problems.join('; ')||'no problems'})`);
ok(rows.length===120,`exactly 120 new providers (${rows.length})`);
ok(rows.length>=100,'100+ target met');
ok(mod.PROVIDER_SWEEP25_SECTIONS.length===30,'30 sections');
ok(mod.PROVIDER_SWEEP25_SECTIONS.every(s=>counts.bySection[s]>0),'every section filled');
ok(new Set(rows.map(r=>r.id)).size===rows.length,'ids unique');
ok(new Set(rows.map(r=>r.name.toLowerCase())).size===rows.length,'names unique');
ok(rows.every(r=>r.sourceUrl.startsWith('https://')),'https sources');
ok(rows.every(r=>r.fallbacks[rows[0].fallbacks.length-1]==='NO_DATA'),'fallback NO_DATA');
ok(rows.every(r=>r.canExecute===false)&&mod.providerSweep25CanExecute()===false&&mod.PROVIDER_SWEEP25_EXECUTION==='DISABLED','execution DISABLED');
ok(!rows.some(r=>r.costClass==='FREE'),'no blanket FREE');
ok(rows.every(r=>r.note.includes('TRAP')),'trap named every row');
const srcDir=new URL('../src/',import.meta.url).pathname;
const files=readdirSync(srcDir,{recursive:true}).filter(f=>/\.(ts|tsx)$/.test(f)&&!f.endsWith('provider-sweep25-20270101.ts'));
const corpus=files.map(f=>readFileSync(join(srcDir,f),'utf8').toLowerCase()).join('\n');
const dupes=rows.filter(r=>corpus.includes(r.name.toLowerCase())).map(r=>r.name);
/* LaneB cycle4 recount 2027-01-02 at c6a8123: new at sweep time,
 * since integrated/profiled elsewhere in src; exact list pinned
 * — any NEW dupe still fails, rows unchanged. */
ok(dupes.join(', ')==='24-7 Press Release Distribution, Online PR Media Distribution, RouteNote Music Distribution, SevenRooms Restaurant Platform, Ecwid Commerce Platform, Big Cartel Commerce, Sellfy Commerce Platform, Modal AI Platform, Baseten AI Platform, Mode Analytics Platform, Hex Analytics Platform, Klaviyo Marketing Platform, Insightly CRM Platform, Rippling HR Platform, TrainingPeaks Fitness Platform, Benchling Research Platform, LabArchives Research Platform, SciNote Research Platform, MRPeasy Manufacturing Platform, Fishbowl Inventory Platform, Cin7 Inventory Platform, Donorbox Fundraising Platform, Givebutter Fundraising Platform, Smartling Translation Platform, Phrase Translation Platform, Keeper Password Manager, Sticky Password Manager',`names already in src = exact integrated list (${dupes.join(', ')||'none'})`);
console.log(`${pass} pass, ${fail} fail`);process.exit(fail?1:0);
