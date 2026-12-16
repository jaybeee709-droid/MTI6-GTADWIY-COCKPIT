/* Wave 45 Wallet / MoneyRadar / Browser shadow / F4 depth
 * (2026-12-16, base 3f35e5f).
 *
 * Composition over the Wave31 pure audits plus new figure-claim
 * and shadow-partition classifiers. Flags only: execution
 * DISABLED, canExecute false, EXECUTE disabled, no address
 * invented or adopted, totals never summed, numeric return/APY
 * figures quarantined (pipeline caps at PREPARED), Browser
 * Stage 0 shadow only (allowed never true, no live fetch, no
 * sign-in/click/submit), F4 enforcement/gate/dual-write OFF.
 * UNKNOWN / NO_DATA is never zero; a measured zero stays a
 * measured zero only on a MEASURED read. Pure: no storage,
 * network, dispatch, or execution; `now` is handed in. */
import { auditWalletW31, walletW31Violations } from './wallet-crosscheck-w31';
import {
  auditBoardW31, moneyRadarW31Violations, stageCapMatrix,
} from './moneyradar-crosscheck-w31';
import {
  auditBrowserW31, browserW31Violations,
} from './browser-crosscheck-w31';
import { endpointMatrix } from './ledger-crosscheck-w31';

export const WAVE45_EXECUTION = 'DISABLED' as const;

/* ---- Figure claims: a number is shown only when measured ---- */

export interface FigureClaim45 {
  state?: string | null;
  amount?: string | number | null;
  freshness?: string | null;
  /** Any claimed APY / return / yield figure. Always refused:
   *  numeric returns are forbidden in the Opportunities model. */
  claimedReturnFigure?: string | number | null;
  /** Caller claims a summed total across reads. Never summed. */
  claimedTotal?: string | number | null;
}

export interface FigureVerdict45 {
  state: 'MEASURED_FIGURE' | 'NO_DATA_NOT_ZERO' | 'QUARANTINED_FIGURE' | 'INVALID';
  showAmount: boolean;
  reasons: string[];
  canExecute: false;
}

const hasFigure = (v: unknown): boolean =>
  v !== null && v !== undefined && String(v).trim() !== '';

export function classifyFigureClaim45(c: FigureClaim45): FigureVerdict45 {
  const reasons: string[] = [];
  const base = { reasons, canExecute: false } as const;
  if (hasFigure(c.claimedReturnFigure)) {
    reasons.push('return-figure-forbidden (no APY/return figure is derived or shown; pipeline caps at PREPARED)');
    return { ...base, state: 'QUARANTINED_FIGURE', showAmount: false };
  }
  if (hasFigure(c.claimedTotal)) {
    reasons.push('total-never-summed (per-read honesty only; a summed total invents a balance)');
    return { ...base, state: 'QUARANTINED_FIGURE', showAmount: false };
  }
  if (c.state === 'MEASURED') {
    if (!hasFigure(c.amount) || !Number.isFinite(Number(c.amount))) {
      reasons.push('measured-without-figure (MEASURED with no finite amount is INVALID, not zero)');
      return { ...base, state: 'INVALID', showAmount: false };
    }
    if (c.freshness !== 'FRESH') {
      reasons.push(`measured-not-fresh:${String(c.freshness ?? 'UNKNOWN')} (figure held back; stale/unknown freshness is not current)`);
      return { ...base, state: 'QUARANTINED_FIGURE', showAmount: false };
    }
    return { ...base, state: 'MEASURED_FIGURE', showAmount: true };
  }
  if (hasFigure(c.amount)) {
    reasons.push(`figure-on-${String(c.state ?? 'UNKNOWN')}-read (a figure rides only a MEASURED read; quarantined, never shown)`);
    return { ...base, state: 'QUARANTINED_FIGURE', showAmount: false };
  }
  reasons.push('no-data-not-zero (unconnected/unmeasured amount is NO_DATA, never $0.00)');
  return { ...base, state: 'NO_DATA_NOT_ZERO', showAmount: false };
}

/* ---- Shadow partition: WOULD_* verdicts, allowed never true ---- */

export interface ShadowPartition45 {
  checked: number;
  wouldAllow: number;
  wouldDeny: number;
  otherVerdicts: number;
  allowedTrue: number;
  liveFetchClaimed: number;
  partitionExact: boolean;
  liveFetch: false;
  execution: 'DISABLED';
}

export function shadowPartition45(
  records: readonly unknown[] = [],
): ShadowPartition45 {
  let wouldAllow = 0; let wouldDeny = 0; let other = 0;
  let allowedTrue = 0; let liveFetchClaimed = 0;
  for (const r of records) {
    const rec = (r ?? {}) as Record<string, unknown>;
    if (rec.verdict === 'WOULD_ALLOW') wouldAllow++;
    else if (rec.verdict === 'WOULD_DENY') wouldDeny++;
    else other++;
    if (rec.allowed === true) allowedTrue++;
    if (rec.liveFetch === true || rec.execution === 'FETCHED'
      || rec.execution === 'EXECUTED') liveFetchClaimed++;
  }
  return {
    checked: records.length, wouldAllow, wouldDeny,
    otherVerdicts: other, allowedTrue, liveFetchClaimed,
    partitionExact: wouldAllow + wouldDeny + other === records.length,
    liveFetch: false, execution: 'DISABLED',
  };
}

/* ---- Composed cross-check ---- */

export interface Wave45Input {
  walletReads?: readonly unknown[];
  shadowRecords?: readonly unknown[];
  figureClaims?: readonly FigureClaim45[];
  now?: number;
}

export interface Wave45Crosscheck {
  wallet: ReturnType<typeof auditWalletW31>;
  moneyRadar: {
    cap: 'PREPARED';
    pastCapAllCapped: boolean;
    board: ReturnType<typeof auditBoardW31>;
    execution: 'DISABLED';
  };
  browser: ReturnType<typeof auditBrowserW31>;
  shadow: ShadowPartition45;
  figures: FigureVerdict45[];
  f4: {
    endpoints: ReturnType<typeof endpointMatrix>;
    enforcement: false; gate: false; dualWrite: false;
    mode: 'SHADOW_READ_ONLY_PREP';
  };
  execution: 'DISABLED';
  canExecute: false;
  liveFetch: false;
  runtimeActivation: 'NOT_ACTIVATED';
}

export function crosscheckWave45(input: Wave45Input = {}): Wave45Crosscheck {
  const now = input.now ?? Date.now();
  const matrix = stageCapMatrix();
  return {
    wallet: auditWalletW31(input.walletReads ?? [], now),
    moneyRadar: {
      cap: 'PREPARED',
      pastCapAllCapped: matrix.pastCap.every((r) => r.stage === 'PREPARED'),
      board: auditBoardW31(),
      execution: 'DISABLED',
    },
    browser: auditBrowserW31(),
    shadow: shadowPartition45(input.shadowRecords ?? []),
    figures: (input.figureClaims ?? []).map(classifyFigureClaim45),
    f4: {
      endpoints: endpointMatrix(),
      enforcement: false, gate: false, dualWrite: false,
      mode: 'SHADOW_READ_ONLY_PREP',
    },
    execution: 'DISABLED', canExecute: false, liveFetch: false,
    runtimeActivation: 'NOT_ACTIVATED',
  };
}

export function wave45Violations(input: Wave45Input = {}): string[] {
  const now = input.now ?? Date.now();
  const c = crosscheckWave45(input);
  const bad: string[] = [];
  bad.push(...walletW31Violations(input.walletReads ?? [], now)
    .map((v) => `wallet:${v}`));
  bad.push(...moneyRadarW31Violations().map((v) => `moneyradar:${v}`));
  bad.push(...browserW31Violations(input.shadowRecords ?? [])
    .map((v) => `browser:${v}`));
  if (c.wallet.canExecute !== false || c.wallet.executeState !== 'DISABLED')
    bad.push('wallet-execute-not-disabled');
  if (c.wallet.addressInvented !== false) bad.push('wallet-address-invented');
  if (c.wallet.total !== null) bad.push('wallet-total-summed');
  if (!c.moneyRadar.pastCapAllCapped) bad.push('moneyradar-past-cap-uncapped');
  if (c.moneyRadar.board.violations.length)
    bad.push(...c.moneyRadar.board.violations.map((v) => `board:${v}`));
  if (c.shadow.allowedTrue > 0) bad.push('shadow-allowed-true');
  if (c.shadow.liveFetchClaimed > 0) bad.push('shadow-live-fetch-claimed');
  if (!c.shadow.partitionExact) bad.push('shadow-partition');
  if (c.f4.endpoints.accepted !== c.f4.endpoints.acceptedTotal)
    bad.push('f4-endpoint-accepted');
  if (c.f4.endpoints.refused !== c.f4.endpoints.refusedTotal)
    bad.push('f4-endpoint-refused');
  if (c.execution !== 'DISABLED' || c.canExecute !== false
    || c.liveFetch !== false) bad.push('envelope-drift');
  return bad;
}
