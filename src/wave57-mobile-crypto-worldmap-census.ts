/* Wave57 (2026-12-16, base e95dee7): mobile / Crypto World /
 * World Map census — one verdict composing Wave43 (mobile
 * parity + Crypto 58 + WorldMap partitions), Wave50 Galaxy/
 * Lane B prep self-check, and Wave51 crypto agreement,
 * without changing any of them.
 * Mobile: parity 25/25 is structure, MEASURED_LIVE 0, Galaxy
 * device proof UNMEASURED, Lane B restart claim blocked by
 * session-only layers until Daniel's device session; screens
 * family untouched, no new route/section.
 * Crypto: 58 workspaces, matrix/gap partitions exact, gaps
 * NOT_RECORDED (cost UNKNOWN never zero, unprofiled risk
 * never "safe"), taxonomy crypto=Crypto World, non-crypto
 * money=Earnings never here, execution DISABLED 58/58.
 * WorldMap: home route id `globe` unchanged, rows/layers
 * partition exactly once, UNKNOWN coordinates never 0,0,
 * swap-suspect flagged only, none live, absent input
 * NO_INPUT_SUPPLIED with nulls never zero census.
 * Totals per surface, never summed across universes.
 * Execution DISABLED, canExecute false. Pure composition. */
import {
  wave43Verdict, wave43Violations, type Wave43Input,
} from './wave43-mobile-crypto-worldmap-depth';
import { wave50Violations } from './wave50-mobile-galaxy-laneb-depth';
import {
  crosscheckWave51, wave51Violations, type Wave51Input,
} from './wave51-crypto-world-knowledge-crosscheck';

export const WAVE57_EXECUTION = 'DISABLED' as const;
export interface Wave57Input extends Wave43Input {
  /** Supplied honest Wave51 input; absent = agreement UNMEASURED, never assumed. */
  crosscheck?: Wave51Input;
}

export interface Wave57Census {
  execution: 'DISABLED';
  canExecute: false;
  mobile: {
    parity: string; sectionsTotal: number; measuredLive: number;
    deviceProof: 'UNMEASURED'; galaxyPrepViolations: number;
    restartClaim: 'BLOCKED_UNMEASURED_OWNER_SESSION_OWED';
  };
  crypto: {
    total: number; complete: number; withGaps: number;
    checkCells: number; executionDisabled: number;
    wave51Agrees: boolean | null;
    wave51State: 'MEASURED_FROM_SUPPLIED_INPUT' | 'UNMEASURED_NO_INPUT_SUPPLIED';
  };
  worldMap: {
    state: string; rowsTotal: number | null;
    layersTotal: number | null; noneLive: true;
    routeId: 'globe';
  };
  /** Per-surface totals only; no grand total exists. */
  totalsBySurface: { mobile: number; crypto: number; worldmap: number | null };
  violations: string[];
  note: string;
}

export function wave57Census(input: Wave57Input = {}): Wave57Census {
  const w43 = wave43Verdict(input);
  const w51 = input.crosscheck ? crosscheckWave51(input.crosscheck) : null;
  const galaxyViolations = wave50Violations();
  const violations: string[] = [
    ...wave43Violations(input).map((v) => `wave43:${v}`),
    ...galaxyViolations.map((v) => `wave50:${v}`),
    ...(input.crosscheck
      ? wave51Violations(input.crosscheck).map((v) => `wave51:${v}`) : []),
  ];
  if (w43.mobile.parity !== '25/25') violations.push('mobile-parity-drift');
  if (w43.mobile.measuredLive !== 0) violations.push('mobile-measured-live-claimed');
  if (w43.mobile.deviceProof !== 'UNMEASURED') violations.push('device-proof-promoted');
  if (w43.crypto.total !== 58 || w43.crypto.executionDisabled !== 58)
    violations.push('crypto-universe-drift');
  if (w43.crypto.complete + w43.crypto.withGaps !== w43.crypto.total)
    violations.push('crypto-gap-partition');
  if (w51 && !w51.cryptoAgreement.agrees) violations.push('crypto-wave51-disagreement');
  if (w43.worldMap.noneLive !== true) violations.push('worldmap-live-claimed');
  if (!input.layers && !input.rows
    && (w43.worldMap.rowsTotal !== null || w43.worldMap.state !== 'NO_INPUT_SUPPLIED'))
    violations.push('worldmap-absent-input-not-null');
  return {
    execution: 'DISABLED', canExecute: false,
    mobile: {
      parity: w43.mobile.parity,
      sectionsTotal: w43.mobile.sectionsTotal,
      measuredLive: w43.mobile.measuredLive,
      deviceProof: 'UNMEASURED',
      galaxyPrepViolations: galaxyViolations.length,
      restartClaim: 'BLOCKED_UNMEASURED_OWNER_SESSION_OWED',
    },
    crypto: {
      total: w43.crypto.total, complete: w43.crypto.complete,
      withGaps: w43.crypto.withGaps, checkCells: w43.crypto.checkCells,
      executionDisabled: w43.crypto.executionDisabled,
      wave51Agrees: w51 ? w51.cryptoAgreement.agrees : null,
      wave51State: w51 ? 'MEASURED_FROM_SUPPLIED_INPUT' : 'UNMEASURED_NO_INPUT_SUPPLIED',
    },
    worldMap: {
      state: w43.worldMap.state, rowsTotal: w43.worldMap.rowsTotal,
      layersTotal: w43.worldMap.layersTotal, noneLive: true,
      routeId: 'globe',
    },
    totalsBySurface: {
      mobile: w43.mobile.sectionsTotal, crypto: w43.crypto.total,
      worldmap: w43.worldMap.rowsTotal,
    },
    violations,
    note: 'Census only: mobile parity 25/25 structure with MEASURED_LIVE 0 and Galaxy device proof UNMEASURED (restart claim blocked, owner session owed), Crypto World 58 partitions exact with gaps NOT_RECORDED and execution DISABLED 58/58, World Map route globe partitions exactly once with none live and absent input null. Totals per surface, never summed. Execution DISABLED.',
  };
}

export function wave57Violations(input: Wave57Input = {}): string[] {
  const c = wave57Census(input);
  const bad = [...c.violations];
  if ('grandTotal' in c) bad.push('grand-total-fabricated');
  if (c.execution !== 'DISABLED' || c.canExecute !== false)
    bad.push('execution-not-disabled');
  return bad;
}
