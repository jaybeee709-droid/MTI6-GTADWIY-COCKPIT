/* Lane F — Angel QA + area streaming tests (Dec 30, 2026,
 * base 57df5d8). Plain node, no install, no network: fetch
 * tripwire; esbuild bundle when node_modules exists (CI),
 * direct .ts import otherwise. Counts parts=sum everywhere. */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

let fetches = 0;
globalThis.fetch = () => { fetches++; throw new Error('TRIPWIRE'); };
const { check, report } = makeChecks('angel-qa-streaming');
const worktree = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const m = existsSync(path.join(worktree, 'node_modules', '.bin', 'esbuild'))
  ? await loadBundled('src/angel-qa-streaming.ts', 'angel-qa-streaming')
  : await import(pathToFileURL(path.join(worktree, 'src/angel-qa-streaming.ts')).href);
const src = readFileSync(path.join(worktree, 'src/angel-qa-streaming.ts'), 'utf8');
const sum = (o) => Object.values(o).reduce((s, v) => s + v, 0);

/* truth + census */
check('validator clean', m.angelQaStreamingProblems().length === 0,
  m.angelQaStreamingProblems().join(';'));
check('canExecute false + loader NOT_CONNECTED',
  m.ANGEL_QA_STREAMING_CAN_EXECUTE === false
  && m.ANGEL_QA_STREAMING_TRUTH.loaderWiring === 'NOT_CONNECTED'
  && m.ANGEL_QA_STREAMING_TRUTH.grantsToolsOrPermissions === false);
const c = m.angelQaStreamingCensus();
check('census 7 angels/beats, 5 kinds, 9 appearance, 6 rationale, 4 zones/tiers',
  c.angels === 7 && c.beats === 7 && c.checkKinds === 5
  && c.appearanceChecks === 9 && c.rationalePrinciples === 6
  && c.streamZones === 4 && c.lodTiers === 4 && c.tierBudgets === 4,
  JSON.stringify(c));
check('cache split parts sum to 100', c.cacheSplitPctSum === 100);
check('rationale answers smart=yes with failure+guard each',
  m.STREAMING_RATIONALE.every((p) => p.whySmart && p.failureWithoutIt && p.guard)
  && src.includes('is area streaming smart?" YES'));
check('beats are the 7 registry Angels, Raphael teal + no-wings checks present',
  m.ANGEL_QA_BEATS.map((b) => b.name).join(',')
    === 'MICHAEL,GABRIEL,RAPHAEL,URIEL,RAGUEL,SARIEL,REMIEL'
  && m.APPEARANCE_CHECKS.some((a) => a.id === 'no-wings')
  && m.APPEARANCE_CHECKS.some((a) => a.id === 'raphael-teal')
  && m.APPEARANCE_CHECKS.some((a) => a.id === 'chest-core'));

/* zones / cells / LOD tiers */
check('zoneForRing 0/1/2/3+invalid',
  m.zoneForRing(0) === 'CURRENT' && m.zoneForRing(1) === 'NEIGHBOR'
  && m.zoneForRing(2) === 'FAR' && m.zoneForRing(3) === 'UNLOADED'
  && m.zoneForRing(-1) === 'UNLOADED' && m.zoneForRing(NaN) === 'UNLOADED');
check('neighbor ring1 = 8 cells, ring2 = 16 cells',
  m.neighborCells(0, 0, 1).length === 8 && m.neighborCells(0, 0, 2).length === 16);
check('stream tiers CURRENT LOD0 full / NEIGHBOR LOD1 half / FAR LOD3 5% / UNLOADED none',
  m.streamTierFor('CURRENT').lod === 'LOD0' && m.streamTierFor('CURRENT').costFraction === 1
  && m.streamTierFor('NEIGHBOR').lod === 'LOD1' && m.streamTierFor('NEIGHBOR').costFraction === 0.5
  && m.streamTierFor('FAR').lod === 'LOD3' && m.streamTierFor('FAR').costFraction === 0.05
  && m.streamTierFor('UNLOADED').lod === null);

/* cache budget */
for (const [tier, total] of [['LOW', 48], ['MEDIUM', 96], ['HIGH', 144], ['ULTRA', 192]]) {
  const p = m.cacheBudgetPlan(tier);
  check(`cache ${tier} slices sum to ${total}MB (<=192 cap)`,
    p.totalMb === total && Math.abs(p.slicesSumMb - total) < 1e-9
    && p.slicesMb.CURRENT > p.slicesMb.NEIGHBOR
    && p.slicesMb.NEIGHBOR > p.slicesMb.FAR);
}
check('unknown tier floors to LOW; save-data concurrency 1',
  m.cacheBudgetPlan(null).tier === 'LOW'
  && m.cacheBudgetPlan('ULTRA', true).prefetchConcurrency === 1
  && m.cacheBudgetPlan('ULTRA').prefetchConcurrency === 4);

/* area streaming plan: 1 current + 8 neighbor + 4 far + 1 beyond + 1 unknown */
const areas = [
  { id: 'home', cellX: 0, cellY: 0, fullSizeMb: 20 },
  ...m.neighborCells(0, 0, 1).map((cell, i) => ({
    id: `n${i}`, cellX: cell.x, cellY: cell.y, fullSizeMb: 10,
  })),
  { id: 'far-e', cellX: 2, cellY: 0, fullSizeMb: 40 },
  { id: 'far-w', cellX: -2, cellY: 0, fullSizeMb: 40 },
  { id: 'far-n', cellX: 0, cellY: 2, fullSizeMb: 40 },
  { id: 'far-s', cellX: 0, cellY: -2, fullSizeMb: 40 },
  { id: 'beyond', cellX: 5, cellY: 5, fullSizeMb: 40 },
  { id: 'mystery', cellX: 1, cellY: 2, fullSizeMb: null },
];
const plan = m.planAreaStreaming({
  currentCellX: 0, currentCellY: 0, heading: { dx: 1, dy: 0 }, tier: 'HIGH', areas,
});
check('plan counts parts=sum (zone + state = total 15)',
  plan.counts.total === 15 && sum(plan.counts.byZone) === 15
  && sum(plan.counts.byState) === 15, JSON.stringify(plan.counts));
check('plan zones 1 current / 8 neighbor / 5 far / 1 unloaded',
  plan.counts.byZone.CURRENT === 1 && plan.counts.byZone.NEIGHBOR === 8
  && plan.counts.byZone.FAR === 5 && plan.counts.byZone.UNLOADED === 1);
check('current FULL first priority; heading neighbor prefetched before opposite',
  plan.assignments[0].areaId === 'home' && plan.assignments[0].state === 'FULL'
  && plan.assignments[0].priority === 1
  && plan.assignments.find((a) => a.zone === 'NEIGHBOR').state === 'PREFETCH');
check('far SUMMARY at 5% cost; beyond UNLOADED 0MB; unknown deferred null never 0',
  plan.assignments.find((a) => a.areaId === 'far-e').state === 'SUMMARY'
  && plan.assignments.find((a) => a.areaId === 'far-e').budgetedMb === 2
  && plan.assignments.find((a) => a.areaId === 'beyond').state === 'UNLOADED'
  && plan.assignments.find((a) => a.areaId === 'mystery').state === 'DEFERRED_BUDGET'
  && plan.assignments.find((a) => a.areaId === 'mystery').budgetedMb === null
  && plan.unknownSizeCount === 1);
check('known budgeted = 20 + 8*5 + 4*2 = 68MB, loader NOT_CONNECTED',
  plan.knownBudgetedMb === 68 && plan.loaderWiring === 'NOT_CONNECTED'
  && plan.canExecute === false, String(plan.knownBudgetedMb));
const tight = m.planAreaStreaming({
  currentCellX: 0, currentCellY: 0, tier: 'LOW', saveData: true, areas,
});
check('LOW+save-data: far deferred, over-budget named not dropped',
  tight.assignments.filter((a) => a.zone === 'FAR' && a.budgetedMb !== null)
    .every((a) => a.state === 'DEFERRED_BUDGET')
  && sum(tight.counts.byState) === 15);
const huge = m.planAreaStreaming({
  currentCellX: 0, currentCellY: 0, tier: 'LOW',
  areas: [{ id: 'huge', cellX: 0, cellY: 0, fullSizeMb: 500 }],
});
check('oversize current deferred + overBudgetZones names CURRENT',
  huge.assignments[0].state === 'DEFERRED_BUDGET'
  && huge.overBudgetZones.includes('CURRENT'));
check('empty areas = empty plan, counts sum 0',
  m.planAreaStreaming({ currentCellX: 0, currentCellY: 0, areas: [] }).counts.total === 0);

/* eviction */
const ev = m.planEvictions([
  { areaId: 'cur', zone: 'CURRENT', sizeMb: 50, lastUsedAt: 1 },
  { areaId: 'far-old', zone: 'FAR', sizeMb: 30, lastUsedAt: 1 },
  { areaId: 'far-new', zone: 'FAR', sizeMb: 30, lastUsedAt: 9 },
  { areaId: 'nb', zone: 'NEIGHBOR', sizeMb: 30, lastUsedAt: 1 },
], 80);
check('eviction far-oldest first, current never evicted, parts sum',
  ev.evict.join(',') === 'far-old,far-new' && ev.keep.includes('cur')
  && ev.evict.length + ev.keep.length === 4 && ev.remainingMb === 80
  && ev.stillOverBudget === false, JSON.stringify(ev));
check('eviction still-over when current alone exceeds budget',
  m.planEvictions([{ areaId: 'cur', zone: 'CURRENT', sizeMb: 500, lastUsedAt: 1 }], 48)
    .stillOverBudget === true);

/* LOD hysteresis + pop-in guard */
check('hysteresis holds LOD0 inside 250m*1.15, demotes beyond, promotes at edge',
  m.lodWithHysteresis('LOD0', 280).lod === 'LOD0'
  && m.lodWithHysteresis('LOD0', 300).lod === 'LOD1'
  && m.lodWithHysteresis('LOD2', 200).lod === 'LOD0'
  && m.lodWithHysteresis('LOD0', null).known === false);
check('pop-in: summary holds while loading; blank blocked; dwell floor; preloaded allows',
  m.popInGuard({ fullReady: false, summaryShowing: true, summaryDwellMs: 900, enteringCurrent: true }).verdict === 'HOLD_SUMMARY'
  && m.popInGuard({ fullReady: false, summaryShowing: false, summaryDwellMs: 0, enteringCurrent: true }).verdict === 'BLOCK_POP_IN'
  && m.popInGuard({ fullReady: true, summaryShowing: true, summaryDwellMs: 100, enteringCurrent: true }).verdict === 'HOLD_SUMMARY'
  && m.popInGuard({ fullReady: true, summaryShowing: false, summaryDwellMs: 0, enteringCurrent: true, preloadedBeforeEntry: true }).verdict === 'ALLOW_REVEAL'
  && m.popInGuard({ fullReady: true, summaryShowing: false, summaryDwellMs: 0, enteringCurrent: true }).verdict === 'BLOCK_POP_IN'
  && m.popInGuard({ fullReady: true, summaryShowing: true, summaryDwellMs: 500, enteringCurrent: true }).verdict === 'ALLOW_REVEAL');

/* Angel QA assignments */
const qa = m.planAngelQaAssignments(areas.slice(0, 14), 0, 0);
check('QA assignments 14 areas x 5 kinds = 70, parts=sum kind/angel/zone',
  qa.counts.total === 70 && sum(qa.counts.byKind) === 70
  && sum(qa.counts.byAngel) === 70 && sum(qa.counts.byZone) === 70
  && qa.areasCovered === 14, JSON.stringify(qa.counts));
check('QA each kind 14, angel load balanced within 1, all PLANNED_NOT_ACTIVATED/RQ5',
  Object.values(qa.counts.byKind).every((v) => v === 14)
  && Math.max(...Object.values(qa.counts.byAngel))
    - Math.min(...Object.values(qa.counts.byAngel)) <= 1
  && qa.assignments.every((a) => a.state === 'PLANNED_NOT_ACTIVATED'
    && a.activationGate === 'OWNER_RULING_RQ5'));
check('QA duplicate area reported uncovered, not double-assigned',
  m.planAngelQaAssignments([areas[0], areas[0]], 0, 0).uncoveredAreaIds.join() === 'home'
  && m.planAngelQaAssignments([areas[0], areas[0]], 0, 0).counts.total === 5);
check('QA empty areas = 0 assignments', m.planAngelQaAssignments([], 0, 0).counts.total === 0);

/* verification records honesty */
const evd = { kind: 'SCREENSHOT', ref: 'qa/home.png', recordedAt: '2026-12-30T00:00:00Z' };
const rec = (over) => ({
  id: 'r1', angelId: 'angel-michael', areaId: 'home', kind: 'APPEARANCE',
  state: 'PASS', evidence: evd, ...over,
});
check('record PASS with dated evidence valid',
  m.evaluateQaRecord(rec({})).effectiveState === 'PASS'
  && m.evaluateQaRecord(rec({})).valid === true);
check('record PASS without evidence -> UNMEASURED, invalid',
  m.evaluateQaRecord(rec({ evidence: null })).effectiveState === 'UNMEASURED'
  && m.evaluateQaRecord(rec({ evidence: null })).valid === false);
check('record derived FAIL overrides claimed PASS (texture/pop-in/lod/appearance/spawn)',
  m.evaluateQaRecord(rec({ kind: 'TEXTURE', texturePx: 4096, tier: 'LOW' })).effectiveState === 'FAIL'
  && m.evaluateQaRecord(rec({ kind: 'POP_IN', popInObserved: true })).effectiveState === 'FAIL'
  && m.evaluateQaRecord(rec({ kind: 'LOD', observedLod: 'LOD3', expectedLod: 'LOD0' })).effectiveState === 'FAIL'
  && m.evaluateQaRecord(rec({ failedAppearanceCheckIds: ['no-wings'] })).effectiveState === 'FAIL'
  && m.evaluateQaRecord(rec({ kind: 'SPAWN', spawnAreaFullLoaded: false })).effectiveState === 'FAIL');
check('record unknown Angel invalid; finer-than-expected LOD passes',
  m.evaluateQaRecord(rec({ angelId: 'angel-nobody' })).valid === false
  && m.evaluateQaRecord(rec({ kind: 'LOD', observedLod: 'LOD0', expectedLod: 'LOD1' })).effectiveState === 'PASS');
const records = [
  rec({ id: 'a' }),
  rec({ id: 'b', kind: 'LOD', state: 'FAIL', note: 'coarse at street' }),
  rec({ id: 'c', kind: 'TEXTURE', state: 'BLOCKED', evidence: null, note: 'no renderer yet' }),
  rec({ id: 'd', kind: 'POP_IN', state: 'UNMEASURED', evidence: null }),
  rec({ id: 'e', kind: 'SPAWN', evidence: null }),
];
const qs = m.summarizeQaRecords(records);
check('summary parts=sum state/kind/angel = 5; invalid PASS counted UNMEASURED',
  qs.total === 5 && sum(qs.byState) === 5 && sum(qs.byKind) === 5
  && sum(qs.byAngel) === 5 && qs.byState.PASS === 1 && qs.byState.UNMEASURED === 2
  && qs.invalidCount === 1 && qs.passRateOfMeasured === 0.5, JSON.stringify(qs));
check('summary empty: pass rate null (UNKNOWN never 0/100)',
  m.summarizeQaRecords([]).passRateOfMeasured === null
  && m.summarizeQaRecords([]).total === 0);

/* coverage */
const fullPass = m.QA_CHECK_KINDS.map((kind, i) => rec({ id: `f${i}`, kind }));
const cov = m.qaCoverage(['home', 'n0', 'far-e'], fullPass);
check('coverage verified/partial/unmeasured parts=sum; empty records verify nothing',
  cov.counts.verified === 1 && cov.counts.unmeasured === 2
  && cov.counts.verified + cov.counts.partial + cov.counts.unmeasured === cov.counts.total
  && m.qaCoverage(['home'], []).counts.verified === 0
  && m.qaCoverage(['home'], []).unmeasuredAreaIds.join() === 'home');

/* source contracts: reuse, no rebuild, no secrets/fetch */
check('source reuses registry + LOD/budgets, no fetch/localStorage/IndexedDB',
  src.includes("from '../packages/knowledge-data/src/angel-registry.ts'")
  && src.includes("from './all-lane-c-photoreal3d.ts'")
  && !src.includes('fetch(') && !src.includes('localStorage')
  && !src.includes('indexedDB'));
check('no network used', fetches === 0);

finish(report());
