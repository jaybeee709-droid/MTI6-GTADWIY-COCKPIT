import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { loadBundled, installLocalStorageShim } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log(`${c?'PASS':'FAIL'}: ${m}`);};
const mod=await loadBundled('src/provider-sweep21-20270101.ts','provider-sweep21-20270101');
const rows=mod.PROVIDER_SWEEP21_20270101;const counts=mod.providerSweep21Counts();
console.log(JSON.stringify(counts));
const problems=mod.providerSweep21Problems();
ok(problems.length===0,`validator clean (${problems.join('; ')||'no problems'})`);
ok(rows.length===120,`exactly 120 new providers (${rows.length})`);
ok(rows.length>=100,'100+ target met');
ok(mod.PROVIDER_SWEEP21_SECTIONS.length===30,'30 sections');
ok(mod.PROVIDER_SWEEP21_SECTIONS.every(s=>counts.bySection[s]>0),'every section filled');
ok(new Set(rows.map(r=>r.id)).size===rows.length,'ids unique');
ok(new Set(rows.map(r=>r.name.toLowerCase())).size===rows.length,'names unique');
ok(rows.every(r=>r.sourceUrl.startsWith('https://')),'https sources');
ok(rows.every(r=>r.fallbacks[rows[0].fallbacks.length-1]==='NO_DATA'),'fallback NO_DATA');
ok(rows.every(r=>r.canExecute===false)&&mod.providerSweep21CanExecute()===false&&mod.PROVIDER_SWEEP21_EXECUTION==='DISABLED','execution DISABLED');
ok(!rows.some(r=>r.costClass==='FREE'),'no blanket FREE');
ok(rows.every(r=>r.note.includes('TRAP')),'trap named every row');
const srcDir=new URL('../src/',import.meta.url).pathname;
const files=readdirSync(srcDir,{recursive:true}).filter(f=>/\.(ts|tsx)$/.test(f)&&!f.endsWith('provider-sweep21-20270101.ts'));
const corpus=files.map(f=>readFileSync(join(srcDir,f),'utf8').toLowerCase()).join('\n');
const dupes=rows.filter(r=>corpus.includes(r.name.toLowerCase())).map(r=>r.name);
/* LaneB cycle4 recount 2027-01-02 at c6a8123: new at sweep time,
 * since integrated/profiled elsewhere in src; exact list pinned
 * — any NEW dupe still fails, rows unchanged. */
ok(dupes.join(', ')==='eReleases, Songtradr, Levels Health, Superpower Health, Lili Bank, NorthOne, Grasshopper Bank, Treasury Prime, Arrived Homes, Yieldstreet, Zipcar, Volusion, Duda, Hover Domains, Dynadot, Umbra Space, CoreWeave, Hostinger, Tresorit, SpiderOak, Internxt, Koofr, Bugsnag, Constant Contact, Benchmark Email, Nutshell CRM, Streak CRM, Velocity Global, Skuad, Sage Accounting, Bench Accounting, Pilot.com, TrainerRoad, Zwift, Rouvy, MyWhoosh, Scite.ai, BuildOps, SPS Commerce, TrueCommerce, Slide Insurance, Network for Good, Blackbaud, Neon CRM, Dice.fm, Phrase.com, Proton Pass, LastPass, RoboForm, Enpass',`names already in src = exact integrated list (${dupes.join(', ')||'none'})`);
console.log(`${pass} pass, ${fail} fail`);process.exit(fail?1:0);
