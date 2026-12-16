/* Wave54 test/CI/PWA/security/provider depth (2026-12-16, base 3f35e5f).
 * One honest gate census across five surfaces that must never
 * round up:
 *  - Tests: a suite that did not run is UNMEASURED, never passed;
 *    SKIPPED-UNMEASURED (e.g. route-smoke without dist) is named,
 *    never folded into the pass count.
 *  - CI: a red or unrun workflow is reported as-is; the F4
 *    secret-scan over Ledger paths must be clean to claim green.
 *  - PWA: offline/update truth is measured or UNKNOWN — a stale
 *    service worker is version skew, never silently current.
 *  - Security: enforcement stays OFF until separately authorized;
 *    a posture claim without evidence is UNVERIFIED.
 *  - Provider: KEY_STORED is never CONNECTED; DeepSeek is revoked
 *    and excluded from every tier; STAR routing needs its ruling.
 * Pure classification of supplied evidence: nothing runs, connects,
 * routes, spends, or reads a key value. Execution DISABLED. */

export type SuiteState = 'PASSED_MEASURED' | 'FAILED_MEASURED' | 'SKIPPED_UNMEASURED' | 'UNMEASURED';
export type CiState = 'GREEN_MEASURED' | 'RED_MEASURED' | 'UNMEASURED';
export type PwaState = 'CURRENT_MEASURED' | 'VERSION_SKEW' | 'UNKNOWN';
export type ProviderStage =
  | 'NO_KEY' | 'KEY_STORED' | 'BACKEND_CONFIGURED' | 'CONNECTION_TESTED'
  | 'PROVIDER_AVAILABLE' | 'STAR_ROUTING_AUTHORIZED' | 'REVOKED_EXCLUDED';

export interface Wave54Evidence {
  suites?: { name: string; state: SuiteState }[];
  ci?: { workflow: string; state: CiState; secretScanClean?: boolean }[];
  pwa?: { state: PwaState };
  security?: { enforcementClaimedOn?: boolean; evidenceSupplied?: boolean };
  providers?: { id: string; stage: ProviderStage }[];
}

export interface Wave54Census {
  state: 'MEASURED_FROM_SUPPLIED_EVIDENCE' | 'NO_INPUT_SUPPLIED';
  suites: Record<SuiteState, number>;
  suiteTotal: number;
  allSuitesPassed: boolean;
  ci: Record<CiState, number>;
  secretScanClean: boolean | 'UNMEASURED';
  pwaState: PwaState;
  enforcement: 'OFF';
  providers: Record<ProviderStage, number>;
  connectedProviderIds: string[];
  keyStoredOnlyIds: string[];
  defects: string[];
  execution: 'DISABLED';
  label: string;
}

const zeroSuites = (): Record<SuiteState, number> =>
  ({ PASSED_MEASURED: 0, FAILED_MEASURED: 0, SKIPPED_UNMEASURED: 0, UNMEASURED: 0 });
const zeroCi = (): Record<CiState, number> =>
  ({ GREEN_MEASURED: 0, RED_MEASURED: 0, UNMEASURED: 0 });
const zeroProviders = (): Record<ProviderStage, number> => ({
  NO_KEY: 0, KEY_STORED: 0, BACKEND_CONFIGURED: 0, CONNECTION_TESTED: 0,
  PROVIDER_AVAILABLE: 0, STAR_ROUTING_AUTHORIZED: 0, REVOKED_EXCLUDED: 0,
});

export function wave54Census(evidence: Wave54Evidence = {}): Wave54Census {
  const defects: string[] = [];
  const hasInput = Boolean(evidence.suites || evidence.ci || evidence.pwa
    || evidence.security || evidence.providers);

  const suites = zeroSuites();
  for (const s of evidence.suites ?? []) suites[s.state] += 1;
  const suiteTotal = (evidence.suites ?? []).length;
  const allSuitesPassed = suiteTotal > 0 && suites.PASSED_MEASURED === suiteTotal;

  const ci = zeroCi();
  let secretScanClean: boolean | 'UNMEASURED' = 'UNMEASURED';
  for (const w of evidence.ci ?? []) {
    ci[w.state] += 1;
    if (w.secretScanClean !== undefined) {
      secretScanClean = secretScanClean === 'UNMEASURED'
        ? w.secretScanClean : secretScanClean && w.secretScanClean;
    }
    if (w.state === 'GREEN_MEASURED' && w.secretScanClean === false) {
      defects.push(`CI workflow ${w.workflow} claimed green with a dirty secret scan`);
    }
  }

  if (evidence.security?.enforcementClaimedOn) {
    defects.push('enforcement claimed ON — enforcement stays OFF until separately authorized');
  }
  if (evidence.security && !evidence.security.evidenceSupplied) {
    defects.push('security posture claimed without evidence — UNVERIFIED, never rounded up');
  }

  const providers = zeroProviders();
  const connectedProviderIds: string[] = [];
  const keyStoredOnlyIds: string[] = [];
  for (const p of evidence.providers ?? []) {
    const revoked = p.id.toLowerCase() === 'deepseek' || p.stage === 'REVOKED_EXCLUDED';
    providers[revoked ? 'REVOKED_EXCLUDED' : p.stage] += 1;
    if (revoked) {
      if (p.stage !== 'REVOKED_EXCLUDED') {
        defects.push(`provider ${p.id} is revoked/excluded — refused from every tier, never connected`);
      }
      continue;
    }
    if (p.stage === 'KEY_STORED') keyStoredOnlyIds.push(p.id);
    if (p.stage === 'PROVIDER_AVAILABLE' || p.stage === 'STAR_ROUTING_AUTHORIZED') {
      connectedProviderIds.push(p.id);
    }
  }

  return {
    state: hasInput ? 'MEASURED_FROM_SUPPLIED_EVIDENCE' : 'NO_INPUT_SUPPLIED',
    suites, suiteTotal, allSuitesPassed, ci, secretScanClean,
    pwaState: evidence.pwa?.state ?? 'UNKNOWN',
    enforcement: 'OFF', providers, connectedProviderIds, keyStoredOnlyIds,
    defects, execution: 'DISABLED',
    label: 'UNMEASURED is never passed; SKIPPED-UNMEASURED is named, never folded into passes; '
      + 'KEY_STORED is never CONNECTED; enforcement OFF. Execution DISABLED.',
  };
}

export function wave54Violations(c: Wave54Census): string[] {
  const v: string[] = [];
  if (c.execution !== 'DISABLED') v.push('execution-not-disabled');
  if (c.enforcement !== 'OFF') v.push('enforcement-not-off');
  if (c.allSuitesPassed && (c.suiteTotal === 0 || c.suites.PASSED_MEASURED !== c.suiteTotal)) {
    v.push('all-passed-claimed-with-unmeasured-suites');
  }
  if (Object.values(c.suites).reduce((n, x) => n + x, 0) !== c.suiteTotal) v.push('suite-partition-broken');
  for (const id of c.keyStoredOnlyIds) {
    if (c.connectedProviderIds.includes(id)) v.push('key-stored-counted-connected');
  }
  if (c.connectedProviderIds.some((id) => id.toLowerCase() === 'deepseek')) v.push('deepseek-connected');
  return v;
}
