// Wave76 — Waves70-76 final census.
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave76-final-census');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/wave76-final-census.ts', 'w76');
const c = m.wave76Census();
console.log('wave76 earning:', c.earning.builtWalkthroughs, c.earning.queueRemaining.map((q) => q.id).join(','));
check('earning #1-#19 complete, no gap, catalogue 101, remainder cashback-only NOT_CONNECTED UNKNOWN',
  c.earning.builtWalkthroughs === 19 && c.earning.numberingGap === null
  && c.earning.catalogueTotal === 101
  && c.earning.queueRemaining.map((q) => q.id).join()
    === 'ibotta,upside,rakuten,honey,befrugal,capital-one-shopping,lolli'
  && c.earning.queueRemaining.every((q) => q.category === 'CASHBACK'
    && q.spendRequiredRecorded && q.liveSeam === 'NOT_CONNECTED'
    && q.profitability === 'UNKNOWN'));
const walkFiles = readdirSync(path.join(WORKTREE, 'packages/knowledge-data/src'))
  .filter((f) => f.endsWith('-walkthrough.ts'));
check('walkthrough files = built 19 minus Honeygain #1 (no file), Gener8+TopCashback present',
  walkFiles.length === 18 && walkFiles.includes('gener8-walkthrough.ts')
  && walkFiles.includes('topcashback-walkthrough.ts'), `${walkFiles.length}`);
const allIds = [];
for (let t = 15; t <= 28; t++) {
  const src = read(`packages/knowledge-data/src/api-tier${t}-candidates.ts`);
  for (const hit of src.matchAll(/cand\('([a-z0-9-]+)'/g)) allIds.push(hit[1]);
  for (const hit of src.matchAll(/id: '([a-z0-9-]+)'/g)) allIds.push(hit[1]);
}
check('API Tier15-28 candidate ids all unique (14 tiers x 6), DeepSeek absent',
  allIds.length === 84 && new Set(allIds).size === 84
  && allIds.every((id) => !id.includes('deepseek')), `${allIds.length}/${new Set(allIds).size}`);
check('Tier27+28 NOT_CONNECTED, panel 84+7; DEX16 flips 0; mobile 25/25 UNMEASURED',
  c.api.tier27Candidates === 6 && c.api.tier28Candidates === 6
  && c.api.allNotConnected && c.api.panelKeyless === 84 && c.api.panelKeyedSeams === 7
  && c.dex.depth === 16 && c.dex.flipsApplied === 0 && c.dex.flagged > 0
  && c.mobile.parity === '25/25' && c.mobile.deviceProof === 'UNMEASURED'
  && c.mobile.measuredLive === 0);
const webPanels = readdirSync(path.join(WORKTREE, 'src/worlds'))
  .filter((f) => f.endsWith('WalkthroughPanel.tsx')).sort();
const mobPanels = readdirSync(path.join(WORKTREE, 'mobile/src/components'))
  .filter((f) => f.endsWith('WalkthroughPanel.tsx')).sort();
check('walkthrough panel parity web==mobile incl Gener8+TopCashback',
  webPanels.join() === mobPanels.join() && webPanels.includes('Gener8WalkthroughPanel.tsx')
  && webPanels.includes('TopCashbackWalkthroughPanel.tsx'),
  `${webPanels.length} vs ${mobPanels.length}`);
check('violations empty, DISABLED, no grand total, pure, no fetch, doc honest',
  c.violations.length === 0 && c.execution === 'DISABLED' && c.canExecute === false
  && !('grandTotal' in c)
  && !/from 'node:|fetch\(|process\.env/.test(read('src/wave76-final-census.ts'))
  && fetchCalls === 0
  && read('docs/WAVE76-FINAL-CENSUS-2026-12-16.md').includes('flipsApplied: 0'),
  c.violations.join(','));
finish(report());
