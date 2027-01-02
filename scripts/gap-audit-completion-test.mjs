// Independent completion gap audit (base 3009c27): re-derives
// screens25 / mobile25 / earning19 / API84+7 / DEX58 /
// sweep440(+1 this suite) from primary registries + the
// filesystem, mutation-probes the checker, and pins the
// owner-gated remainder. Pure: fetch tripwire armed.
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import {
  WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish,
} from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => {
  fetchCalls += 1;
  throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`);
};
const { check, report } = makeChecks('gap-audit-completion');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/gap-audit-completion.ts', 'gap-audit');

/* Filesystem measurements the pure module cannot make. */
const sweep = readdirSync(path.join(WORKTREE, 'scripts'))
  .filter((f) => /-tests?\.mjs$/.test(f) && f !== 'run-all-tests.mjs').length;
const candidateIds = [];
for (let t = 15; t <= 28; t++) {
  const src = read(`packages/knowledge-data/src/api-tier${t}-candidates.ts`);
  for (const hit of src.matchAll(/cand\('([a-z0-9-]+)'/g)) candidateIds.push(hit[1]);
  for (const hit of src.matchAll(/id: '([a-z0-9-]+)'/g)) candidateIds.push(hit[1]);
}
const snap = m.gapAuditSnapshot({
  apiTierCandidateCount: candidateIds.length,
  sweepSuitesDiscovered: sweep,
});
const verdict = m.gapAuditVerdict({
  apiTierCandidateCount: candidateIds.length,
  sweepSuitesDiscovered: sweep,
});
console.log('gap-audit counts:', JSON.stringify(verdict.counts));

check('screens 28 unique, home globe, derived from WORLDS (measured integration 2026-12-29)',
  snap.screenIds.length === 28 && new Set(snap.screenIds).size === 28
  && snap.screenIds[0] === 'globe');
check('mobile 25/28 mapped via explicit map (4 renamed ids, cameras/stocks/markets gaps named), device UNMEASURED',
  snap.mobileSectionIds.length === 25
  && verdict.counts.mobileParity === '25/28'
  && verdict.counts.mobileDeviceProof === 'UNMEASURED'
  && m.WEB_TO_MOBILE_SECTION.crypto === 'crypto-world'
  && m.WEB_TO_MOBILE_SECTION.bots === 'bot-ops'
  && m.WEB_TO_MOBILE_SECTION.wallet === 'urban-wallet'
  && m.WEB_TO_MOBILE_SECTION['accounts-finance'] === 'accounts'
  && Object.keys(m.WEB_TO_MOBILE_SECTION).length === 25);
check('earning 19 built unique, queue remainder 7 cashback ids disjoint from built',
  snap.earningBuiltIds.length === 19
  && new Set(snap.earningBuiltIds).size === 19
  && snap.earningQueueRemainingIds.join()
    === 'ibotta,upside,rakuten,honey,befrugal,capital-one-shopping,lolli'
  && snap.earningCatalogueTotal === 101);
const walkFiles = readdirSync(path.join(WORKTREE, 'packages/knowledge-data/src'))
  .filter((f) => f.endsWith('-walkthrough.ts'));
const webPanels = readdirSync(path.join(WORKTREE, 'src/worlds'))
  .filter((f) => f.endsWith('WalkthroughPanel.tsx')).sort();
const mobPanels = readdirSync(path.join(WORKTREE, 'mobile/src/components'))
  .filter((f) => f.endsWith('WalkthroughPanel.tsx')).sort();
check('earning files/panels 18 = 19 built minus Honeygain #1 (no file/panel), web==mobile',
  walkFiles.length === 18 && webPanels.length === 18
  && webPanels.join() === mobPanels.join()
  && !walkFiles.some((f) => f.includes('honeygain')));
check('API 84+7: keyless Tiers1-14 x6 derived, 7 keyed seams named',
  snap.apiKeylessPanel === 84
  && snap.apiKeylessPerTier.join() === Array(14).fill(6).join()
  && snap.apiKeyedSeamIds.join()
    === 'lifi,relay,openaq,nasa-firms,coinmarketcap,helius,locationiq');
check('API conflation guard: Tier15-28 candidates also 84 unique, DeepSeek absent, distinct denominator',
  candidateIds.length === 84 && new Set(candidateIds).size === 84
  && candidateIds.every((id) => !id.includes('deepseek'))
  && verdict.counts.apiKeylessPanel === 84
  && verdict.counts.apiTier15To28Candidates === 84
  && !('apiTotal' in verdict.counts) && !('grandTotal' in verdict));
check('DEX 58 unique, partition 53+2+3+0, parked flips exact, never collapsed live',
  snap.dexWorkspaceIds.length === 58
  && new Set(snap.dexWorkspaceIds).size === 58
  && snap.dexPartition.liveLeg === 53
  && snap.dexPartition.structured === 2
  && snap.dexPartition.gatedOrNoFeed === 3
  && snap.dexPartition.noLiveLeg === 0
  && snap.dexParkedFlipIds.join() === 'ai-compute,modular,cex-intelligence');
check('sweep 941 discovered (measured owed integrate c32cb4ef, laneD2 recount)',
  verdict.counts.sweepAtBase === 440 && sweep === 941
  && read('scripts/run-all-tests.mjs').includes("f !== 'run-all-tests.mjs'"));
check('violations empty on measured snapshot; UNMEASURED sweep/candidates are null not zero',
  verdict.violations.length === 0
  && m.gapAuditVerdict().counts.sweepSuitesDiscovered === null
  && m.gapAuditVerdict().counts.apiTier15To28Candidates === null
  && m.gapAuditViolations(m.gapAuditSnapshot()).length === 0,
  verdict.violations.join(','));

/* Mutation probes: the checker must be able to fail. */
const mut = (patch) => m.gapAuditViolations({ ...snap, ...patch });
check('mutation probes: dropped screen/mobile/earning/dex id each flagged',
  mut({ screenIds: snap.screenIds.slice(1) }).some((v) => v.startsWith('screens:'))
  && mut({ mobileSectionIds: snap.mobileSectionIds.slice(1) })
    .some((v) => v.startsWith('mobile'))
  && mut({ earningBuiltIds: snap.earningBuiltIds.slice(1) })
    .some((v) => v.startsWith('earning-built:'))
  && mut({ dexWorkspaceIds: snap.dexWorkspaceIds.slice(1) })
    .some((v) => v.startsWith('dex')));
check('mutation probes: API drift, collapsed DEX live, sweep drift each flagged',
  mut({ apiKeylessPanel: 85 }).some((v) => v.startsWith('api-keyless-panel:'))
  && mut({ apiTierCandidateCount: 83 })
    .some((v) => v.startsWith('api-tier15-28-candidates:'))
  && mut({ dexPartition: { total: 58, liveLeg: 58, structured: 2, gatedOrNoFeed: 3, noLiveLeg: 0 } })
    .includes('dex-collapsed-live')
  && mut({ sweepSuitesDiscovered: 440 }).some((v) => v.startsWith('sweep-discovered:')));

check('owner-gated remainder exact 12 rows, safe remainder built/not-built recorded',
  m.OWNER_GATED_REMAINDER.length === 12
  && verdict.ownerGatedRemainder.join() === [
    'push-main-pr1-production', 'keys-netlify', 'api-signups-stuck',
    'device-galaxy', 'manasseh-dan', 'runtime-label-activation',
    'dex-flips', 'browser-live-fetch', 'api-tier15-28-wiring',
    'earning-queue-join', 'wallet-money', 'open-rulings-q',
  ].join()
  && m.SAFE_REMAINDER.built.length === 4
  && m.SAFE_REMAINDER.notBuilt.length === 5);
check('Wave91-97 stubs named as stubs in doc; CI runs 7+smoke not sweep (prep only)',
  read('docs/GAP-AUDIT-COMPLETION-2026-12-16.md').includes('literal stubs')
  && read('.github/workflows/workforce-ci.yml').includes('workforce-tribes-test.mjs')
  && !read('.github/workflows/workforce-ci.yml').includes('run-all-tests'));
check('DISABLED, canExecute false, NOT_ACTIVATED, pure module, no fetch',
  verdict.execution === 'DISABLED' && verdict.canExecute === false
  && verdict.runtime === 'NOT_ACTIVATED' && fetchCalls === 0
  && !/from 'node:|fetch\(|process\.env/.test(read('src/gap-audit-completion.ts')));
finish(report());
