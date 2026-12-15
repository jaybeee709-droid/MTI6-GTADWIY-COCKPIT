/** Earnings ledger reconciliation (Overnight Lane 31,
 *  2026-12-15). ONE recorded-payout truth across the two
 *  earnings ledgers, reconciled BY REFERENCE — amounts are
 *  never copied into a second ledger:
 *   - Mining/gift earnings ledger (mining-apps.ts,
 *     mti6_mining_earnings_v1): the ONLY place a recorded
 *     payout amount lives. Owner-entered evidence.
 *   - Venture/opportunity evidence ledger (earnings-world.ts,
 *     mti6_earnings_opportunities_v1 + earnings-ventures.ts
 *     revenueProvenance): records carry NO amount field by
 *     design; venture revenue is UNKNOWN until recorded.
 *  This module references both by id and derives the single
 *  reconciled view. It writes nothing, stores nothing, and
 *  asserts no verification: owner-recorded payouts stay
 *  UNVERIFIED until a separate owner verification process
 *  exists, so green (verified/profits only) never renders
 *  from this layer today. Absence reads UNKNOWN, never $0.
 *  IndexedDB stays v3; no new store. */
import type { MiningEarningRecord } from './mining-apps';
import { MINING_APP_CARDS, MINING_EARNINGS_KEY } from './mining-apps';
import type { EarningsOpportunity } from './earnings-world';
import { EARNINGS_OPP_STORE_KEY } from './earnings-world';
import { VENTURES } from './earnings-ventures';

export const LEDGER_RECON_SOURCES = [
  {
    id: 'mining-earnings-ledger',
    label: 'Mining/gift earnings ledger',
    storeKey: MINING_EARNINGS_KEY,
    role: 'SOLE_HOME_OF_RECORDED_PAYOUT_AMOUNTS',
    truth: 'Owner-entered evidence; UNVERIFIED until an owner verification process exists.',
  },
  {
    id: 'venture-evidence-ledger',
    label: 'Venture/opportunity evidence ledger',
    storeKey: EARNINGS_OPP_STORE_KEY,
    role: 'REFERENCE_ONLY_NO_AMOUNTS',
    truth: 'Opportunity records carry no amount field; venture revenue UNKNOWN until recorded in the payout ledger.',
  },
] as const;

export type ReconFlag =
  | 'DUPLICATE_SUSPECT'
  | 'ORPHAN_APP_REF'
  | 'CLOSED_APP_RECORD'
  | 'UNIT_VARIANT';

export interface ReconRecordRef {
  /** Reference into the mining ledger — amount read there, never copied here. */
  miningRecordId: string;
  appId: string;
  kind: 'EARNING' | 'GIFT';
  unit: string;
  recordedAt: string;
  truthState: 'UNVERIFIED';
  flags: ReconFlag[];
}

export interface UnitTotal {
  unit: string;
  /** Derived at read time from referenced records only. */
  total: number;
  records: number;
  truthState: 'UNVERIFIED';
}

export interface VentureRevenueRef {
  ventureId: string;
  /** Always UNKNOWN here: no venture revenue amount exists in
   *  either ledger until a payout is recorded against it. */
  revenue: 'UNKNOWN';
  revenueProvenance: string;
}

export interface LedgerRecon {
  /** UNKNOWN when no payout recorded — never $0, never 0-as-total. */
  payoutTruth: 'UNKNOWN' | 'RECORDED_UNVERIFIED';
  recordedPayouts: number;
  totalsByUnit: UnitTotal[];
  refs: ReconRecordRef[];
  flagged: number;
  opportunityRecords: number;
  ventureRevenue: VentureRevenueRef[];
  /** Green renders only for VERIFIED; nothing here can be. */
  verifiedPayouts: 0;
  display: string;
  laws: readonly string[];
}

export const LEDGER_RECON_LAWS = [
  'One recorded-payout truth: amounts live only in the mining/gift earnings ledger; venture evidence references, never duplicates.',
  'Absence reads UNKNOWN, never $0 — an empty ledger is not a zero balance.',
  'Owner-recorded payouts are UNVERIFIED; green is verified/profits only and never renders from reconciliation today.',
  'Duplicate suspects and orphan references are flagged for owner review, never silently merged or deleted.',
  'Venture revenue stays UNKNOWN until a real payout is recorded; projections never reconcile as earnings.',
] as const;

const normUnit = (u: string) => u.trim().toUpperCase();

export function reconcileEarningsLedgers(
  miningRecords: MiningEarningRecord[] = [],
  opportunities: EarningsOpportunity[] = [],
): LedgerRecon {
  const cardIds = new Set(MINING_APP_CARDS.map((c) => c.id));
  const closedIds = new Set(
    MINING_APP_CARDS.filter((c) => c.joinState === 'DO_NOT_JOIN').map((c) => c.id),
  );
  const seen = new Map<string, number>();
  const unitSpellings = new Map<string, Set<string>>();
  for (const r of miningRecords) {
    const k = normUnit(r.unit);
    if (!unitSpellings.has(k)) unitSpellings.set(k, new Set());
    unitSpellings.get(k)!.add(r.unit);
  }

  const refs: ReconRecordRef[] = miningRecords.map((r) => {
    const flags: ReconFlag[] = [];
    if (!cardIds.has(r.appId)) flags.push('ORPHAN_APP_REF');
    if (closedIds.has(r.appId)) flags.push('CLOSED_APP_RECORD');
    if ((unitSpellings.get(normUnit(r.unit))?.size ?? 0) > 1) flags.push('UNIT_VARIANT');
    const dupKey = `${r.appId}|${r.kind}|${r.amount}|${normUnit(r.unit)}|${String(r.recordedAt).slice(0, 10)}`;
    const n = (seen.get(dupKey) ?? 0) + 1;
    seen.set(dupKey, n);
    if (n > 1) flags.push('DUPLICATE_SUSPECT');
    return {
      miningRecordId: r.id, appId: r.appId, kind: r.kind,
      unit: r.unit, recordedAt: r.recordedAt,
      truthState: 'UNVERIFIED' as const, flags,
    };
  });

  const byUnit = new Map<string, UnitTotal>();
  for (const r of miningRecords) {
    const unit = normUnit(r.unit);
    const t = byUnit.get(unit) ?? { unit, total: 0, records: 0, truthState: 'UNVERIFIED' as const };
    t.total += r.amount; t.records += 1;
    byUnit.set(unit, t);
  }

  const flagged = refs.filter((r) => r.flags.length > 0).length;
  const payoutTruth = miningRecords.length === 0 ? 'UNKNOWN' : 'RECORDED_UNVERIFIED';
  return {
    payoutTruth,
    recordedPayouts: miningRecords.length,
    totalsByUnit: [...byUnit.values()].sort((a, b) => a.unit.localeCompare(b.unit)),
    refs,
    flagged,
    opportunityRecords: opportunities.length,
    ventureRevenue: VENTURES.map((v) => ({
      ventureId: v.id, revenue: 'UNKNOWN' as const,
      revenueProvenance: v.revenueProvenance,
    })),
    verifiedPayouts: 0,
    display: miningRecords.length === 0
      ? `Recorded payouts UNKNOWN (none recorded yet) · ${opportunities.length} venture/opportunity evidence records referenced · venture revenue UNKNOWN`
      : `${miningRecords.length} owner-recorded payouts (UNVERIFIED) reconciled by reference · ${flagged} flagged for owner review · venture revenue UNKNOWN until recorded`,
    laws: LEDGER_RECON_LAWS,
  };
}
