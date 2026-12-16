/* Wave67 test/CI/PWA/security/provider depth2 (2026-12-16, base e95dee7).
 * Wave54 classified each gate; Wave67 adds ladder strictness — a
 * claim may never skip a rung:
 *  - Sweep: passed+failed+skipped-unmeasured must partition the
 *    discovered total; a shortfall is UNMEASURED suites, never
 *    silently passed. Sharded runs are named sharded, not full.
 *  - CI: green requires the secret-scan clean AND the workflow run
 *    measured; an unrun workflow is UNMEASURED, never green.
 *  - PWA: current requires a measured version match; a version
 *    mismatch is skew, an unmeasured version is UNKNOWN.
 *  - Security: enforcement claimed ON without its ruling is a
 *    defect; posture without evidence is UNVERIFIED.
 *  - Provider: KEY_STORED < BACKEND_CONFIGURED < CONNECTION_TESTED
 *    < PROVIDER_AVAILABLE < STAR_ROUTING_AUTHORIZED; claiming a
 *    rung above the evidence is a defect. DeepSeek stays revoked.
 * Pure classification. Execution DISABLED. */
export type ProviderRung = 'NO_KEY' | 'KEY_STORED' | 'BACKEND_CONFIGURED' | 'CONNECTION_TESTED' | 'PROVIDER_AVAILABLE' | 'STAR_ROUTING_AUTHORIZED' | 'REVOKED_EXCLUDED';
const RUNG_ORDER: ProviderRung[] = ['NO_KEY', 'KEY_STORED', 'BACKEND_CONFIGURED', 'CONNECTION_TESTED', 'PROVIDER_AVAILABLE', 'STAR_ROUTING_AUTHORIZED'];
export interface Wave67Evidence {
  sweep?: { discovered: number; passed: number; failed: number; skippedUnmeasured: number; sharded?: boolean; fullRerunAfterFix?: boolean };
  ci?: { workflow: string; ran: boolean; greenClaimed: boolean; secretScanClean?: boolean }[];
  pwa?: { versionMeasured: boolean; versionMatches?: boolean; currentClaimed?: boolean };
  security?: { enforcementOnClaimed?: boolean; enforcementRulingSupplied?: boolean; postureEvidenceSupplied?: boolean };
  providers?: { id: string; evidenceRung: ProviderRung; claimedRung: ProviderRung }[];
}
export interface Wave67Census {
  state: 'MEASURED_FROM_SUPPLIED_EVIDENCE' | 'NO_INPUT_SUPPLIED';
  sweepState: 'FULL_MEASURED' | 'SHARDED_MEASURED' | 'PARTITION_BROKEN' | 'UNMEASURED';
  sweepUnaccounted: number | 'UNMEASURED';
  defects: string[];
  canExecute: false;
  execution: 'DISABLED';
  label: string;
}
export function wave67Census(evidence: Wave67Evidence = {}): Wave67Census {
  const defects: string[] = [];
  const hasInput = Boolean(evidence.sweep || evidence.ci || evidence.pwa || evidence.security || evidence.providers);
  let sweepState: Wave67Census['sweepState'] = 'UNMEASURED';
  let sweepUnaccounted: number | 'UNMEASURED' = 'UNMEASURED';
  if (evidence.sweep) {
    const s = evidence.sweep;
    sweepUnaccounted = s.discovered - s.passed - s.failed - s.skippedUnmeasured;
    if (sweepUnaccounted !== 0) {
      sweepState = 'PARTITION_BROKEN';
      defects.push(`sweep partition broken: ${sweepUnaccounted} suite(s) unaccounted — unaccounted is UNMEASURED, never passed`);
    } else sweepState = s.sharded ? 'SHARDED_MEASURED' : 'FULL_MEASURED';
    if (s.sharded && s.fullRerunAfterFix === false) defects.push('sharded sweep claimed without full rerun after fix — name it sharded, never an implied full pass');
  }
  for (const w of evidence.ci ?? []) {
    if (w.greenClaimed && !w.ran) defects.push(`CI ${w.workflow} green claimed but unrun — UNMEASURED, never green`);
    if (w.greenClaimed && w.secretScanClean !== true) defects.push(`CI ${w.workflow} green claimed without clean secret-scan — scan must be clean to claim green`);
  }
  const p = evidence.pwa;
  if (p?.currentClaimed && !p.versionMeasured) defects.push('PWA current claimed with unmeasured version — UNKNOWN, never silently current');
  if (p?.currentClaimed && p.versionMeasured && p.versionMatches === false) defects.push('PWA current claimed despite version mismatch — that is version skew');
  const sec = evidence.security;
  if (sec?.enforcementOnClaimed && !sec.enforcementRulingSupplied) defects.push('security enforcement ON claimed without its ruling — enforcement stays OFF until separately authorized');
  if (sec && !sec.postureEvidenceSupplied && sec.enforcementOnClaimed) defects.push('security posture claimed without evidence — UNVERIFIED');
  for (const pr of evidence.providers ?? []) {
    if (/deepseek/i.test(pr.id) && pr.claimedRung !== 'REVOKED_EXCLUDED') defects.push(`provider ${pr.id} claimed ${pr.claimedRung} — DeepSeek is revoked and excluded from every tier`);
    else if (pr.claimedRung === 'REVOKED_EXCLUDED' && pr.evidenceRung !== 'REVOKED_EXCLUDED') defects.push(`provider ${pr.id} claimed revoked against evidence rung ${pr.evidenceRung}`);
    else if (RUNG_ORDER.indexOf(pr.claimedRung) > RUNG_ORDER.indexOf(pr.evidenceRung)) defects.push(`provider ${pr.id} claimed ${pr.claimedRung} above evidence ${pr.evidenceRung} — KEY_STORED is never CONNECTED, rungs are never skipped`);
  }
  return {
    state: hasInput ? 'MEASURED_FROM_SUPPLIED_EVIDENCE' : 'NO_INPUT_SUPPLIED',
    sweepState, sweepUnaccounted, defects,
    canExecute: false, execution: 'DISABLED',
    label: 'Sweep partitions or it is UNMEASURED; green needs run + clean secret-scan; '
      + 'provider rungs are never skipped. Execution DISABLED.',
  };
}
export function wave67Violations(c: Wave67Census): string[] {
  const v: string[] = [];
  if (c.canExecute !== false || c.execution !== 'DISABLED') v.push('execution-not-disabled');
  if (c.sweepState === 'FULL_MEASURED' && c.sweepUnaccounted !== 0) v.push('full-claimed-partition-broken');
  if (c.sweepState === 'UNMEASURED' && c.sweepUnaccounted !== 'UNMEASURED') v.push('unmeasured-sweep-counted');
  return v;
}
