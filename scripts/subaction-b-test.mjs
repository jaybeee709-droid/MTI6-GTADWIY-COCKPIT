import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import vm from 'node:vm';
let pass=0,fail=0;const check=(n,c)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+n)};
function load(p,k){const ctx={window:{}};vm.createContext(ctx);vm.runInContext(readFileSync(p,'utf8'),ctx);return ctx.window[k].records}
const sub=load('js/data/encyclopedia-subaction-b.js','EncyclopediaSubActionB');
const batchC=load('js/data/encyclopedia-batch-c.js','EncyclopediaBatchC');
const core=new Set(['LIQUIDITY_LAB','FARMING_YIELD_LAB','STAKING_RESTAKING_CENTER','LENDING_STRUCTURED_CREDIT','TRADING_TERMINAL']);
const parents=batchC.filter(r=>core.has(r.workspace));
check('944 sub-actions',sub.length===944);
check('472 earning-core parents',parents.length===472&&new Set(sub.map(r=>r.parentRef)).size===472);
check('exactly two per parent',parents.every(a=>sub.filter(r=>r.parentRef===a.id).length===2));
check('all parent ACTION earning-core',sub.every(r=>parents.some(a=>a.id===r.parentRef)&&core.has(r.workspace)));
check('all UNVERIFIED/PENDING scaffold',sub.every(r=>r.level==='SUB_ACTION'&&r.verificationStatus==='UNVERIFIED'&&r.ownerApprovalStatus==='PENDING'&&r.generationMethod==='SCAFFOLD_GRADE_EARNING_CORE_OPTION_B'));
check('ids unique definitions present',new Set(sub.map(r=>r.id)).size===944&&sub.every(r=>r.definition));
check('no forbidden fields',sub.every(r=>Object.keys(r).every(k=>!/return|apy|profit|yield|execute|execution|signing/i.test(k))));
check('artifact SHA frozen',createHash('sha256').update(readFileSync('js/data/encyclopedia-subaction-b.js')).digest('hex')==='c9d805be63390571e11c74d2a1af701d48e8abaa73c2751c8683c465f16c1982');
check('Batch C SHA unchanged',createHash('sha256').update(readFileSync('js/data/encyclopedia-batch-c.js')).digest('hex')==='bd1e59c2b4ad8e2ff45335f3cf1c1b64d2865866036c1f26cb107d5cd0efc538');
const enc=readFileSync('packages/knowledge-data/src/encyclopedia-core.ts','utf8'); // counts live in core; encyclopedia-data.ts is a barrel re-export
check('census 2784/944 derived',/subActions: 944/.test(enc)&&/total: ENCYCLOPEDIA_FAMILIES\.length \+ CANONICAL_60\.length/.test(enc));
check('validator SUB_ACTION parent action',readFileSync('js/crypto-world.js','utf8').includes('SUB_ACTION parentRef must name an Action'));
console.log(`${pass}/${pass+fail} checks passed`);process.exit(fail?1:0);
