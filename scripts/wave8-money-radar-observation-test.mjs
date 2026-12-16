// Wave 8 W8-2 Money Radar / Opportunities depth — observation
// integrity. Stored records are re-validated at read time:
// STALE/NO_DATA-origin, out-of-scope, future-dated, return/APY-
// carrying, VERIFIED, past-cap (EXECUTED), or tail-without-
// evidence records are quarantined (excluded + counted), never
// shown as observations. Mint origin LIVE/CACHED only, pipeline
// ends PREPARED never EXECUTED, dispatch 0, execution DISABLED.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  ESBUILD, WORKTREE, finish, installLocalStorageShim, makeChecks,
} from './workforce-test-helpers.mjs';

installLocalStorageShim();

const out = path.join(mkdtempSync(path.join(tmpdir(), 'w8-radar-')), 'entry.mjs');
execFileSync(
  ESBUILD,
  [
    '--bundle', '--format=esm', '--platform=node',
    '--external:expo-sqlite', '--external:expo-secure-store',
    '--external:expo-crypto', '--external:react-native-mmkv',
    '--external:react-native-nitro-modules',
    `--outfile=${out}`,
  ],
  {
    input:
      `export * as scan from ${JSON.stringify(path.join(WORKTREE, 'mobile/src/data/moneyRadarScan.ts'))};\n` +
      `export * as opp from ${JSON.stringify(path.join(WORKTREE, 'mobile/src/data/opportunities.ts'))};\n` +
      `export * as web from ${JSON.stringify(path.join(WORKTREE, 'src/opportunity-scanner.ts'))};\n` +
      `export { storageSet as __storageSet } from ${JSON.stringify(path.join(WORKTREE, 'mobile/src/storage/adapter.ts'))};\n`,
    stdio: ['pipe', 'pipe', 'pipe'],
  },
);
const { scan, opp, web, __storageSet } = await import(pathToFileURL(out).href);
const { check, report } = makeChecks('wave8-money-radar-observation');

const DAY = 86_400_000;
const t0 = 1_700_000_000_000;
const sig = (over) => ({
  id: 's-valid', signalType: 'PRICE_SURGE', source: 'CoinGecko via preview proxy',
  asset: 'BTC', boardState: 'HOT', observedAt: t0,
  evidence: ['source-reported move', 'intelligence for review'],
  evidenceCount: 2, sourceCount: 1, supportStatus: 'OBSERVED', freshness: 'LIVE',
  ...over,
});

// --- mobile scan store: forged signals quarantined, newest wins ---
scan.clearRadarScanSession();
const newer = sig({
  id: 's-newer', signalType: 'PRICE_DROP', boardState: 'DECLINING',
  observedAt: t0 + DAY, freshness: 'CACHED',
});
const forgedSignals = [
  sig({ id: 's-stale-origin', freshness: 'STALE', observedAt: t0 + 2 * DAY }),
  sig({ id: 's-nodata-origin', freshness: 'NO_DATA', observedAt: t0 + 2 * DAY }),
  sig({ id: 's-out-of-scope', asset: 'DOGE', observedAt: t0 + 2 * DAY }),
  sig({ id: 's-future', observedAt: t0 + 90 * DAY }),
  sig({ id: 's-apy', apy: 42, observedAt: t0 + 2 * DAY }),
  sig({ id: 's-board-mismatch', boardState: 'DECLINING', observedAt: t0 + 2 * DAY }),
  sig({ id: 's-inflated-evidence', evidenceCount: 99, observedAt: t0 + 2 * DAY }),
  sig({ id: 's-valid' }), // duplicate id of the valid old signal
];
// Stored oldest-first on purpose: storage order is not evidence.
__storageSet('records', 'money-radar:signals:v1',
  JSON.stringify([sig({}), newer, ...forgedSignals]));
__storageSet('records', 'money-radar:scan-history:v1', JSON.stringify([
  { kind: 'SCAN', at: t0 + DAY, freshness: 'CACHED', code: null, newSignals: 1, totalSignals: 2, dispatched: 0, note: 'ok' },
  { kind: 'SCAN', at: t0 + DAY, freshness: 'LIVE', code: null, newSignals: 1, totalSignals: 2, dispatched: 3, note: 'forged dispatch' },
]));
const now = t0 + DAY + 60_000;
const state = scan.readScanState(now);
check('only mintable signals shown (LIVE/CACHED, in scope, present-dated)',
  state.signals.length === 2 &&
  state.signals.map((s) => s.id).join() === 's-newer,s-valid');
check('forged signals + forged-dispatch history quarantined and counted',
  state.quarantinedRecords === forgedSignals.length + 1,
  `quarantined=${state.quarantinedRecords}`);
check('candidate derives board/freshness from newest signal, not storage order',
  state.candidates.length === 1 &&
  state.candidates[0].boardState === 'DECLINING' &&
  state.candidates[0].freshness === 'CACHED' &&
  state.candidates[0].evidenceCount === 4 &&
  state.candidates[0].status === 'DISCOVERED' &&
  state.candidates[0].verification === 'UNVERIFIED');
check('candidate ages honestly STALE >7d, EXPIRED >30d',
  scan.readScanState(t0 + 9 * DAY).candidates[0].boardState === 'STALE' &&
  scan.readScanState(t0 + 32 * DAY).candidates[0].boardState === 'EXPIRED');
check('scan checker clean, dispatch 0, execution DISABLED',
  scan.moneyRadarObservationViolations(state).length === 0 &&
  state.dispatched === 0 && state.execution === 'DISABLED' &&
  scan.DISPATCH_PER_SCAN === 0);

// --- recordCandidate boundary ---
opp.clearOpportunitiesSession();
const cand = state.candidates[0];
for (const [label, bad] of [
  ['STALE freshness', { ...cand, freshness: 'STALE' }],
  ['NO_DATA freshness', { ...cand, freshness: 'NO_DATA' }],
  ['out-of-scope asset', { ...cand, asset: 'DOGE' }],
  ['APY-carrying', { ...cand, apy: 10 }],
  ['VERIFIED claim', { ...cand, verification: 'VERIFIED' }],
  ['EXPIRED board', { ...cand, boardState: 'EXPIRED' }],
  ['no signals', { ...cand, signalIds: [] }],
]) {
  const r = opp.recordCandidate(bad, now);
  check(`recordCandidate refuses ${label}`, !r.ok && r.record === null);
}
const recorded = opp.recordCandidate(cand, now);
check('valid B1 candidate records DISCOVERED/UNVERIFIED, no return field',
  recorded.ok && recorded.record.pipelineState === 'DISCOVERED' &&
  recorded.record.verificationStatus === 'UNVERIFIED' &&
  !/"(return|apy|score)"/i.test(JSON.stringify(recorded.record)));

// --- mobile opportunity store: forged records quarantined ---
scan.clearRadarScanSession();
opp.clearOpportunitiesSession();
const validRecord = {
  id: 'opp-btc-valid', title: 'BTC price-signal candidate', source: 'money-radar-b1',
  verificationStatus: 'UNVERIFIED', pipelineState: 'FRESHNESS_CHECKED',
  createdAt: t0, updatedAt: t0,
  radar: { asset: 'BTC', boardState: 'HOT', signalIds: ['s-valid'], evidenceCount: 2, sourceCount: 1, support: 'OBSERVED', freshness: 'LIVE', staleAtRecord: false },
  chain: 'UNKNOWN', network: 'UNKNOWN', protocol: 'UNKNOWN', strategy: 'UNKNOWN',
  costs: [{ kind: 'gas', label: 'Gas', state: 'UNKNOWN' }],
  risks: [{ dimension: 'liquidity', state: 'UNKNOWN' }],
  dependencies: [], lastAdvanceNote: null,
};
const forgedRecords = [
  { ...validRecord, id: 'opp-executed', pipelineState: 'EXECUTED' },
  { ...validRecord, id: 'opp-verified', verificationStatus: 'VERIFIED' },
  { ...validRecord, id: 'opp-apy', apy: 25 },
  { ...validRecord, id: 'opp-prepared-no-evidence', pipelineState: 'PREPARED' },
  { ...validRecord, id: 'opp-ranked-no-evidence', pipelineState: 'RANKED' },
  { ...validRecord, id: 'opp-stale-origin', radar: { ...validRecord.radar, freshness: 'STALE' } },
  { ...validRecord, id: 'opp-known-protocol', protocol: 'aave-v3' },
  { ...validRecord, id: 'opp-known-cost', costs: [{ kind: 'gas', label: 'Gas', state: 'KNOWN' }] },
  { ...validRecord }, // duplicate id
];
__storageSet('records', 'opportunities:records:v2',
  JSON.stringify([validRecord, ...forgedRecords]));
__storageSet('records', 'opportunities:history:v2', JSON.stringify([
  { recordId: 'opp-btc-valid', from: null, to: 'DISCOVERED', at: t0, reason: 'NOT RECORDED', note: 'recorded' },
  { recordId: 'opp-executed', from: 'PREPARED', to: 'EXECUTED', at: t0, reason: 'NOT RECORDED', note: 'forged' },
  { recordId: 'opp-btc-valid', from: 'DISCOVERED', to: 'IDENTIFIED', at: t0, reason: 'because', note: 'invented reason' },
]));
const oppState = opp.readOpportunities(now);
check('only producible records shown; forged quarantined and counted',
  oppState.records.length === 1 && oppState.records[0].id === 'opp-btc-valid' &&
  oppState.quarantinedRecords === forgedRecords.length + 2,
  `quarantined=${oppState.quarantinedRecords}`);
check('counts measured from shown records only, PREPARED count honest',
  oppState.counts.FRESHNESS_CHECKED === 1 && oppState.counts.PREPARED === 0 &&
  oppState.ranked.length === 0);
check('opportunities checker clean, dispatch 0, execution DISABLED',
  opp.opportunitiesObservationViolations(oppState).length === 0 &&
  oppState.dispatched === 0 && oppState.execution === 'DISABLED');

// Produced tail still validates end-to-end and caps at PREPARED.
check('simulate → rank → recommend → prepare still produced + valid',
  opp.simulateOpportunity('opp-btc-valid', '50', 'USD', now + 1).ok &&
  opp.rankOpportunities(now + 2).ok &&
  opp.recommendOpportunity('opp-btc-valid', now + 3).ok &&
  opp.prepareOpportunity('opp-btc-valid', now + 4).ok &&
  opp.readOpportunities(now + 5).counts.PREPARED === 1 &&
  opp.opportunitiesObservationViolations(opp.readOpportunities(now + 5)).length === 0);
check('PREPARED terminal: advance refused, never EXECUTED',
  !opp.advanceOpportunity('opp-btc-valid', now + 6).ok &&
  opp.PIPELINE_TERMINAL === 'PREPARED' &&
  !opp.PIPELINE_STAGES.includes('EXECUTED'));

// --- web scanner: past-cap clamp + honest vocabularies ---
localStorage.setItem('mti6_opportunities_v1', JSON.stringify([{
  id: 'opp-web-forged', title: 'Forged candidate', pipelineState: 'EXECUTED',
  radar: { boardState: 'EXECUTED', evidenceCount: 'many', sourceCount: -2, supportStatus: 'CERTAIN', freshness: 'LIVE-ish' },
}, {
  id: 'opp-web-ok', title: 'Recorded candidate', pipelineState: 'DISCOVERED',
  createdAt: t0,
  radar: { boardState: 'READY_FOR_REVIEW', evidenceCount: 3, sourceCount: 1, supportStatus: 'OBSERVED', freshness: 'CURRENT' },
}]));
localStorage.setItem('mti6_money_radar_signals_v1', JSON.stringify([{
  id: 'sig-web-bogus', signalType: 'POOL_APY_SPIKE', source: 'x', entity: 'Pool',
  asset: 'USDC', protocol: null, network: null, poolKey: 'k', radarType: 'Yield',
  boardState: 'HOT', observedAt: 'yesterday', evidence: ['e'], evidenceCount: NaN,
  sourceCount: 1, supportStatus: 'CERTAIN', freshness: 'FRESH',
}]));
const board = web.scannerBoard(60);
const forgedEntry = board.entries.find((e) => e.id === 'opp-opp-web-forged');
const okEntry = board.entries.find((e) => e.id === 'opp-opp-web-ok');
const sigEntry = board.entries.find((e) => e.id === 'sig-sig-web-bogus');
check('web candidate past cap clamps to PREPARED, flagged, never EXECUTED stage',
  forgedEntry.pipelineStage === 'PREPARED' &&
  /capped, never EXECUTED/.test(forgedEntry.detail) &&
  board.entries.every((e) => e.pipelineStage !== 'EXECUTED'));
check('web bogus board/freshness/support/counts read honest, age UNKNOWN',
  forgedEntry.boardState === 'STALE' && forgedEntry.freshness === 'UNKNOWN' &&
  forgedEntry.supportStatus === 'UNKNOWN' && forgedEntry.evidenceCount === 0 &&
  forgedEntry.sourceCount === 0 && forgedEntry.observedAt === 0 &&
  /Recorded time UNKNOWN/.test(forgedEntry.detail));
check('web recorded candidate unchanged, recorded time kept (no fabricated now)',
  okEntry.pipelineStage === 'DISCOVERED' && okEntry.observedAt === t0 &&
  okEntry.evidenceCount === 3 && okEntry.freshness === 'CURRENT');
check('web signal without attested time reads STALE/UNKNOWN, never HOT',
  sigEntry.boardState === 'STALE' && sigEntry.freshness === 'UNKNOWN' &&
  sigEntry.observedAt === 0);
check('web scanner checker clean', web.scannerObservationViolations(board).length === 0);

// Source audit: quarantine surfaced on both mobile screens.
const radarScreen = readFileSync('mobile/src/screens/MoneyRadarScreen.tsx', 'utf8');
const oppScreen = readFileSync('mobile/src/screens/OpportunitiesScreen.tsx', 'utf8');
check('quarantine count surfaced on Money Radar + Opportunities screens',
  radarScreen.includes('quarantinedRecords') && oppScreen.includes('quarantinedRecords') &&
  !/\b(BUY|SELL|TRADE|SEND)\b/.test(radarScreen));

finish(report);
