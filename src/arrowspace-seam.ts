/* ArrowSpace spectral-search seam — 2026-12-18.
 *
 * Tiny typed contract ONLY. This module is deliberately imported
 * by nothing in the app graph (bundle margin 0.3KB at 8c12e65):
 * no ArrowSpace runtime, vector code, or index ever ships in the
 * client bundle. ArrowSpace (lambda-tau spectral vector search,
 * Rust/Python) runs OFFLINE to fill lambdaTau scores in an index
 * artifact built by scripts/build-arrowspace-index.mjs; the
 * gateway action arrowspace.search (netlify/functions/
 * mti6-proxy-arrowspace.mjs) reads that artifact server-side.
 *
 * Honest state: NOT_CONNECTED / UNMEASURED / UNVERIFIED until an
 * artifact with real lambdaTau scores is loaded server-side AND a
 * dated gateway probe passes. With no artifact the gateway
 * answers NOT_CONFIGURED and search falls back to the existing
 * in-app search — never fabricated hits. No secrets, no paid
 * embedding API, no external upload of private data, no sign-up.
 * Credits/licence: docs/ARROWSPACE-SEAM.md. Read-only; execution
 * DISABLED. */

export interface ArrowSpaceSeam {
  id: 'gateway.arrowspace';
  provider: 'ArrowSpace';
  family: 'spectral-search';
  gatewayMethods: ['arrowspace.search'];
  /** True once mti6-proxy.mjs dispatches arrowspace.search. The
   *  index artifact itself is still absent (see state). */
  gatewayWired: boolean;
  capability: string;
  accessMode: 'READ_ONLY';
  /** No key, no account. Config is the offline index artifact,
   *  loaded server-side by a later integrator step. */
  keyState: 'NO_KEY_REQUIRED';
  indexArtifact: 'ABSENT';
  fallback: string[];
  state: 'NOT_CONNECTED';
  healthState: 'UNMEASURED';
  verificationState: 'UNVERIFIED';
  execution: 'DISABLED';
  credit: string;
  ownerStep: string;
}

export const ARROWSPACE_SEAM: ArrowSpaceSeam = {
  id: 'gateway.arrowspace',
  provider: 'ArrowSpace',
  family: 'spectral-search',
  gatewayMethods: ['arrowspace.search'],
  gatewayWired: true,
  capability:
    'Spectral (lambda-tau) ranking over an offline-built knowledge ' +
    'index, server-side only; ArrowSpace itself never runs in the ' +
    'browser or the gateway function',
  accessMode: 'READ_ONLY',
  keyState: 'NO_KEY_REQUIRED',
  indexArtifact: 'ABSENT',
  fallback: ['existing in-app search', 'NO_DATA'],
  state: 'NOT_CONNECTED',
  healthState: 'UNMEASURED',
  verificationState: 'UNVERIFIED',
  execution: 'DISABLED',
  credit:
    'ArrowSpace — Moriondo (2025), JOSS 10(113), 9002; upstream ' +
    'licence re-verified at version pin before any vendoring',
  ownerStep:
    'Build the index offline from ruled-in knowledge records, run ' +
    'the pinned ArrowSpace lambda-tau step, load the artifact ' +
    'server-side, then one dated gateway probe before any state ' +
    'above NOT_CONNECTED',
};

/** Honest read outcome while NOT_CONNECTED: NO_DATA, and the UI
 *  keeps using existing search. */
export function arrowSpaceReadState(
  seam: ArrowSpaceSeam = ARROWSPACE_SEAM,
): 'NO_DATA' {
  void seam;
  return 'NO_DATA';
}

export function canExecuteArrowSpaceSeam(
  seam: ArrowSpaceSeam = ARROWSPACE_SEAM,
): false {
  void seam;
  return false;
}

export function arrowSpaceProblems(
  seam: ArrowSpaceSeam = ARROWSPACE_SEAM,
): string[] {
  const p: string[] = [];
  if (seam.state !== 'NOT_CONNECTED') p.push('arrowspace state promoted without a dated probe');
  if (seam.healthState !== 'UNMEASURED') p.push('arrowspace health claimed without measurement');
  if (seam.verificationState !== 'UNVERIFIED') p.push('arrowspace verification claimed without a probe');
  if (seam.execution !== 'DISABLED') p.push('arrowspace execution must stay DISABLED');
  if (seam.indexArtifact !== 'ABSENT') p.push('arrowspace index claimed present without artifact evidence');
  if (!seam.credit.includes('ArrowSpace')) p.push('arrowspace credit missing');
  if (seam.fallback[seam.fallback.length - 1] !== 'NO_DATA') p.push('arrowspace fallback must end in NO_DATA');
  return p;
}
