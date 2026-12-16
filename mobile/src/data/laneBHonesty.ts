/**
 * Lane B persistence honesty audit (Wave 25, 2026-12-16).
 *
 * The Lane B adapter (mobile/src/storage/adapter.ts) reports
 * measured BackendState per layer: PERSISTED_NATIVE only
 * after a native open+probe on the device that ran it,
 * SESSION_ONLY_NOT_PERSISTED for the in-memory fallback,
 * UNAVAILABLE_NATIVE_MODULE when secrets must refuse.
 * This audit checks CLAIMS made about those layers (captions,
 * docs, status lines) against the measured states:
 *  - SESSION_ONLY claimed as saved/persisted/survives-restart
 *    is a defect: session values die with the session, and
 *    the Galaxy restart proof is still Daniel's (UNMEASURED).
 *  - PERSISTED_NATIVE claimed without probe evidence
 *    (measuredAtMs + device class) is UNVERIFIED_CLAIM: the
 *    adapter's word on THIS device is measured, a caption
 *    repeating it for another device/build is not.
 *  - Secrets UNAVAILABLE claimed as stored anywhere is a
 *    defect: unavailable means refused outright, never
 *    parked in memory/kv. Secrets layer holding provider
 *    keys is a defect at any state (session-token class
 *    only, never provider keys on device).
 *  - Reactive (Zustand) state must equal the kv layer state;
 *    a reactive PERSISTED claim over session-only kv is a
 *    defect (persist rides the kv seam exactly).
 *  - No layer state, however measured, proves Galaxy restart
 *    persistence: that verdict stays UNMEASURED here until
 *    Daniel's device session (Wave 13/25 galaxy prep).
 *
 * Pure classification over measured inputs. Writes no store,
 * fetches nothing. Execution DISABLED, canExecute false.
 */
import type { BackendState, StorageNamespace } from '../storage/adapter';

export interface LaneBLayerClaim {
  namespace: StorageNamespace;
  measuredState: BackendState;
  /** Claim text from a caption/doc/status line, if any. */
  claimedLabel?: string | null;
  probeMeasuredAtMs?: number | null;
  probeDeviceClass?: string | null;
  /** What the secrets layer is claimed to hold, if stated. */
  secretsTenantClaim?: string | null;
}

export interface LaneBHonestyVerdict {
  layers: { namespace: StorageNamespace; measuredState: BackendState; honestLabel: string }[];
  reactiveMatchesKv: boolean | null;
  galaxyRestartProof: 'UNMEASURED';
  defects: string[];
  label: string;
  execution: 'DISABLED';
  canExecute: false;
}

const PERSIST_CLAIM_RE = /\b(saved|persisted|survives restart|stored on device|backed up)\b/i;

export function auditLaneBHonesty(
  claims: LaneBLayerClaim[],
  reactiveState?: BackendState | null,
): LaneBHonestyVerdict {
  const defects: string[] = [];
  const layers = claims.map((c) => {
    const claim = c.claimedLabel ?? '';
    if (c.measuredState === 'SESSION_ONLY_NOT_PERSISTED' && PERSIST_CLAIM_RE.test(claim)) {
      defects.push(`SESSION_ONLY_OVERCLAIM ${c.namespace} — measured SESSION_ONLY_NOT_PERSISTED but claimed "${claim}"; session values are not saved and do not survive restart`);
    }
    if (c.measuredState === 'UNAVAILABLE_NATIVE_MODULE' && PERSIST_CLAIM_RE.test(claim)) {
      defects.push(`UNAVAILABLE_OVERCLAIM ${c.namespace} — native module unavailable (refused outright, nothing stored) but claimed "${claim}"`);
    }
    if (c.measuredState === 'PERSISTED_NATIVE'
      && (!c.probeMeasuredAtMs || !c.probeDeviceClass)) {
      defects.push(`UNVERIFIED_CLAIM ${c.namespace} — PERSISTED_NATIVE without probe evidence (measuredAtMs + device class); measured on one device is not a claim for another`);
    }
    if (c.namespace === 'secrets' && c.secretsTenantClaim
      && /provider|api[_ -]?key/i.test(c.secretsTenantClaim)) {
      defects.push('SECRETS_TENANT_DEFECT — secrets layer is session-token class only, never provider keys on device');
    }
    const honestLabel = c.measuredState === 'PERSISTED_NATIVE'
      ? `${c.namespace}: PERSISTED_NATIVE (measured probe on ${c.probeDeviceClass ?? 'this device'}; dies on uninstall, no backup/sync; Galaxy restart proof still UNMEASURED)`
      : c.measuredState === 'SESSION_ONLY_NOT_PERSISTED'
        ? `${c.namespace}: SESSION_ONLY_NOT_PERSISTED (in memory this session only; development build required for native storage)`
        : `${c.namespace}: UNAVAILABLE_NATIVE_MODULE (refused outright; nothing is stored)`;
    return { namespace: c.namespace, measuredState: c.measuredState, honestLabel };
  });

  const kv = claims.find((c) => c.namespace === 'kv');
  let reactiveMatchesKv: boolean | null = null;
  if (reactiveState && kv) {
    reactiveMatchesKv = reactiveState === kv.measuredState;
    if (!reactiveMatchesKv) {
      defects.push(`REACTIVE_KV_MISMATCH — reactive state ${reactiveState} != kv measured ${kv.measuredState}; Zustand persist rides the kv seam exactly`);
    }
  }

  return {
    layers,
    reactiveMatchesKv,
    galaxyRestartProof: 'UNMEASURED',
    defects,
    label: `LANE B HONESTY ${layers.map((l) => `${l.namespace}=${l.measuredState}`).join(' ')}; `
      + `Galaxy restart proof UNMEASURED (Daniel's device session); ${defects.length} defect(s); execution DISABLED`,
    execution: 'DISABLED',
    canExecute: false,
  };
}
