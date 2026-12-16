// Wave73 — API Tier 28 NOT_CONNECTED catalog + seams.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave73-api-tier28');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/wave73-api-tier28-depth.ts', 'w73');
const v = m.tier28Verdict();
console.log('tier28:', v.candidates, v.preview);
check('Tier 28: 6 candidates/seams NOT_CONNECTED UNMEASURED UNVERIFIED, no violations',
  v.candidates === 6 && v.seams === 6 && v.allNotConnected && v.healthUnmeasured
  && v.docsUnverified && v.violations.length === 0, v.violations.join(','));
check('preview derived arithmetic, panel 84+7 untouched',
  v.preview.currentKeyless === 84 && v.preview.currentKeyedSeams === 7
  && v.preview.keylessIfTier28WiredAlone === v.preview.currentKeyless + v.preview.netNewIfWired);
const earlier = new Set();
for (let t = 15; t <= 26; t++) {
  const src = read(`packages/knowledge-data/src/api-tier${t}-candidates.ts`);
  for (const hit of src.matchAll(/cand\('([a-z0-9-]+)'/g)) earlier.add(hit[1]);
  for (const hit of src.matchAll(/id: '([a-z0-9-]+)'/g)) earlier.add(hit[1]);
}
const ids = [...read('packages/knowledge-data/src/api-tier28-candidates.ts')
  .matchAll(/cand\('([a-z0-9-]+)'/g)].map((x) => x[1]);
check('Tier 28 ids disjoint from Tier 15-26, DeepSeek absent, unique',
  ids.length === 6 && new Set(ids).size === 6
  && ids.every((id) => !earlier.has(id) && !id.includes('deepseek')), ids.join(','));
check('DISABLED, pure, no fetch, doc honest',
  v.execution === 'DISABLED' && v.canExecute === false && m.WAVE73_EXECUTION === 'DISABLED'
  && !/from 'node:|fetch\(|process\.env/.test(read('src/wave73-api-tier28-depth.ts'))
  && fetchCalls === 0
  && read('docs/WAVE73-API-TIER28-2026-12-16.md').includes('NOT_CONNECTED'));
finish(report());
