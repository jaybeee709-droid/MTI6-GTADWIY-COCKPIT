/* Wave53 Wallet/Browser/F4/Search depth (2026-12-16, base 3f35e5f).
 * One honest census across four surfaces that must never round up:
 *  - Wallet: observation/preparation only; EXECUTE disabled by
 *    design, an unconnected amount is NO_DATA never $0.00, and no
 *    address is invented when none is supplied.
 *  - Browser: Stage 0 shadow only — WOULD_ALLOW/WOULD_DENY are
 *    recorded decisions, never a live fetch, sign-in, or submit.
 *  - F4 Work Ledger: unauthenticated access is denied; a record
 *    without a hash-chain attestation is UNVERIFIED, never
 *    counted as verified, and secret-shaped values are refused.
 *  - Search: later phases stay gated until their own ruling;
 *    a gated phase is NOT_CONNECTED, never silently live.
 * Pure classification of supplied evidence: nothing connects,
 * fetches, signs, submits, spends, or reads a key value.
 * Execution DISABLED. */
import { CAN_EXECUTE } from './wallet-pipeline';

export type WalletEvidenceState =
  | 'NO_WALLET_SUPPLIED' | 'OBSERVED_READ_ONLY' | 'PREPARED_NOT_EXECUTED';
export type BrowserShadowDecision = 'WOULD_ALLOW' | 'WOULD_DENY' | 'UNMEASURED';
export type LedgerRecordState =
  | 'HASH_CHAIN_ATTESTED' | 'UNVERIFIED_NO_ATTESTATION' | 'REFUSED_SECRET_SHAPED';
export type SearchPhaseState = 'LIVE_MEASURED' | 'NOT_CONNECTED_GATED' | 'UNKNOWN';

export interface Wave53Evidence {
  wallet?: { addressSupplied: boolean; balanceMeasured: boolean; preparedOnly?: boolean };
  browser?: { decisions: BrowserShadowDecision[]; liveFetchClaimed?: boolean };
  ledger?: { authenticated: boolean; records: { attested: boolean; secretShaped?: boolean }[] };
  search?: { phases: { phase: number; state: SearchPhaseState }[] };
}

export interface Wave53Census {
  state: 'MEASURED_FROM_SUPPLIED_EVIDENCE' | 'NO_INPUT_SUPPLIED';
  walletState: WalletEvidenceState;
  walletAmount: 'NO_DATA' | 'MEASURED_SUPPLIED';
  walletAddressInvented: false;
  browserShadow: Record<BrowserShadowDecision, number>;
  browserLiveFetch: 'NOT_PERFORMED_SHADOW_ONLY';
  ledgerState: 'AUTHENTICATED_SUPPLIED' | 'UNAUTHENTICATED_DENIED' | 'NO_INPUT_SUPPLIED';
  ledgerRecords: Record<LedgerRecordState, number>;
  searchPhases: Record<SearchPhaseState, number>;
  defects: string[];
  canExecute: false;
  execution: 'DISABLED';
  label: string;
}

const zeroBrowser = (): Record<BrowserShadowDecision, number> =>
  ({ WOULD_ALLOW: 0, WOULD_DENY: 0, UNMEASURED: 0 });
const zeroLedger = (): Record<LedgerRecordState, number> =>
  ({ HASH_CHAIN_ATTESTED: 0, UNVERIFIED_NO_ATTESTATION: 0, REFUSED_SECRET_SHAPED: 0 });
const zeroSearch = (): Record<SearchPhaseState, number> =>
  ({ LIVE_MEASURED: 0, NOT_CONNECTED_GATED: 0, UNKNOWN: 0 });

export function wave53Census(evidence: Wave53Evidence = {}): Wave53Census {
  const defects: string[] = [];
  const hasInput = Boolean(evidence.wallet || evidence.browser || evidence.ledger || evidence.search);

  const walletState: WalletEvidenceState = !evidence.wallet?.addressSupplied
    ? 'NO_WALLET_SUPPLIED'
    : evidence.wallet.preparedOnly ? 'PREPARED_NOT_EXECUTED' : 'OBSERVED_READ_ONLY';
  const walletAmount = evidence.wallet?.addressSupplied && evidence.wallet.balanceMeasured
    ? 'MEASURED_SUPPLIED' : 'NO_DATA';
  if (CAN_EXECUTE !== false) defects.push('CRITICAL: CAN_EXECUTE is not false');

  const browserShadow = zeroBrowser();
  for (const d of evidence.browser?.decisions ?? []) browserShadow[d] += 1;
  if (evidence.browser?.liveFetchClaimed) {
    defects.push('browser live fetch claimed — Stage 0 is shadow only, live fetch needs its own ruling');
  }

  const ledgerRecords = zeroLedger();
  let ledgerState: Wave53Census['ledgerState'] = 'NO_INPUT_SUPPLIED';
  if (evidence.ledger) {
    ledgerState = evidence.ledger.authenticated ? 'AUTHENTICATED_SUPPLIED' : 'UNAUTHENTICATED_DENIED';
    if (!evidence.ledger.authenticated && evidence.ledger.records.length > 0) {
      defects.push('ledger records supplied without authentication — unauthenticated access is denied, records not counted as verified');
    }
    for (const r of evidence.ledger.records) {
      if (r.secretShaped) ledgerRecords.REFUSED_SECRET_SHAPED += 1;
      else if (r.attested && evidence.ledger.authenticated) ledgerRecords.HASH_CHAIN_ATTESTED += 1;
      else ledgerRecords.UNVERIFIED_NO_ATTESTATION += 1;
    }
  }

  const searchPhases = zeroSearch();
  for (const p of evidence.search?.phases ?? []) {
    searchPhases[p.state] += 1;
    if (p.phase >= 2 && p.state === 'LIVE_MEASURED') {
      defects.push(`search phase ${p.phase} claimed live — Phases 2-4 stay gated until their own ruling`);
    }
  }

  return {
    state: hasInput ? 'MEASURED_FROM_SUPPLIED_EVIDENCE' : 'NO_INPUT_SUPPLIED',
    walletState, walletAmount, walletAddressInvented: false,
    browserShadow, browserLiveFetch: 'NOT_PERFORMED_SHADOW_ONLY',
    ledgerState, ledgerRecords, searchPhases, defects,
    canExecute: false, execution: 'DISABLED',
    label: 'Wallet NO_DATA is never $0.00; browser shadow is never a live fetch; '
      + 'unattested ledger records are UNVERIFIED; gated search is NOT_CONNECTED. Execution DISABLED.',
  };
}

export function wave53Violations(c: Wave53Census): string[] {
  const v: string[] = [];
  if (c.canExecute !== false || c.execution !== 'DISABLED') v.push('execution-not-disabled');
  if (c.walletState === 'NO_WALLET_SUPPLIED' && c.walletAmount !== 'NO_DATA') v.push('no-wallet-amount-claimed');
  if (c.walletAddressInvented !== false) v.push('wallet-address-invented');
  if (c.browserLiveFetch !== 'NOT_PERFORMED_SHADOW_ONLY') v.push('browser-live-fetch-claimed');
  if (c.ledgerState === 'UNAUTHENTICATED_DENIED' && c.ledgerRecords.HASH_CHAIN_ATTESTED > 0) {
    v.push('unauthenticated-ledger-counted-verified');
  }
  const browserTotal = Object.values(c.browserShadow).reduce((n, x) => n + x, 0);
  if (!Number.isFinite(browserTotal) || browserTotal < 0) v.push('browser-partition-broken');
  return v;
}
