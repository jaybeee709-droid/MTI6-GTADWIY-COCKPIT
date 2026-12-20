/* Lane 8 (2026-12-19): earning queue, one-by-one.
 * Owner ruling Dec 14: "Start with Honeygain first, Kryptex last."
 * Owner reported Dec 19: Honeygain JOINED. That is recorded as
 * OWNER_REPORTED_JOINED — balance/payout stay NO_DATA (never $0,
 * never invented) until a real payout is recorded. Bots never
 * join, sign up, install, or mine; the owner joins himself, one
 * source at a time. Next in queue: Swagbucks (rank-2 gift/
 * offerwall, walkthrough #2 already built). CAN_EXECUTE=false. */
import { TOP_STRATEGY } from '../packages/knowledge-data/src/mining-knowledge';
import { CAN_EXECUTE } from './wallet-pipeline.ts';
export { CAN_EXECUTE };

export type QueueState =
  | 'OWNER_REPORTED_JOINED'  // owner says joined; payout still NO_DATA
  | 'NEXT_ONE_BY_ONE'        // the single next source, owner joins himself
  | 'QUEUED'                 // waits its turn, not started
  | 'LAST_EXPERIMENT';       // Kryptex: experiment only, always last

export interface EarningQueueItem {
  order: number; id: string; title: string; rank: number;
  state: QueueState; balance: 'NO_DATA'; payout: 'NO_DATA';
  walkthrough: string; nextAction: string;
}

const WALKTHROUGH: Record<string, string> = {
  'honeygain-bandwidth': 'EarningsVenturesDepthPanel (Honeygain-first playbook)',
  'gift-offerwall': 'SwagbucksWalkthroughPanel (#2) — payout mode before earning',
  'brave-rewards': 'BraveRewardsWalkthroughPanel (#3)',
  'surveys': 'SurveysWalkthroughPanel (#4)',
  'cointiply-faucet': 'CointiplyWalkthroughPanel (#5)',
  'kryptex-mobile-experiment': 'KryptexWalkthroughPanel (#6, LAST)',
};

export const EARNING_QUEUE: EarningQueueItem[] = TOP_STRATEGY.map((p, i) => ({
  order: i + 1, id: p.id, title: p.title, rank: p.rank,
  state: p.rank === 1 ? 'OWNER_REPORTED_JOINED'
    : p.rank === TOP_STRATEGY.length ? 'LAST_EXPERIMENT'
    : p.rank === 2 ? 'NEXT_ONE_BY_ONE' : 'QUEUED',
  balance: 'NO_DATA', payout: 'NO_DATA',
  walkthrough: WALKTHROUGH[p.id] ?? 'NO_WALKTHROUGH_YET',
  nextAction: p.rank === 1
    ? 'Owner: confirm payout mode picked (PayPal $20 min or JumpTask); record first real payout when it lands. Bots do not log in.'
    : p.rank === 2
      ? 'Owner joins Swagbucks himself when ready (one tap at a time, payout mode first). Nothing joined by bots.'
      : p.rank === TOP_STRATEGY.length
        ? 'Experiment LAST: RAM/heat gate + payout route first; never income until withdrawal lands.'
        : 'Queued — starts only after the source ahead is joined or owner-skipped.',
}));

export function earningQueueSummary() {
  const joined = EARNING_QUEUE.filter((q) => q.state === 'OWNER_REPORTED_JOINED');
  const next = EARNING_QUEUE.filter((q) => q.state === 'NEXT_ONE_BY_ONE');
  const violations: string[] = [];
  if (joined.length !== 1 || joined[0].id !== 'honeygain-bandwidth') violations.push('honeygain-joined');
  if (next.length !== 1) violations.push('exactly-one-next');
  if (EARNING_QUEUE[EARNING_QUEUE.length - 1].state !== 'LAST_EXPERIMENT') violations.push('kryptex-last');
  if (EARNING_QUEUE.some((q) => q.balance !== 'NO_DATA' || q.payout !== 'NO_DATA')) violations.push('no-data-honesty');
  return {
    total: EARNING_QUEUE.length, joined: joined.map((q) => q.id),
    next: next.map((q) => q.id),
    queued: EARNING_QUEUE.filter((q) => q.state === 'QUEUED').length,
    last: EARNING_QUEUE[EARNING_QUEUE.length - 1].id,
    violations, canExecute: CAN_EXECUTE,
    note: 'Honeygain owner-reported joined Dec 19; balance/payout NO_DATA until recorded. One-by-one: Swagbucks next, Kryptex last. Bots never join/install/mine.',
  };
}

/** Owner-only advance: mark NEXT joined/skipped -> following QUEUED
 *  becomes NEXT. LAST_EXPERIMENT never auto-promotes. Pure. */
export function advanceQueue(queue: EarningQueueItem[], ownerDecision: 'JOINED' | 'SKIPPED'):
  EarningQueueItem[] {
  const idx = queue.findIndex((q) => q.state === 'NEXT_ONE_BY_ONE');
  if (idx < 0) return queue;
  const out = queue.map((q) => ({ ...q }));
  out[idx].state = ownerDecision === 'JOINED' ? 'OWNER_REPORTED_JOINED' : 'QUEUED';
  const following = out.findIndex((q, i) => i > idx && q.state === 'QUEUED');
  if (following >= 0) out[following].state = 'NEXT_ONE_BY_ONE';
  return out;
}
