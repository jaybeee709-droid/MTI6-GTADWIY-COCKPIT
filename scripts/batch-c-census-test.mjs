import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
let pass=0, fail=0;
const check=(n,c)=>{ c?pass++:fail++; console.log((c?'PASS ':'FAIL ')+n); };
const read=p=>readFileSync(p,'utf8');
const frozen=readFileSync('js/data/encyclopedia-batch-c.js');
check('frozen Batch C hash intact', createHash('sha256').update(frozen).digest('hex')==='bd1e59c2b4ad8e2ff45335f3cf1c1b64d2865866036c1f26cb107d5cd0efc538');
const ent=read('packages/knowledge-data/src/entity-data.ts');
check('entity counts 50/11/18/21', /total: 50/.test(ent)&&/chains: 11/.test(ent)&&/assets: 18/.test(ent)&&/protocols: 21/.test(ent));
for (const f of ['src/app-topbar.tsx','src/worlds/GlobePlaceIntel.tsx','src/worlds/OtherWorlds-encyclopedia.tsx','docs/CRYPTO-WORLD-GAP-MAP.md'])
  check(f+' no stale 48 entities', !/48 (canonical )?entities|ENTITIES 48|entities \(48\)/.test(read(f)));
check('topbar entities 50', read('src/app-topbar.tsx').includes('ENTITIES 50'));
check('census reconciled 2784+50=2834', read('src/workforce/knowledge-memory.ts').includes('2,784 encyclopedia records + 50 canonical entities = 2,834'));
check('encyclopedia Batch C frozen wording', read('src/worlds/OtherWorlds-encyclopedia.tsx').includes('BATCH C FROZEN/IMPORTED 2026-11-24'));
check('review/proposal doc exists', existsSync('docs/BATCH-C-REVIEW-AND-SUBACTION-PROPOSAL-2026-12-12.md'));
check('sub-actions Option B 944', /subActions: 944/.test(read('packages/knowledge-data/src/encyclopedia-core.ts'))
  && read('packages/knowledge-data/src/encyclopedia-data.ts').includes("export * from './encyclopedia-core'"));
console.log(`${pass}/${pass+fail} checks passed`);
process.exit(fail?1:0);
