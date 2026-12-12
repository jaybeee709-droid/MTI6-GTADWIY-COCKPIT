// Mobile Opportunities L4-B: full tail SIMULATED → RANKED →
// RECOMMENDED → PREPARED, owner-tap only, UNVERIFIED throughout,
// simulation SIMULATION_ONLY/NOT EXECUTED with UNKNOWN prices/
// costs/outcome, deterministic score-free ranking, v1 read-
// migration, dispatch 0, execution DISABLED, no trade affordance.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ESBUILD, WORKTREE, finish, makeChecks } from './workforce-test-helpers.mjs';

// One bundle so the adapter session store is shared: the harness
// seeds a v1 record through the same adapter instance the
// opportunities module reads (read-migration proof).
const out = path.join(mkdtempSync(path.join(tmpdir(), 'l4b-')), 'entry.mjs');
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
      `export * from ${JSON.stringify(path.join(WORKTREE, 'mobile/src/data/opportunities.ts'))};\n` +
      `export { storageSet as __storageSet } from ${JSON.stringify(path.join(WORKTREE, 'mobile/src/storage/adapter.ts'))};\n`,
    stdio: ['pipe', 'pipe', 'pipe'],
  },
);
const opp = await import(pathToFileURL(out).href);
const { check, report } = makeChecks('mobile-opportunities-l4b');

check('canonical 10 stages end at PREPARED, no EXECUTED stage',
  opp.PIPELINE_STAGES.length === 10 &&
  opp.PIPELINE_STAGES[9] === 'PREPARED' &&
  !opp.PIPELINE_STAGES.includes('EXECUTED') &&
  opp.PIPELINE_TERMINAL === 'PREPARED');
check('ranking rule printed, score-free wording',
  /evidence dimensions/.test(opp.RANKING_RULE) && /no numeric score/.test(opp.RANKING_RULE));

// v1 read-migration: seed a v1-shaped record, load unchanged.
opp.clearOpportunitiesSession();
const v1Record = {
  id: 'opp-btc-v1', title: 'BTC price-signal candidate', source: 'money-radar-b1',
  verificationStatus: 'UNVERIFIED', pipelineState: 'FRESHNESS_CHECKED',
  createdAt: 1, updatedAt: 2,
  radar: { asset: 'BTC', boardState: 'HOT', signalIds: ['s-btc'], evidenceCount: 3, sourceCount: 1, support: 'OBSERVED', freshness: 'LIVE', staleAtRecord: false },
  chain: 'UNKNOWN', network: 'UNKNOWN', protocol: 'UNKNOWN', strategy: 'UNKNOWN',
  costs: [{ kind: 'gas', label: 'Gas', state: 'UNKNOWN' }],
  risks: [{ dimension: 'liquidity', state: 'UNKNOWN' }],
  dependencies: [], lastAdvanceNote: null,
};
opp.__storageSet('records', 'opportunities:records:v1', JSON.stringify([v1Record]));
const migrated = opp.readOpportunities(5_000);
check('v1 record loads unchanged via read-migration',
  migrated.records.length === 1 && migrated.records[0].id === 'opp-btc-v1' &&
  migrated.records[0].pipelineState === 'FRESHNESS_CHECKED' &&
  migrated.counts.FRESHNESS_CHECKED === 1 && migrated.counts.PREPARED === 0);

// Manual advance still refuses SIMULATED without a simulation.
const refused = opp.advanceOpportunity('opp-btc-v1', 6_000);
check('manual advance refuses SIMULATED, directs to SIMULATE',
  !refused.ok && /only by running a simulation/.test(refused.refusal) &&
  refused.record.pipelineState === 'FRESHNESS_CHECKED');

// Tail refusals out of order.
check('recommend/prepare refused before their stages',
  !opp.recommendOpportunity('opp-btc-v1', 6_100).ok &&
  !opp.prepareOpportunity('opp-btc-v1', 6_200).ok);
check('rank refused with nothing simulated',
  !opp.rankOpportunities(6_300).ok);

// Simulate: only route to SIMULATED.
const sim = opp.simulateOpportunity('opp-btc-v1', '50', 'usd', 7_000);
check('simulate reaches SIMULATED / UNVERIFIED',
  sim.ok && sim.record.pipelineState === 'SIMULATED' &&
  sim.record.verificationStatus === 'UNVERIFIED' && sim.simulation);
check('simulation SIMULATION_ONLY / NOT EXECUTED / UNVERIFIED',
  sim.simulation.accountingScope === 'SIMULATION_ONLY' &&
  sim.simulation.state === 'SIMULATED' &&
  sim.simulation.executionState === 'NOT EXECUTED' &&
  sim.simulation.verificationStatus === 'UNVERIFIED');
check('assumptions labelled, prices/costs/outcome UNKNOWN',
  sim.simulation.inputs.amountAssumption === 50 &&
  sim.simulation.inputs.currencyAssumption === 'USD' &&
  /ASSUMPTIONS/.test(sim.simulation.inputs.assumptionsLabel) &&
  sim.simulation.pricesUsed.state === 'UNKNOWN' &&
  sim.simulation.costsUsed.state === 'UNKNOWN' &&
  sim.simulation.expectedOutcome.state === 'UNKNOWN' &&
  sim.simulation.unknownCosts.length > 0);
check('no return/APY/score field in simulation or record shape',
  !/"(return|apy|score|rating|weight|probability|expectedReturn|expectedGross)"/i
    .test(JSON.stringify(sim.simulation) + JSON.stringify(sim.record)));
check('re-simulate refused (no stage skip/repeat)',
  !opp.simulateOpportunity('opp-btc-v1', '50', 'USD', 7_100).ok);
check('manual advance at SIMULATED directs to RANK',
  /RANK/.test(opp.advanceOpportunity('opp-btc-v1', 7_200).refusal));

// Second record with weaker dimensions for ranking order.
const eth = {
  asset: 'ETH', status: 'DISCOVERED', verification: 'UNVERIFIED',
  boardState: 'DECLINING', signalIds: ['s-eth'], evidenceCount: 1, freshness: 'CACHED',
};
const ethRec = opp.recordCandidate(eth, 8_000);
let cur = ethRec.record;
for (let i = 0; i < 5; i += 1) cur = opp.advanceOpportunity(cur.id, 8_100 + i).record;
check('second record reaches FRESHNESS_CHECKED', cur.pipelineState === 'FRESHNESS_CHECKED');
const sim2 = opp.simulateOpportunity(cur.id, '', '', 9_000);
check('blank assumptions stay UNKNOWN, never invented',
  sim2.ok && sim2.simulation.inputs.amountAssumption === 'UNKNOWN' &&
  sim2.simulation.inputs.currencyAssumption === 'UNKNOWN');

const ranked = opp.rankOpportunities(10_000);
check('ranking orders by evidence dimensions (LIVE/more evidence first)',
  ranked.ok && ranked.ranked.length === 2 &&
  ranked.ranked[0].radar.asset === 'BTC' && ranked.ranked[0].rankPosition === 1 &&
  ranked.ranked[1].radar.asset === 'ETH' && ranked.ranked[1].rankPosition === 2 &&
  ranked.ranked.every((r) => r.pipelineState === 'RANKED' && r.verificationStatus === 'UNVERIFIED'));
const rankedAgain = opp.rankOpportunities(10_100);
check('ranking deterministic on re-run',
  rankedAgain.ok &&
  rankedAgain.ranked.map((r) => r.id).join() === ranked.ranked.map((r) => r.id).join());
check('dimensions exposed, unknown count honest',
  opp.evidenceDimensions(ranked.ranked[0]).unknownFieldCount >= 6 &&
  /UNKNOWN fields/.test(opp.dimensionsNote(ranked.ranked[0])));

// Recommend + prepare owner taps.
check('prepare refused from RANKED (no skip)',
  !opp.prepareOpportunity('opp-btc-v1', 10_200).ok);
const rec = opp.recommendOpportunity('opp-btc-v1', 11_000);
check('recommend owner tap RANKED → RECOMMENDED / UNVERIFIED',
  rec.ok && rec.record.pipelineState === 'RECOMMENDED' &&
  /not system advice/.test(rec.record.lastAdvanceNote));
const prep = opp.prepareOpportunity('opp-btc-v1', 12_000);
check('prepare RECOMMENDED → PREPARED terminal summary',
  prep.ok && prep.record.pipelineState === 'PREPARED' &&
  /terminal summary/.test(prep.record.preparationSummary) &&
  /Nothing here executes/.test(prep.record.preparationSummary));
check('PREPARED terminal: advance refused, state unchanged',
  !opp.advanceOpportunity('opp-btc-v1', 12_100).ok &&
  opp.readOpportunities(12_200).records.find((r) => r.id === 'opp-btc-v1')
    .pipelineState === 'PREPARED');

const state = opp.readOpportunities(13_000);
check('counts across full pipeline, dispatch 0, execution DISABLED',
  state.counts.PREPARED === 1 && state.counts.RANKED === 1 &&
  state.dispatched === 0 && state.execution === 'DISABLED');
check('simulations persisted in state, capped list present',
  state.simulations.length === 2 &&
  state.simulations.every((s) => s.accountingScope === 'SIMULATION_ONLY'));
check('history covers every tail transition, reason NOT RECORDED',
  ['SIMULATED', 'RANKED', 'RECOMMENDED', 'PREPARED'].every((stage) =>
    state.history.some((h) => h.recordId === 'opp-btc-v1' && h.to === stage)) &&
  state.history.every((h) => h.reason === 'NOT RECORDED'));

// Source audit.
const simSrc = readFileSync('mobile/src/data/opportunitySimulator.ts', 'utf8');
const oppSrc = readFileSync('mobile/src/data/opportunities.ts', 'utf8');
const screen = readFileSync('mobile/src/screens/OpportunitiesScreen.tsx', 'utf8');
check('no EXECUTED stage, wallet, or handoff in tail sources',
  !/'EXECUTED'/.test(simSrc + oppSrc + screen) &&
  !/wallet|signTransaction|sendTransaction/i.test(simSrc) &&
  oppSrc.includes('no handoff link'));
check('screen tail actions + UNVERIFIED + ranking rule, no trade affordance',
  ['SIMULATE', 'RANK', 'RECOMMEND', 'PREPARE', '/ UNVERIFIED', 'rankingRule',
   'ASSUMPTIONS', 'PREPARED is terminal'].every((t) => screen.includes(t)) &&
  !/\b(BUY|SELL|TRADE|SEND)\b/.test(screen));

finish(report());
