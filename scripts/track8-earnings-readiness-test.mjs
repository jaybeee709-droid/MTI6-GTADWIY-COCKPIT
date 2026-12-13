// Track 8 (2026-12-13): Earnings / Opportunities / Risk / Cost
// recorded-only depth — assessment ledger, readiness gates,
// expected-net honesty, Earnings review queue.
// Run from the worktree root: node scripts/track8-earnings-readiness-test.mjs
import { loadBundled, makeChecks, finish, installLocalStorageShim } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const ready = await loadBundled('packages/knowledge-data/src/opportunity-readiness.ts', 'opportunity-readiness');
const earn = await loadBundled('src/earnings-world.ts', 'earnings-world-track8');
const { COST_KINDS, RISK_DIMENSIONS } = await loadBundled('src/cost-risk-data.ts', 'cost-risk-track8');
const { check, report } = makeChecks('Track 8 Earnings/Opportunities/Risk/Cost');

check('canonical vocabularies: 19 risk dimensions', RISK_DIMENSIONS.length === 19);
check('readiness honesty guard clean', ready.readinessHonestyViolations().length === 0,
  ready.readinessHonestyViolations().join(','));
check('earnings honesty guard still clean', earn.earningsHonestyViolations().length === 0);

/* Zero state: everything UNKNOWN, nothing ready, 0 pins */
const zero = ready.deriveReadiness('opp-1', 'DISCOVERED', []);
check('zero: not ready, all costs+risk UNKNOWN',
  !zero.readyToPrepare && zero.costsRecorded === 0 && zero.riskAssessed === 0 &&
  zero.unknownCostKinds.length === COST_KINDS.length && zero.unknownRiskDimensions.length === 19);
check('zero: blockers named (eligibility/costs/risk/freshness/simulation)',
  zero.blockers.length === 5);
check('zero earnings review: 0 records, 0 pins, empty queue',
  (() => { const r = ready.deriveEarningsReview([], 0); return r.totalRecords === 0 && r.totalPins === 0 && r.queue.length === 0; })());

/* Forbidden shapes refused at the write path */
check('UNKNOWN cost with amount 0 refused (unknown is null, never zero)',
  !ready.validateAssessmentInput({ opportunityId: 'o', kind: 'COST', key: COST_KINDS[0].kind, state: 'UNKNOWN', amount: 0 }).ok);
check('score field refused',
  !ready.validateAssessmentInput({ opportunityId: 'o', kind: 'RISK', key: RISK_DIMENSIONS[0], state: 'PRESENT', note: 'n', source: 's', score: 1 }).ok);
check('APY field refused',
  !ready.validateAssessmentInput({ opportunityId: 'o', kind: 'COST', key: COST_KINDS[0].kind, state: 'KNOWN', amount: 1, currency: 'USD', source: 's', apy: 5 }).ok);
check('EXECUTED state refused — pipeline ends at PREPARED',
  !ready.validateAssessmentInput({ opportunityId: 'o', kind: 'FRESHNESS', key: 'freshness', state: 'EXECUTED', source: 's' }).ok);
check('invented risk dimension refused',
  !ready.validateAssessmentInput({ opportunityId: 'o', kind: 'RISK', key: 'Vibes risk', state: 'PRESENT', note: 'n', source: 's' }).ok);
check('non-UNKNOWN without source refused',
  !ready.validateAssessmentInput({ opportunityId: 'o', kind: 'ELIGIBILITY', key: 'eligibility', state: 'ELIGIBLE' }).ok);
check('PRESENT risk without note refused',
  !ready.validateAssessmentInput({ opportunityId: 'o', kind: 'RISK', key: RISK_DIMENSIONS[0], state: 'PRESENT', source: 's' }).ok);
check('KNOWN cost without currency refused',
  !ready.validateAssessmentInput({ opportunityId: 'o', kind: 'COST', key: COST_KINDS[0].kind, state: 'KNOWN', amount: 1, source: 's' }).ok);
check('negative cost refused',
  !ready.validateAssessmentInput({ opportunityId: 'o', kind: 'COST', key: COST_KINDS[0].kind, state: 'KNOWN', amount: -1, currency: 'USD', source: 's' }).ok);

/* Ledger round-trip + latest-wins, history retained */
const a1 = ready.recordAssessment({ opportunityId: 'opp-1', kind: 'ELIGIBILITY', key: 'eligibility', state: 'NOT_ELIGIBLE', source: 'owner check' });
check('assessment recorded UNVERIFIED', a1.ok && a1.records[0].truthState === 'UNVERIFIED');
const a2 = ready.recordAssessment({ opportunityId: 'opp-1', kind: 'ELIGIBILITY', key: 'eligibility', state: 'ELIGIBLE', source: 'owner recheck' });
const latest = ready.latestAssessments(a2.records, 'opp-1');
check('latest assessment wins, history retained',
  latest.get('ELIGIBILITY:eligibility').state === 'ELIGIBLE' && a2.records.length === 2);
check('record carries no score/return field',
  !('score' in a2.records[0]) && !('apy' in a2.records[0]) && a2.records[0].amount === null);

/* Full recorded path -> ready to PREPARE (never execute) */
let records = ready.loadAssessments();
const push = (input) => { const r = ready.recordAssessment(input); if (!r.ok) throw new Error(r.errors.join(' ')); records = r.records; };
for (const c of COST_KINDS)
  push({ opportunityId: 'opp-1', kind: 'COST', key: c.kind, state: 'KNOWN', amount: 1, currency: 'USD', source: 'owner quote' });
for (const d of RISK_DIMENSIONS)
  push({ opportunityId: 'opp-1', kind: 'RISK', key: d, state: 'ABSENT', note: 'checked', source: 'owner review' });
push({ opportunityId: 'opp-1', kind: 'FRESHNESS', key: 'freshness', state: 'CURRENT', source: 'owner recheck' });
const full = ready.deriveReadiness('opp-1', 'RECOMMENDED', records, { simulationRecorded: true });
check('all gates recorded -> readyToPrepare, no blockers',
  full.readyToPrepare && full.blockers.length === 0 &&
  full.costsRecorded === COST_KINDS.length && full.riskAssessed === 19);
check('PREPARED is terminal, not "ready" again',
  !ready.deriveReadiness('opp-1', 'PREPARED', records, { simulationRecorded: true }).readyToPrepare);
check('missing simulation blocks readiness',
  !ready.deriveReadiness('opp-1', 'RECOMMENDED', records).readyToPrepare);
check('other opportunity unaffected by opp-1 assessments',
  ready.deriveReadiness('opp-2', 'DISCOVERED', records).costsRecorded === 0);

/* Expected net: null until gross sourced AND every cost recorded */
check('expected net null without sourced gross',
  ready.expectedNetOf(null, 'opp-1', records).amount === null);
check('expected net null with unsourced gross',
  ready.expectedNetOf({ amount: 100, currency: 'USD', source: '' }, 'opp-1', records).amount === null);
const net = ready.expectedNetOf({ amount: 100, currency: 'USD', source: 'owner record' }, 'opp-1', records);
check('expected net = sourced gross - recorded costs',
  net.state === 'KNOWN' && net.amount === 100 - COST_KINDS.length);
check('expected net null while any cost UNKNOWN (fresh opportunity)',
  ready.expectedNetOf({ amount: 100, currency: 'USD', source: 's' }, 'opp-9', records).amount === null);

/* Earnings review: D4 pins, stale, duplicates — recorded only */
const now = Date.parse('2026-12-13T00:00:00Z');
const mk = (over) => ({
  id: 'e1', category: 'Gig Economy Opportunities', title: 'Recorded gig', source: 'owner note',
  recordedAt: '2026-12-01T00:00:00Z', truthState: 'UNVERIFIED', ...over,
});
const review = ready.deriveEarningsReview([
  mk({ id: 'pin', lat: 40.85, lon: -73.87 }),
  mk({ id: 'noloc', title: 'Other gig' }),
  mk({ id: 'never', category: 'Cashback', title: 'Card offer', lat: 40, lon: -73 }),
  mk({ id: 'stale', title: 'Old gig', recordedAt: '2026-01-01T00:00:00Z' }),
  mk({ id: 'dup1', title: 'Same gig' }),
  mk({ id: 'dup2', title: 'Same gig' }),
], now);
check('review pins: only the recorded-location place-bound record pins',
  review.totalPins === 1 && review.neverLaneRecords === 1);
check('review queues no-location, stale and duplicates',
  review.pinEligibleNoLocation >= 1 && review.staleRecords === 1 &&
  review.duplicateGroups.length === 1 &&
  review.queue.some((q) => q.id === 'noloc') && review.queue.some((q) => q.id === 'stale'));
check('review sources counted from records only',
  review.sources.length === 1 && review.sources[0].count === 6);

finish(report());
