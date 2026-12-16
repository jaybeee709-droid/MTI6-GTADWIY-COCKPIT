// Wave 42 — earning-next audit (queue filtered vs built
// walkthroughs #1-#14), API Tier 24 NOT_CONNECTED catalog,
// DEX depth-13 packet. No fetch, no signup, no execution.
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave42-earning-api-dex-depth');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/wave42-earning-api-dex-depth.ts', 'w42');

const audit = m.earningNextAudit();
check('earning catalogue partition exact, no violations', audit.violations.length === 0 && audit.catalogueTotal > 0, audit.violations.join(','));
check('raw queue staleness named: already-built members filtered, display stale flagged',
  audit.staleCatalogueDisplay === true
  && audit.alreadyBuiltInRawQueue.every((id) => m.BUILT_WALKTHROUGH_SUBJECTS.includes(id)));
check('next prep candidate is unbuilt, UNKNOWN profitability, NOT_CONNECTED, canExecute false',
  audit.nextState === 'NEXT_PREP_CANDIDATE_NAMED'
  && !m.BUILT_WALKTHROUGH_SUBJECTS.includes(audit.nextPrepCandidate.id)
  && audit.nextPrepCandidate.profitability === 'UNKNOWN'
  && audit.nextPrepCandidate.liveSeam === 'NOT_CONNECTED'
  && audit.nextPrepCandidate.canExecute === false
  && audit.nextPrepCandidate.blockersBeforeWalkthrough.length >= 3,
  JSON.stringify(audit.nextPrepCandidate));
const walkFiles = readdirSync(path.join(WORKTREE, 'packages/knowledge-data/src'))
  .filter((f) => f.endsWith('-walkthrough.ts'));
const subjects = walkFiles.map((f) => (read(`packages/knowledge-data/src/${f}`)
  .match(/SUBJECT_ID = '([^']+)'/) ?? [])[1]).filter(Boolean);
check('built subjects cover every walkthrough file subject (#2-#14) plus Honeygain #1',
  subjects.length === walkFiles.length
  && subjects.every((s) => m.BUILT_WALKTHROUGH_SUBJECTS.includes(s))
  && m.BUILT_WALKTHROUGH_SUBJECTS.includes('honeygain')
  && m.BUILT_WALKTHROUGH_SUBJECTS.length === subjects.length + 1,
  subjects.join(','));

const t24 = m.tier24Verdict();
check('Tier 24: 6 candidates/seams, all NOT_CONNECTED, health UNMEASURED, no violations',
  t24.candidates === 6 && t24.seams === 6 && t24.allNotConnected
  && t24.healthUnmeasured && t24.violations.length === 0, t24.violations.join(','));
check('Tier 24 preview is derived arithmetic, panel counts untouched by catalog',
  t24.preview.candidates === 6
  && t24.preview.keylessIfTier24WiredAlone === t24.preview.currentKeyless + t24.preview.netNewIfWired
  && t24.preview.currentKeyless === 84 && t24.preview.currentKeyedSeams === 7);
const earlierIds = new Set();
for (let tier = 15; tier <= 23; tier++) {
  const src = read(`packages/knowledge-data/src/api-tier${tier}-candidates.ts`);
  for (const hit of src.matchAll(/cand\('([a-z0-9-]+)'/g)) earlierIds.add(hit[1]);
  for (const hit of src.matchAll(/id: '([a-z0-9-]+)'/g)) earlierIds.add(hit[1]);
}
const t24src = read('packages/knowledge-data/src/api-tier24-candidates.ts');
const t24ids = [...t24src.matchAll(/cand\('([a-z0-9-]+)'/g)].map((x) => x[1]);
check('Tier 24 ids disjoint from Tier 15-23 catalogs, DeepSeek absent, UNVERIFIED pinned',
  t24ids.length === 6 && t24ids.every((id) => !earlierIds.has(id))
  && t24ids.every((id) => !id.includes('deepseek')) && t24src.includes('DeepSeek is\n// excluded') && t24src.includes('NOT_CHECKED_THIS_WAVE')
  && t24src.includes('KEY STORED is not'));

const dex = m.dexIntelDepth13Packet();
check('DEX depth-13: DISABLED everywhere, depth11 carried whole, flips 0, no violations',
  dex.execution === 'DISABLED' && dex.canExecute === false
  && dex.signing === 'DISABLED' && dex.broadcast === 'DISABLED' && dex.workers === 0
  && dex.depth11State === 'PRESENT_IN_BASE_3F35E5F_CARRIED_WHOLE'
  && dex.depth11Depth12AgreeOnFlips === true
  && dex.parkedFlipsFlagged.flipsApplied === 0
  && dex.violations.length === 0 && dex.canExecuteProofs > 0,
  dex.violations.join(','));
check('DEX depth-13 absent input is NO_LADDER/NO_INPUT, never zero-filled',
  dex.depth12.quoteEvidenceState === 'NO_LADDER_SUPPLIED'
  && dex.depth12.liquidityRiskState === 'NO_INPUT_SUPPLIED'
  && dex.depth12.quote12 === null);
check('wave42 combined violations empty', m.wave42Violations().length === 0, m.wave42Violations().join(','));
check('module pure, execution DISABLED, wallet CAN_EXECUTE false, no fetch',
  !/from 'node:|fetch\(|process\.env/.test(read('src/wave42-earning-api-dex-depth.ts'))
  && m.WAVE42_EXECUTION === 'DISABLED'
  && read('src/wallet-pipeline.ts').includes('export const CAN_EXECUTE = false as const')
  && fetchCalls === 0);
const doc = read('docs/WAVE42-EARNING-API-TIER24-DEX13-2026-12-16.md');
check('doc: base, DISABLED, NOT_CONNECTED, flips flagged only named',
  doc.includes('3f35e5f') && doc.includes('Execution **DISABLED**')
  && doc.includes('NOT_CONNECTED') && doc.includes('flipsApplied: 0')
  && doc.includes('profitability UNKNOWN'));
finish(report());
