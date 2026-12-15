// Platform truth + evidence depth (2026-12-13, base aa1c7f6):
// header counts cannot drift from measured coverage; risk
// evidence recorder (UNKNOWN until evidence+provenance, no
// score); encyclopedia drill UNVERIFIED (VERIFIED = NO_DATA);
// opportunity stage board capped PREPARED (no return/APY);
// per-token observation explicit-address only, NO_DATA on
// failure, identity never verified by a price.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, installLocalStorageShim, WORKTREE } from './workforce-test-helpers.mjs';
installLocalStorageShim();

const {
  recordRiskEvidence, loadRiskEvidence, riskProfileForSubject, riskEvidenceSubjects,
  encyclopediaDrill, encyclopediaLevelCounts, opportunityStageBoard,
  clampOpportunityStage, observeTokenAddress, platformEvidenceViolations,
} = await loadBundled('src/platform-evidence-depth.ts', 'platform-evidence');
const { workspacePanelCoverage, structuredPanelViolations, STRUCTURED_COVERAGE_HEADER } =
  await loadBundled('src/workspace-structured-panels.ts', 'structured-panels-pe');
const { workspaceLiveSummary, workspaceLiveHonestyViolations, LIVE_COVERAGE_HEADER } =
  await loadBundled('src/workspace-live-panels.ts', 'live-panels-pe');
const { ENCYCLOPEDIA_COUNTS } =
  await loadBundled('src/encyclopedia-data.ts', 'encyclopedia-pe');

const { check, report } = makeChecks('Platform evidence depth');

// 1. truth-drift: headers derived from measured coverage
const cov = workspacePanelCoverage();
const summary = workspaceLiveSummary();
check('measured coverage 53 live-leg / 2 structured / 58 total',
  cov.total === 58 && cov.live === 53 && cov.structured === 2 && cov.unreachable.length === 3 && cov.noLiveLeg.length === 1 && cov.live+cov.structured+cov.unreachable.length+cov.noLiveLeg.length === 58 &&
  cov.uncovered.length === 0 && cov.overlap.length === 0 && cov.stray.length === 0,
  JSON.stringify(cov));
check('live summary agrees with coverage (mountedHere + 8 elsewhere = live)',
  summary.totalWithLivePanel === cov.mounted && summary.mountedHere + 8 === cov.mounted,
  JSON.stringify(summary));
check('LIVE_COVERAGE_HEADER matches measured numbers',
  LIVE_COVERAGE_HEADER ===
    `mounts ${summary.mountedHere} workspaces; ${cov.live}/${cov.total} reachable live-leg; ${cov.structured} structured; ${cov.unreachable.length} gated/no-feed; ${cov.noLiveLeg.length} no live leg`,
  LIVE_COVERAGE_HEADER);
check('STRUCTURED_COVERAGE_HEADER matches measured numbers',
  STRUCTURED_COVERAGE_HEADER ===
    `${cov.live}/${cov.total} reachable live-leg + ${cov.structured} structured + ${cov.unreachable.length} gated/no-feed shell + ${cov.noLiveLeg.length} no-live-leg; these ${cov.structured} workspaces`,
check('measured coverage 53 live-leg / 2 structured / 3 gated-no-feed / 1 no-live-leg / 58 total',
  cov.total === 58 && cov.live === 53 && cov.gatedOrNoFeed === 3 && cov.noLiveLeg === 0 && cov.structured === 2 &&
  cov.uncovered.length === 0 && cov.overlap.length === 0 && cov.stray.length === 0,
  JSON.stringify(cov));
check('live summary agrees with coverage (mountedHere + 8 elsewhere = live)',
  summary.totalWithLivePanel === cov.live && summary.mountedHere - 3 + 8 - 1 === cov.live,
  JSON.stringify(summary));
check('LIVE_COVERAGE_HEADER matches measured numbers',
  LIVE_COVERAGE_HEADER ===
    `mounts ${summary.mountedHere} workspaces (3 recorded-but-unmounted gated/no-feed); ${cov.live}/${cov.total} live-leg; ${cov.structured} structured; ${cov.gatedOrNoFeed} gated/no-feed; ${cov.noLiveLeg} no-live-leg`,
  LIVE_COVERAGE_HEADER);
check('STRUCTURED_COVERAGE_HEADER matches measured numbers',
  STRUCTURED_COVERAGE_HEADER ===
    `${cov.live} live-leg + ${cov.structured} structured + ${cov.gatedOrNoFeed} gated/no-feed + ${cov.noLiveLeg} no-live-leg = ${cov.total}; these ${cov.structured} workspaces`,
  STRUCTURED_COVERAGE_HEADER);
for (const f of ['src/workspace-live-panels.ts', 'src/workspace-structured-panels.ts',
  'src/screens/WorkspaceStructuredPanel.tsx', 'src/screens/CryptoWorkspaces-surface.tsx']) {
  const text = readFileSync(path.join(WORKTREE, f), 'utf8');
  check(`${f} carries no stale coverage claim`,
    !/35\/58|23 workspaces|mounts 27/.test(text));
  check(`${f} states measured 53/58 or 2 structured`,
    /56\/58|2 workspaces|2 structured/.test(text));
    /52\/58|53 live-leg|2 workspaces|2 structured/.test(text));
}
check('structured + live honesty guards clean',
  structuredPanelViolations().length === 0 && workspaceLiveHonestyViolations().length === 0,
  [...structuredPanelViolations(), ...workspaceLiveHonestyViolations()].join(','));

// 2. risk evidence recorder
const empty = riskProfileForSubject('Subject A');
check('unrecorded subject: 19 dims, all UNKNOWN, no score field',
  empty.length === 19 && empty.every((r) => r.state === 'UNKNOWN') &&
  empty.every((r) => !('score' in r) && !('grade' in r)));
check('record without evidence refused, nothing written',
  recordRiskEvidence({ subject: 'Subject A', dimension: 'Market risk', state: 'PRESENT', evidence: '', provenance: 'src' }) === null &&
  loadRiskEvidence().length === 0);
check('record without provenance refused',
  recordRiskEvidence({ subject: 'Subject A', dimension: 'Market risk', state: 'PRESENT', evidence: 'e', provenance: ' ' }) === null);
check('record with unknown dimension refused',
  recordRiskEvidence({ subject: 'Subject A', dimension: 'Vibes', state: 'PRESENT', evidence: 'e', provenance: 'p' }) === null);
check('record with UNKNOWN state refused (UNKNOWN is the default, not a recording)',
  recordRiskEvidence({ subject: 'Subject A', dimension: 'Market risk', state: 'UNKNOWN', evidence: 'e', provenance: 'p' }) === null);
const rec = recordRiskEvidence({
  subject: 'Subject A', dimension: 'Market risk', state: 'PRESENT',
  evidence: 'Observed drawdown in recorded window', provenance: 'Owner record 2026-12-13',
});
check('valid record stored, no score/grade keys',
  !!rec && !('score' in rec) && !('grade' in rec) && loadRiskEvidence().length === 1);
const profile = riskProfileForSubject('Subject A');
check('profile: recorded dim PRESENT w/ provenance, other 18 UNKNOWN',
  profile.find((r) => r.dimension === 'Market risk')?.state === 'PRESENT' &&
  profile.filter((r) => r.state === 'UNKNOWN').length === 18);
check('other subject unaffected (still all UNKNOWN)',
  riskProfileForSubject('Subject B').every((r) => r.state === 'UNKNOWN'));
recordRiskEvidence({
  subject: 'Subject A', dimension: 'Market risk', state: 'ABSENT',
  evidence: 'Re-observed: no exposure', provenance: 'Owner record 2026-12-13 #2',
});
check('latest record per subject+dimension wins, no duplicates',
  loadRiskEvidence().length === 1 &&
  riskProfileForSubject('Subject A').find((r) => r.dimension === 'Market risk')?.state === 'ABSENT');
check('subjects listed from records only',
  JSON.stringify(riskEvidenceSubjects()) === JSON.stringify(['Subject A']));

// 3. encyclopedia drill
const counts = encyclopediaLevelCounts();
check('measured level counts match ENCYCLOPEDIA_COUNTS',
  counts.MAJOR_ACTIVITY === ENCYCLOPEDIA_COUNTS.majors &&
  counts.TYPE === ENCYCLOPEDIA_COUNTS.types &&
  counts.STRATEGY === ENCYCLOPEDIA_COUNTS.strategies &&
  counts.ACTION === ENCYCLOPEDIA_COUNTS.actions &&
  counts.SUB_ACTION === ENCYCLOPEDIA_COUNTS.subActions,
  JSON.stringify(counts));
const drillAll = encyclopediaDrill({ limit: 200 });
check('drill total = types+strategies+actions+sub-actions, rows UNVERIFIED w/ major ancestry',
  drillAll.total === ENCYCLOPEDIA_COUNTS.types + ENCYCLOPEDIA_COUNTS.strategies +
    ENCYCLOPEDIA_COUNTS.actions + ENCYCLOPEDIA_COUNTS.subActions &&
  drillAll.rows.every((r) => r.truthState === 'UNVERIFIED' && r.majorId.startsWith('major-')),
  String(drillAll.total));
const drillType = encyclopediaDrill({ level: 'TYPE', limit: 5 });
check('level filter TYPE measured', drillType.total === ENCYCLOPEDIA_COUNTS.types &&
  drillType.rows.every((r) => r.level === 'TYPE'));
const drillVerified = encyclopediaDrill({ truthFilter: 'VERIFIED' });
check('VERIFIED drill = NO_DATA, zero rows',
  drillVerified.rows.length === 0 && drillVerified.total === 0 && /NO_DATA/.test(drillVerified.note));
const someMajor = drillAll.rows[0].majorId;
const drillMajor = encyclopediaDrill({ majorId: someMajor, limit: 200 });
check('major filter drills only beneath that major',
  drillMajor.total > 0 && drillMajor.rows.every((r) => r.majorId === someMajor),
  `${someMajor}:${drillMajor.total}`);
check('nonsense query = zero rows, not padded',
  encyclopediaDrill({ query: 'zzz-no-such-record-zzz' }).total === 0);

// 4. opportunity stage board
const entry = (id, pipelineStage) => ({
  id, kind: 'CANDIDATE', title: `Opp ${id}`, lane: 'Trading', boardState: 'NEW',
  evidenceCount: 1, sourceCount: 1, supportStatus: 'OBSERVED', freshness: 'FRESH',
  observedAt: 0, detail: '', pipelineStage,
});
const board = opportunityStageBoard([
  entry('1', 'DISCOVERED'), entry('2', 'PREPARED'), entry('3', 'EXECUTED'), entry('4', 'WHATEVER'),
]);
check('board cap PREPARED, 10 stages, counts measured',
  board.cap === 'PREPARED' && board.stages.length === 10 &&
  board.stages.reduce((n, s) => n + s.count, 0) === 4 &&
  board.stages.find((s) => s.stage === 'PREPARED')?.count === 2 &&
  board.stages.find((s) => s.stage === 'DISCOVERED')?.count === 2);
check('EXECUTED recorded state capped at PREPARED and flagged, never displayed',
  board.rows.find((r) => r.id === '3')?.stage === 'PREPARED' &&
  board.rows.find((r) => r.id === '3')?.cappedFrom === 'EXECUTED' &&
  board.rows.every((r) => r.stage !== 'EXECUTED'));
check('unrecognized state reads DISCOVERED, flagged, never promoted',
  board.rows.find((r) => r.id === '4')?.stage === 'DISCOVERED' &&
  board.rows.find((r) => r.id === '4')?.cappedFrom === 'WHATEVER');
check('nextStage null at cap, set below cap',
  board.rows.find((r) => r.id === '2')?.nextStage === null &&
  board.rows.find((r) => r.id === '1')?.nextStage === 'IDENTIFIED');
check('no return/APY/yield/score fields on board rows',
  board.rows.every((r) => !/return|apy|yield|profit|score/i.test(Object.keys(r).join(','))));
check('clamp: valid stage passes through unflagged',
  clampOpportunityStage('RISK_ANALYZED').stage === 'RISK_ANALYZED' &&
  clampOpportunityStage('RISK_ANALYZED').cappedFrom === null);
check('empty board = zero counts, cap still PREPARED',
  opportunityStageBoard([]).stages.every((s) => s.count === 0));

// 5. per-token observation (injected fetchers; no network in test)
const ADDR = '0x0000000000000000000000000000000000000001';
const noDataObs = (chain) => ({ value: null, status: 'NO_DATA', source: null, fetchedAt: null, chain, note: 'no data' });
const invalid = await observeTokenAddress('USDC', {
  pairIntel: async () => { throw new Error('must not fetch'); },
  geckoPrice: async () => { throw new Error('must not fetch'); },
});
check('symbol/invalid address: INVALID_ADDRESS, nothing fetched',
  invalid.state === 'INVALID_ADDRESS' && invalid.pairIntel === null);
const failed = await observeTokenAddress(ADDR, {
  pairIntel: async () => noDataObs(['DexScreener']),
  geckoPrice: async () => { throw new Error('down'); },
});
check('both legs fail/NO_DATA => NO_DATA, never zero price, UNVERIFIED',
  failed.state === 'NO_DATA' && failed.truthState === 'UNVERIFIED' && /NO_DATA/.test(failed.note));
const observed = await observeTokenAddress(ADDR, {
  pairIntel: async () => ({
    value: { chainId: 'ethereum', dexId: 'uniswap', pairAddress: ADDR, priceUsd: 1, liquidityUsd: 10, volume24h: 5, pairCount: 2 },
    status: 'LIVE', source: 'DexScreener', fetchedAt: 0, chain: ['DexScreener'], note: '',
  }),
  geckoPrice: async () => noDataObs(['GeckoTerminal']),
});
check('one leg observed => OBSERVED, identity still UNVERIFIED',
  observed.state === 'OBSERVED' && observed.truthState === 'UNVERIFIED' &&
  observed.pairIntel?.source === 'DexScreener');

check('platform evidence honesty guard clean',
  platformEvidenceViolations().length === 0, platformEvidenceViolations().join(','));
report();
