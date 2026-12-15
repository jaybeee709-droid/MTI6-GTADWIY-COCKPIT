/** Mining Store surfaces seam (Lane AC, 2026-12-14; integrated
 *  Dec 14 evening). ONE REGISTRY: the catalogue single home is
 *  Lane B's mining-gift-discovery.ts (MINING_GIFT_ENTRIES, 16
 *  DISCOVERED). MINING_APP_CARDS below is a DERIVED view of that
 *  registry (adds riskHeadline = first risk note) — never a
 *  second copy. This module keeps only the AC-owned parts:
 *  quest ladder + owner-entered earnings evidence seam.
 *
 *  HARD LINES: bots never sign up, install, mine, or connect
 *  wallets. Owner joins himself via official links out. No
 *  guaranteed-return claims. DO_NOT_JOIN stays flagged with no
 *  join link. Earnings/gift records are owner-entered evidence
 *  only — never fabricated, absence is UNKNOWN, never $0.
 *  IndexedDB stays v3 (localStorage pattern). */
import {
  MINING_GIFT_ENTRIES,
  MINING_GIFT_TYPE_LABELS,
  type MiningGiftEntry,
  type MiningGiftType,
} from './mining-gift-discovery';

export type MiningAppType = MiningGiftType;

export const MINING_APP_TYPE_LABELS: Record<MiningAppType, string> =
  MINING_GIFT_TYPE_LABELS;

export interface MiningAppCard extends MiningGiftEntry {
  /** One-line condensation of riskNotes[0] for card display. */
  riskHeadline: string;
}

export const MINING_CATALOGUE_SOURCE =
  'Single-home registry: mining-gift-discovery.ts (Lane B), checked 2026-12-14. All DISCOVERED, none VERIFIED, none joined.';

export const MINING_APP_CARDS: MiningAppCard[] = MINING_GIFT_ENTRIES.map(
  (entry) => ({ ...entry, riskHeadline: entry.riskNotes[0] ?? '' }),
);

export const MINING_QUEST_LADDER = [
  { stage: 'DISCOVER', actor: 'BOT', state: 'DONE_RECORDED', rule: 'Bots catalogued 16 apps from official/dated sources; all DISCOVERED, none VERIFIED.' },
  { stage: 'REVIEW', actor: 'OWNER', state: 'OWNER_ACTION', rule: 'Owner reads truth label, payout note and risk headline per card.' },
  { stage: 'OWNER_JOINS_HIMSELF', actor: 'OWNER', state: 'OWNER_ACTION', rule: 'Owner installs/joins via official link out, outside MTI6. Bots never sign up, install, mine or connect wallets.' },
  { stage: 'RECORD_EVIDENCE', actor: 'OWNER', state: 'OWNER_ACTION', rule: 'Owner records actual earnings/gifts received below — evidence, never a promise or projection.' },
  { stage: 'STAR_SUMMARY', actor: 'BOT', state: 'PREPARED', rule: 'STAR summarizes recorded evidence only; empty record reads UNKNOWN, never $0.' },
] as const;

// ---------------- earnings / gift evidence recording seam
export interface MiningEarningRecord {
  id: string;
  appId: string;
  kind: 'EARNING' | 'GIFT';
  /** Owner-entered amount in `unit`; evidence, not a claim. */
  amount: number;
  unit: string;
  note: string;
  recordedAt: string;
}

export const MINING_EARNINGS_KEY = 'mti6_mining_earnings_v1';
const MAX_RECORDS = 500;

export function validateMiningEarning(
  input: { appId: string; kind: string; amount: number; unit: string; note?: string },
  cards: MiningAppCard[] = MINING_APP_CARDS,
): { ok: true; record: Omit<MiningEarningRecord, 'id' | 'recordedAt'> } | { ok: false; errors: string[] } {
  const errors: string[] = [];
  const card = cards.find((x) => x.id === input.appId);
  if (!card) errors.push('unknown app — pick a catalogued card');
  if (card?.joinState === 'DO_NOT_JOIN') errors.push('closed app — earnings cannot be recorded against a do-not-join warning');
  if (input.kind !== 'EARNING' && input.kind !== 'GIFT') errors.push('kind must be EARNING or GIFT');
  if (!Number.isFinite(input.amount) || input.amount <= 0) errors.push('amount must be a positive recorded number');
  if (!input.unit.trim()) errors.push('unit required (BTC, USD, gift card…)');
  if (/seed phrase|private key|mnemonic/i.test(input.note ?? '')) errors.push('secret-shaped note refused');
  if (errors.length) return { ok: false, errors };
  return {
    ok: true,
    record: {
      appId: input.appId, kind: input.kind as 'EARNING' | 'GIFT',
      amount: input.amount, unit: input.unit.trim().slice(0, 24),
      note: (input.note ?? '').trim().slice(0, 200),
    },
  };
}

export function loadMiningEarnings(
  storage: Pick<Storage, 'getItem'> | null =
    typeof localStorage !== 'undefined' ? localStorage : null,
): MiningEarningRecord[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(MINING_EARNINGS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter(
      (r) => r && typeof r.appId === 'string' && Number.isFinite(r.amount) && r.amount > 0,
    ).slice(0, MAX_RECORDS) : [];
  } catch { return []; }
}

export function recordMiningEarning(
  input: { appId: string; kind: string; amount: number; unit: string; note?: string },
  storage: Pick<Storage, 'getItem' | 'setItem'> | null =
    typeof localStorage !== 'undefined' ? localStorage : null,
  now: Date = new Date(),
): { ok: true; records: MiningEarningRecord[] } | { ok: false; errors: string[] } {
  const v = validateMiningEarning(input);
  if (!v.ok) return v;
  if (!storage) return { ok: false, errors: ['storage unavailable — record not saved'] };
  const records = loadMiningEarnings(storage);
  records.unshift({
    ...v.record,
    id: `mine-${now.getTime()}-${records.length}`,
    recordedAt: now.toISOString(),
  });
  const capped = records.slice(0, MAX_RECORDS);
  storage.setItem(MINING_EARNINGS_KEY, JSON.stringify(capped));
  return { ok: true, records: capped };
}

export function miningAppsSummary(records: MiningEarningRecord[] = []) {
  const joinable = MINING_APP_CARDS.filter(
    (x) => x.joinState !== 'DO_NOT_JOIN' && x.ownerEligibility === 'UNKNOWN').length;
  const byUnit = new Map<string, number>();
  for (const r of records) byUnit.set(r.unit, (byUnit.get(r.unit) ?? 0) + r.amount);
  return {
    catalogued: MINING_APP_CARDS.length,
    joinable,
    eligibilityFlagged: MINING_APP_CARDS.filter((x) => x.ownerEligibility === 'REPORTED_EXCLUDED_US').length,
    closedWarnings: MINING_APP_CARDS.filter((x) => x.type === 'CLOSED_DO_NOT_JOIN').length,
    // Derived, never hardcoded.
    verified: MINING_APP_CARDS.filter((x) => (x.joinState as string) === 'VERIFIED').length,
    recordedCount: records.length,
    recordedByUnit: [...byUnit.entries()].map(([unit, total]) => ({ unit, total })),
    display: records.length === 0
      ? `${MINING_APP_CARDS.length} catalogued · ${joinable} joinable by owner · recorded earnings UNKNOWN (none recorded yet)`
      : `${MINING_APP_CARDS.length} catalogued · ${records.length} owner-recorded earning/gift entries`,
  };
}

export const MINING_APPS_LAWS = [
  'Bots never sign up, install, mine, or connect wallets — owner acts himself via official links out.',
  'No guaranteed-return claims; cloud-mining contracts catalogued at zero.',
  'DO_NOT_JOIN entries stay flagged with no join link.',
  'Earnings/gift records are owner-entered evidence only; absence reads UNKNOWN, never $0.',
  'Every app DISCOVERED, never VERIFIED, until owner-recorded payout evidence exists.',
] as const;
