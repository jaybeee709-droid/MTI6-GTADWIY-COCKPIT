/* Wave75 (2026-12-16, base 55a8f4f): mobile completion
 * census. Composes Wave57 census whole (parity 25/25
 * structure, MEASURED_LIVE 0, Galaxy device proof
 * UNMEASURED, restart claim BLOCKED_UNMEASURED, Crypto 58
 * execution DISABLED 58/58, WorldMap route globe none
 * live) and names completion honestly in two universes:
 * structure completion is measured from code; device
 * completion is UNMEASURED until Daniel's Galaxy A14 5G
 * session (rendered 360px, restart persistence, preview
 * unlock-and-approve). Structure-complete is never
 * device-proven, totals per surface never summed, no new
 * section/route/screen. Execution DISABLED, canExecute
 * false. Pure composition, fetches nothing. */
import {
  wave57Census, wave57Violations, type Wave57Input,
} from './wave57-mobile-crypto-worldmap-census';

export const WAVE75_EXECUTION = 'DISABLED' as const;

export interface Wave75Census {
  execution: 'DISABLED';
  canExecute: false;
  structure: {
    parity: string;
    sectionsTotal: number;
    state: 'STRUCTURE_COMPLETE_MEASURED_FROM_CODE';
    measuredLive: number;
  };
  device: {
    proof: 'UNMEASURED';
    restartClaim: string;
    galaxyPrepViolations: number;
    ownerSessionOwed: string[];
  };
  crypto: { total: number; executionDisabled: number };
  worldMap: { routeId: 'globe'; noneLive: true; rowsTotal: number | null };
  totalsBySurface: { mobile: number; crypto: number; worldmap: number | null };
  violations: string[];
  note: string;
}

export function wave75MobileCompletion(
  input: Wave57Input = {},
): Wave75Census {
  const w57 = wave57Census(input);
  const violations: string[] = [...w57.violations];
  if (w57.mobile.parity !== '25/25') violations.push('mobile-parity-drift');
  if (w57.mobile.measuredLive !== 0) violations.push('measured-live-claimed');
  if (w57.mobile.deviceProof !== 'UNMEASURED') violations.push('device-proof-promoted');
  if (w57.crypto.executionDisabled !== 58) violations.push('crypto-execution-drift');
  return {
    execution: 'DISABLED', canExecute: false,
    structure: {
      parity: w57.mobile.parity,
      sectionsTotal: w57.mobile.sectionsTotal,
      state: 'STRUCTURE_COMPLETE_MEASURED_FROM_CODE',
      measuredLive: w57.mobile.measuredLive,
    },
    device: {
      proof: 'UNMEASURED',
      restartClaim: w57.mobile.restartClaim,
      galaxyPrepViolations: w57.mobile.galaxyPrepViolations,
      ownerSessionOwed: [
        'Rendered 360px check on Galaxy A14 5G (UNMEASURED here)',
        'Galaxy restart persistence proof, Lane B native slice (UNMEASURED here; kv session-only never relabelled persisted)',
        'Preview unlock-and-approve click, Browser Manager shadow (UNMEASURED here)',
      ],
    },
    crypto: { total: w57.crypto.total, executionDisabled: w57.crypto.executionDisabled },
    worldMap: { routeId: 'globe', noneLive: true, rowsTotal: w57.worldMap.rowsTotal },
    totalsBySurface: { ...w57.totalsBySurface },
    violations,
    note: 'Mobile completion census only: structure 25/25 measured from code is not device proof; Galaxy proof UNMEASURED, restart BLOCKED_UNMEASURED, MEASURED_LIVE 0, totals per surface never summed. Execution DISABLED.',
  };
}

export function wave75Violations(input: Wave57Input = {}): string[] {
  const c = wave75MobileCompletion(input);
  const bad = [...c.violations, ...wave57Violations(input).map((v) => `wave57:${v}`)];
  if ('grandTotal' in c || 'grandTotal' in c.totalsBySurface) bad.push('grand-total-fabricated');
  if (c.device.proof !== 'UNMEASURED') bad.push('device-proof-promoted');
  if (c.execution !== 'DISABLED' || c.canExecute !== false) bad.push('execution-not-disabled');
  return [...new Set(bad)];
}
