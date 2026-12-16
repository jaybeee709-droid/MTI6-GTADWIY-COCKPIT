// Wave 63 — earning-next gap audit (Gener8 assumed #15 not
// in base e95dee7, #16/#17 built), API Tier 25 NOT_CONNECTED
// catalog, DEX depth-15 packet. No fetch/signup/execution.
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave63-earning-api-dex-depth');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/wave63-earning-api-dex-depth.ts', 'w63');

const e = m.wave63EarningNext();
console.log('wave63 earning next:', e.audit.nextPrepCandidate?.id, e.numberingGap?.state);
check('earning partition exact, no violations', e.violations.length === 0 && e.audit.catalogueTotal > 0, e.violations.join(','));
check('Gener8 gap flagged: assumed #15 absent, faucetcrypto/dutchycorp later-built, never renumbered',
  e.numberingGap?.subject === 'gener8' && e.numberingGap.assumedNumber === 15
  && e.numberingGap.laterBuilt.join() === 'faucetcrypto,dutchycorp'
  && e.flags.some((f) => f.includes('EARNING_NUMBERING_GAP')));
check('next prep is Gener8, UNKNOWN profitability, NOT_CONNECTED, canExecute false, blockers named',
  e.audit.nextPrepCandidate.id === 'gener8'
  && e.audit.nextPrepCandidate.profitability === 'UNKNOWN'
  && e.audit.nextPrepCandidate.liveSeam === 'NOT_CONNECTED'
  && e.audit.nextPrepCandidate.canExecute === false
  && e.audit.nextPrepCandidate.blockersBeforeWalkthrough.length >= 3);
const walkFiles = readdirSync(path.join(WORKTREE, 'packages/knowledge-data/src'))
  .filter((f) => f.endsWith('-walkthrough.ts'));
check('no gener8 walkthrough file in base; built subjects = files + Honeygain #1',
  !walkFiles.some((f) => f.startsWith('gener8'))
  && e.builtSubjects === walkFiles.length + 1,
  `${e.builtSubjects} vs ${walkFiles.length}+1`);

const t25 = m.tier25Verdict();
check('Tier 25: 6 candidates/seams, NOT_CONNECTED, UNMEASURED, UNVERIFIED, no violations',
  t25.candidates === 6 && t25.seams === 6 && t25.allNotConnected
  && t25.healthUnmeasured && t25.docsUnverified && t25.violations.length === 0,
  t25.violations.join(','));
check('Tier 25 preview derived arithmetic, panel 84+7 untouched, Tier24 carried',
  t25.preview.keylessIfTier25WiredAlone === t25.preview.currentKeyless + t25.preview.netNewIfWired
  && t25.preview.currentKeyless === 84 && t25.preview.currentKeyedSeams === 7
  && t25.tier24Candidates === 6);
const earlierIds = new Set();
for (let tier = 15; tier <= 24; tier++) {
  const src = read(`packages/knowledge-data/src/api-tier${tier}-candidates.ts`);
  for (const hit of src.matchAll(/cand\('([a-z0-9-]+)'/g)) earlierIds.add(hit[1]);
  for (const hit of src.matchAll(/id: '([a-z0-9-]+)'/g)) earlierIds.add(hit[1]);
}
const t25ids = [...read('packages/knowledge-data/src/api-tier25-candidates.ts')
  .matchAll(/cand\('([a-z0-9-]+)'/g)].map((x) => x[1]);
check('Tier 25 ids disjoint from Tier 15-24, DeepSeek absent',
  t25ids.length === 6 && t25ids.every((id) => !earlierIds.has(id) && !id.includes('deepseek')),
  t25ids.join(','));

const dex = m.dexIntelDepth15Packet();
check('DEX depth-15: DISABLED, depth13+14 carried, flips agree 0 applied, no violations',
  dex.execution === 'DISABLED' && dex.canExecute === false
  && dex.signing === 'DISABLED' && dex.broadcast === 'DISABLED' && dex.workers === 0
  && dex.depth13State === 'PRESENT_IN_BASE_E95DEE7_CARRIED_WHOLE'
  && dex.flipsAgree === true && dex.parkedFlipsFlagged.flipsApplied === 0
  && dex.violations.length === 0 && dex.canExecuteProofs > 0,
  dex.violations.join(','));
check('DEX depth-15 absent input NO_LADDER/NO_INPUT, never zero-filled',
  dex.depth14.quoteEvidenceState === 'NO_LADDER_SUPPLIED'
  && dex.depth14.liquidityRiskState === 'NO_INPUT_SUPPLIED'
  && dex.depth14.quote14 === null && dex.depth14.liquidity14 === null);
check('wave63 combined violations empty, deterministic',
  m.wave63Violations().length === 0
  && JSON.stringify(m.wave63EarningNext()) === JSON.stringify(e),
  m.wave63Violations().join(','));
check('module pure, execution DISABLED, wallet CAN_EXECUTE false, no fetch',
  !/from 'node:|fetch\(|process\.env/.test(read('src/wave63-earning-api-dex-depth.ts'))
  && m.WAVE63_EXECUTION === 'DISABLED'
  && read('src/wallet-pipeline.ts').includes('export const CAN_EXECUTE = false as const')
  && fetchCalls === 0);
const doc = read('docs/WAVE63-EARNING-API-TIER25-DEX15-2026-12-16.md');
check('doc: base, DISABLED, NOT_CONNECTED, gap + flips flagged only',
  doc.includes('e95dee7') && doc.includes('Execution **DISABLED**')
  && doc.includes('NOT_CONNECTED') && doc.includes('flipsApplied: 0')
  && doc.includes('Gener8') && doc.includes('profitability UNKNOWN'));
finish(report());
