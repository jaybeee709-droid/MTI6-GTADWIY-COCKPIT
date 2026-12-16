/* Wave59 (2026-12-16, base e95dee7): Wallet / MoneyRadar /
 * Browser shadow / F4 shadow census — composing Wave45
 * cross-check whole with Wave53 evidence census, without
 * changing either. Flags only:
 * Wallet: EXECUTE disabled by design, CAN_EXECUTE false,
 * no address invented/adopted, unconnected amount NO_DATA
 * never $0.00, totals never summed, prepared-only caps at
 * PREPARED_NOT_EXECUTED.
 * MoneyRadar: pipeline caps at PREPARED, numeric return/APY
 * figures quarantined, no figure on a non-MEASURED read.
 * Browser: Stage 0 shadow only — WOULD_ALLOW/WOULD_DENY
 * recorded, allowed never true, NO live fetch, no sign-in/
 * click/submit; live fetch needs its own ruling.
 * F4: shadow/read-only prep, enforcement/gate/dual-write
 * OFF, unauthenticated denied, unattested UNVERIFIED,
 * secret-shaped refused; no key value read.
 * UNKNOWN/NO_DATA never zero. Execution DISABLED,
 * runtime NOT_ACTIVATED, canExecute false. Pure. */
import {
  crosscheckWave45, wave45Violations, type Wave45Input,
} from './wave45-wallet-moneyradar-browser-f4';
import {
  wave53Census, wave53Violations, type Wave53Evidence,
} from './wave53-wallet-browser-ledger-search-depth';

export const WAVE59_EXECUTION = 'DISABLED' as const;

export interface Wave59Input {
  wave45?: Wave45Input;
  evidence?: Wave53Evidence;
}

export interface Wave59Census {
  execution: 'DISABLED';
  canExecute: false;
  liveFetch: false;
  runtimeActivation: 'NOT_ACTIVATED';
  wallet: {
    state: string; amount: 'NO_DATA' | 'MEASURED_SUPPLIED';
    addressInvented: false; total: null; executeState: string;
  };
  moneyRadar: { cap: 'PREPARED'; pastCapAllCapped: boolean };
  browser: {
    shadow: Record<string, number>;
    liveFetch: 'NOT_PERFORMED_SHADOW_ONLY';
    allowedTrue: number; liveFetchClaimed: number;
    partitionExact: boolean;
  };
  f4: {
    mode: 'SHADOW_READ_ONLY_PREP';
    enforcement: false; gate: false; dualWrite: false;
    ledgerState: string;
    ledgerRecords: Record<string, number>;
  };
  defects: string[];
  violations: string[];
  note: string;
}

export function wave59Census(input: Wave59Input = {}): Wave59Census {
  const w45 = crosscheckWave45(input.wave45 ?? {});
  const w53 = wave53Census(input.evidence ?? {});
  const violations: string[] = [
    ...wave45Violations(input.wave45 ?? {}).map((v) => `wave45:${v}`),
    ...wave53Violations(w53).map((v) => `wave53:${v}`),
  ];
  if (w45.wallet.canExecute !== false || w45.wallet.executeState !== 'DISABLED')
    violations.push('wallet-execute-not-disabled');
  if (w45.wallet.addressInvented !== false) violations.push('wallet-address-invented');
  if (w45.wallet.total !== null) violations.push('wallet-total-summed');
  if (!w45.moneyRadar.pastCapAllCapped) violations.push('moneyradar-past-cap-uncapped');
  if (w45.shadow.allowedTrue > 0) violations.push('shadow-allowed-true');
  if (w45.shadow.liveFetchClaimed > 0) violations.push('shadow-live-fetch-claimed');
  if (!w45.shadow.partitionExact) violations.push('shadow-partition');
  if (w53.browserLiveFetch !== 'NOT_PERFORMED_SHADOW_ONLY')
    violations.push('browser-live-fetch');
  if (w45.f4.enforcement !== false || w45.f4.gate !== false
    || w45.f4.dualWrite !== false) violations.push('f4-not-shadow-off');
  return {
    execution: 'DISABLED', canExecute: false, liveFetch: false,
    runtimeActivation: 'NOT_ACTIVATED',
    wallet: {
      state: w53.walletState, amount: w53.walletAmount,
      addressInvented: false, total: null,
      executeState: w45.wallet.executeState,
    },
    moneyRadar: {
      cap: 'PREPARED', pastCapAllCapped: w45.moneyRadar.pastCapAllCapped,
    },
    browser: {
      shadow: { ...w53.browserShadow },
      liveFetch: 'NOT_PERFORMED_SHADOW_ONLY',
      allowedTrue: w45.shadow.allowedTrue,
      liveFetchClaimed: w45.shadow.liveFetchClaimed,
      partitionExact: w45.shadow.partitionExact,
    },
    f4: {
      mode: 'SHADOW_READ_ONLY_PREP',
      enforcement: false, gate: false, dualWrite: false,
      ledgerState: w53.ledgerState,
      ledgerRecords: { ...w53.ledgerRecords },
    },
    defects: [...w53.defects],
    violations,
    note: 'Shadow census only: wallet NO_DATA never $0.00 with EXECUTE disabled and no address invented, MoneyRadar capped at PREPARED with return figures quarantined, Browser Stage 0 shadow with no live fetch, F4 shadow/read-only with enforcement/gate/dual-write OFF and unauthenticated denied. Execution DISABLED, runtime NOT_ACTIVATED.',
  };
}

export function wave59Violations(input: Wave59Input = {}): string[] {
  const c = wave59Census(input);
  const bad = [...c.violations];
  if (c.execution !== 'DISABLED' || c.canExecute !== false
    || c.liveFetch !== false) bad.push('envelope-drift');
  if (c.runtimeActivation !== 'NOT_ACTIVATED') bad.push('runtime-activated');
  return bad;
}
