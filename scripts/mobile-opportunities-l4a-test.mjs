// Mobile Opportunities L4-A: owner-tap candidate intake, dedupe,
// EXPIRED refused / STALE labelled, forward-only advance capped
// at FRESHNESS_CHECKED, SIMULATED step refused with reason, no
// return/APY/score/execution fields, session-only labelled.
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
import { readFileSync } from 'node:fs';

const opp = await loadBundled('mobile/src/data/opportunities.ts', 'mobile-opportunities-l4a');
const { check, report } = makeChecks('mobile-opportunities-l4a');

opp.clearOpportunitiesSession();
const empty = opp.readOpportunities(1_000);
check('empty state is not a measured zero (no scan input)',
  empty.records.length === 0 && empty.hasScanInput === false && empty.candidates.length === 0);
check('session-only, dispatch 0, execution DISABLED',
  empty.storageState === 'SESSION_ONLY_NOT_PERSISTED' && empty.dispatched === 0 &&
  empty.execution === 'DISABLED' && opp.DISPATCH_PER_RECORD === 0);
check('cap is FRESHNESS_CHECKED, six reachable stages',
  opp.L4A_CAP === 'FRESHNESS_CHECKED' && opp.L4A_STAGES.length === 6 &&
  opp.L4A_STAGES[5] === 'FRESHNESS_CHECKED');

const btc = {
  asset: 'BTC', status: 'DISCOVERED', verification: 'UNVERIFIED',
  boardState: 'HOT', signalIds: ['radar-price-surge-btc-1'],
  evidenceCount: 2, freshness: 'LIVE',
};
const t0 = 10_000_000;
const first = opp.recordCandidate(btc, t0);
check('owner tap records DISCOVERED / UNVERIFIED from B1 candidate',
  first.ok && first.created && first.record.pipelineState === 'DISCOVERED' &&
  first.record.verificationStatus === 'UNVERIFIED' && first.record.source === 'money-radar-b1' &&
  first.record.radar.support === 'OBSERVED' && first.record.radar.sourceCount === 1);
check('unsourced fields UNKNOWN, never guessed',
  first.record.chain === 'UNKNOWN' && first.record.network === 'UNKNOWN' &&
  first.record.protocol === 'UNKNOWN' && first.record.strategy === 'UNKNOWN');
check('costs UNKNOWN by name, never zeroed/totalled',
  first.record.costs.length > 0 && first.record.costs.every((c) => c.state === 'UNKNOWN' && c.label));
check('19 risk dimensions UNKNOWN, no score field',
  first.record.risks.length === 19 && first.record.risks.every((r) => r.state === 'UNKNOWN'));
const shape = JSON.stringify(first.record);
check('no return/APY/score/execution fields in record shape',
  !/"(return|apy|score|rating|weight|probability|expectedReturn)"/i.test(shape));

const again = opp.recordCandidate(btc, t0 + 1_000);
check('dedupe: re-tap shows existing record, no duplicate',
  again.ok && !again.created && again.record.id === first.record.id && again.state.records.length === 1);

const expired = opp.recordCandidate(
  { ...btc, asset: 'ETH', boardState: 'EXPIRED', signalIds: ['radar-price-drop-eth-1'] }, t0 + 2_000);
check('EXPIRED candidate refused', !expired.ok && expired.record === null && /EXPIRED/.test(expired.refusal));

const stale = opp.recordCandidate(
  { ...btc, asset: 'SOL', boardState: 'STALE', signalIds: ['radar-price-surge-sol-1'], freshness: 'CACHED' },
  t0 + 3_000);
check('STALE candidate records with staleness on the record',
  stale.ok && stale.created && stale.record.radar.staleAtRecord === true);

// Forward-only single-step advance to the cap.
let current = first.record;
const seen = [current.pipelineState];
for (let i = 0; i < 5; i += 1) {
  const step = opp.advanceOpportunity(current.id, t0 + 10_000 + i * 1_000);
  check(`advance step ${i + 1} ok`, step.ok && step.record.verificationStatus === 'UNVERIFIED');
  current = step.record;
  seen.push(current.pipelineState);
}
check('forward-only through all six stages in order',
  JSON.stringify(seen) === JSON.stringify([...opp.L4A_STAGES]));
check('freshness note re-derived, missing evidence labelled stale/UNKNOWN',
  /UNKNOWN|stale|day\(s\) old/.test(current.lastAdvanceNote));

const capped = opp.advanceOpportunity(current.id, t0 + 99_000);
check('cap refuses SIMULATED step with reason, state unchanged',
  !capped.ok && /SIMULATED/.test(capped.refusal) && /simulation/.test(capped.refusal) &&
  capped.record.pipelineState === 'FRESHNESS_CHECKED');

const missing = opp.advanceOpportunity('opp-nope-0', t0 + 100_000);
check('unknown record id refused honestly', !missing.ok && /No record with that id/.test(missing.refusal));

const state = opp.readOpportunities(t0 + 101_000);
check('counts derive only from session records',
  state.counts.FRESHNESS_CHECKED === 1 && state.counts.DISCOVERED === 1 &&
  state.counts.IDENTIFIED === 0 && state.records.length === 2);
check('history append-only per transition, reason NOT RECORDED',
  state.history.filter((h) => h.recordId === current.id).length === 6 &&
  state.history.every((h) => h.reason === 'NOT RECORDED'));

// Source audit: no tail stages, no execution path, no trade affordance.
const src = readFileSync('mobile/src/data/opportunities.ts', 'utf8');
check('no tail/execution stage tokens or transaction import in module',
  !src.includes('EXECUTED') && !src.includes('RECOMMENDED') && !src.includes('PREPARED') &&
  !src.includes('RANKED') && !src.includes('transaction-preparation') && !src.includes('canExecute'));
const screen = readFileSync('mobile/src/screens/OpportunitiesScreen.tsx', 'utf8');
check('screen owner-tap RECORD/ADVANCE, UNVERIFIED beside stage, no trade affordance',
  screen.includes('RECORD') && screen.includes('ADVANCE') && screen.includes('/ UNVERIFIED') &&
  !/\b(BUY|SELL|TRADE|SEND)\b/.test(screen) && !screen.includes('EXECUTED'));

finish(report);
