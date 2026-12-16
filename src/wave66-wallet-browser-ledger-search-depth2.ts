/* Wave66 Wallet/Browser/F4/Search depth2 (2026-12-16, base e95dee7).
 * Wave53 classified each surface; Wave66 adds evidence freshness
 * and cross-surface contradiction detection, the two ways an honest
 * census still rounds up:
 *  - Stale evidence: a measurement older than its window (or with
 *    no attestation time) is STALE/UNKNOWN freshness, never current.
 *    "0 stale" is claimed only when the freshness check actually ran.
 *  - Contradictions: PREPARED + executed-claimed, shadow WOULD_ALLOW
 *    + live-fetch-claimed, attested ledger + unauthenticated, gated
 *    search phase + live-claimed, measured balance + no wallet —
 *    each pair is a defect, never averaged away.
 * Pure classification of supplied evidence: nothing connects,
 * fetches, signs, submits, spends, or reads a key value.
 * Execution DISABLED. */
import { CAN_EXECUTE } from './wallet-pipeline';

export type Freshness = 'FRESH_MEASURED' | 'STALE_MEASURED' | 'UNKNOWN_NO_ATTESTATION_TIME' | 'UNMEASURED';
export interface TimedEvidence { attestedAtMs?: number; windowMs?: number }
export interface Wave66Evidence {
  nowMs?: number;
  wallet?: TimedEvidence & { addressSupplied: boolean; balanceMeasured: boolean; preparedOnly?: boolean; executedClaimed?: boolean };
  browser?: TimedEvidence & { shadowDecisions: number; liveFetchClaimed?: boolean; signInClaimed?: boolean };
  ledger?: TimedEvidence & { authenticated: boolean; attestedRecords: number; secretShapedRefused: number };
  search?: { phases: { phase: number; liveClaimed: boolean; gated: boolean }[] };
}
export interface Wave66Census {
  state: 'MEASURED_FROM_SUPPLIED_EVIDENCE' | 'NO_INPUT_SUPPLIED';
  freshness: Record<'wallet' | 'browser' | 'ledger', Freshness>;
  staleCheckRan: boolean;
  staleCount: number | 'UNMEASURED';
  contradictions: string[];
  walletAmount: 'NO_DATA' | 'MEASURED_SUPPLIED';
  canExecute: false;
  execution: 'DISABLED';
  label: string;
}
function freshnessOf(e: TimedEvidence | undefined, nowMs: number | undefined): Freshness {
  if (!e) return 'UNMEASURED';
  if (e.attestedAtMs === undefined || nowMs === undefined) return 'UNKNOWN_NO_ATTESTATION_TIME';
  const window = e.windowMs ?? 0;
  return nowMs - e.attestedAtMs <= window ? 'FRESH_MEASURED' : 'STALE_MEASURED';
}
export function wave66Census(evidence: Wave66Evidence = {}): Wave66Census {
  const contradictions: string[] = [];
  const hasInput = Boolean(evidence.wallet || evidence.browser || evidence.ledger || evidence.search);
  if (CAN_EXECUTE !== false) contradictions.push('CRITICAL: CAN_EXECUTE is not false');
  const w = evidence.wallet;
  if (w?.executedClaimed) contradictions.push('wallet executed claimed — EXECUTE is disabled by design, preparation is the ceiling');
  if (w?.balanceMeasured && !w.addressSupplied) contradictions.push('measured balance without a supplied wallet — amount stays NO_DATA, no address invented');
  const b = evidence.browser;
  if (b?.liveFetchClaimed) contradictions.push('browser live fetch claimed — Stage 0 shadow only, live fetch needs its own ruling');
  if (b?.signInClaimed) contradictions.push('browser sign-in claimed — bots do not sign in or submit forms at Stage 0');
  const l = evidence.ledger;
  if (l && !l.authenticated && l.attestedRecords > 0) contradictions.push('attested ledger records without authentication — unauthenticated access is denied, never counted verified');
  for (const p of evidence.search?.phases ?? []) {
    if (p.gated && p.liveClaimed) contradictions.push(`search phase ${p.phase} gated and live-claimed — gated is NOT_CONNECTED until its own ruling`);
    if (p.phase >= 2 && p.liveClaimed && !p.gated) contradictions.push(`search phase ${p.phase} live-claimed ungated — Phases 2-4 stay gated until their own ruling`);
  }
  const freshness = {
    wallet: freshnessOf(w, evidence.nowMs),
    browser: freshnessOf(b, evidence.nowMs),
    ledger: freshnessOf(l, evidence.nowMs),
  };
  const staleCheckRan = evidence.nowMs !== undefined && hasInput;
  const staleCount = staleCheckRan
    ? Object.values(freshness).filter((f) => f === 'STALE_MEASURED').length
    : 'UNMEASURED' as const;
  return {
    state: hasInput ? 'MEASURED_FROM_SUPPLIED_EVIDENCE' : 'NO_INPUT_SUPPLIED',
    freshness, staleCheckRan, staleCount, contradictions,
    walletAmount: w?.addressSupplied && w.balanceMeasured ? 'MEASURED_SUPPLIED' : 'NO_DATA',
    canExecute: false, execution: 'DISABLED',
    label: 'Stale is measured, UNKNOWN freshness is not fresh, 0 stale only when the check ran; '
      + 'contradictions are defects, never averaged. Execution DISABLED.',
  };
}
export function wave66Violations(c: Wave66Census): string[] {
  const v: string[] = [];
  if (c.canExecute !== false || c.execution !== 'DISABLED') v.push('execution-not-disabled');
  if (!c.staleCheckRan && c.staleCount !== 'UNMEASURED') v.push('stale-zero-claimed-without-check');
  if (c.staleCheckRan && typeof c.staleCount === 'number') {
    const actual = Object.values(c.freshness).filter((f) => f === 'STALE_MEASURED').length;
    if (c.staleCount !== actual) v.push('stale-count-mismatch');
  }
  return v;
}
