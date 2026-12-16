/* Wave 40 — test/CI/PWA/provider/security/preservation depth 2.
 * Second-order cross-checks only: each classifier compares two
 * evidence sources that earlier waves treated separately, and
 * refuses to let one stand in for the other (a shard sum for a
 * sweep, a workflow file for a CI run, a waiting worker for an
 * update applied, KEY STORED for connected, WOULD_ALLOW for
 * ALLOW, a verified bundle for an uploaded backup).
 * Pure functions, flags only. Execution DISABLED; no fetch, no
 * fs, no timers, no provider call, no secret is read or named. */

export const WAVE40_EXECUTION = 'DISABLED' as const;

/* ---- test shards: union must be the sweep, exactly once ---- */
export interface ShardEvidence {
  discovered?: number;
  shards?: Array<{ id: string; suites: string[]; passed: number; failed: number; skippedUnmeasured: number }>;
}
export function classifyShardUnion(e: ShardEvidence) {
  const shards = e.shards ?? [];
  if (!Number.isInteger(e.discovered) || (e.discovered as number) <= 0 || shards.length === 0)
    return { state: 'UNMEASURED', label: 'no shard evidence — sweep UNMEASURED, not passed', duplicates: [] as string[], unaccounted: null as number | null };
  const seen = new Map<string, number>();
  for (const s of shards) for (const name of s.suites) seen.set(name, (seen.get(name) ?? 0) + 1);
  const duplicates = [...seen].filter(([, n]) => n > 1).map(([name]) => name).sort();
  if (duplicates.length)
    return { state: 'INVALID', label: 'suite in more than one shard — union is not a partition', duplicates, unaccounted: null };
  const accounted = shards.reduce((a, s) => a + s.passed + s.failed + s.skippedUnmeasured, 0);
  const listed = shards.reduce((a, s) => a + s.suites.length, 0);
  if (listed !== accounted)
    return { state: 'INVALID', label: 'shard suite list and shard verdict counts disagree', duplicates, unaccounted: null };
  const unaccounted = (e.discovered as number) - listed;
  if (unaccounted !== 0)
    return { state: 'INCOMPLETE_UNMEASURED', label: `${Math.abs(unaccounted)} suite(s) outside shard union — UNMEASURED, never passed by omission`, duplicates, unaccounted };
  if (shards.some((s) => s.failed > 0))
    return { state: 'COMPLETE_FAIL', label: 'shard union complete with failures — sweep failed', duplicates, unaccounted };
  if (shards.some((s) => s.skippedUnmeasured > 0))
    return { state: 'INCOMPLETE_UNMEASURED', label: 'SKIPPED-UNMEASURED inside a complete union is still not passed', duplicates, unaccounted };
  return { state: 'COMPLETE_PASS', label: 'disjoint shard union equals discovered sweep, all passed', duplicates, unaccounted };
}

/* ---- CI: file present != ran != passed; path-skip != pass ---- */
export interface CiEvidence {
  workflowPresent?: boolean; runRecorded?: boolean; conclusion?: string;
  pathFilterSkipped?: boolean; headMatchesRun?: boolean; prepDiffApplied?: boolean;
}
export function classifyCiClaim(e: CiEvidence) {
  if (e.prepDiffApplied)
    return { state: 'INVALID', label: 'a PREP_ONLY CI diff marked applied without its own owner yes' };
  if (!e.workflowPresent)
    return { state: 'UNMEASURED', label: 'no workflow evidence — CI UNMEASURED, not green' };
  if (e.pathFilterSkipped)
    return { state: 'SKIPPED_UNMEASURED', label: 'path-filtered CI did not run for this head — UNMEASURED, not passed' };
  if (!e.runRecorded)
    return { state: 'UNMEASURED', label: 'workflow file present is not a run — CI UNMEASURED' };
  if (e.headMatchesRun !== true)
    return { state: 'STALE', label: 'recorded run is for another/unknown head — not evidence for this head' };
  if (e.conclusion === 'success')
    return { state: 'MEASURED_PASS', label: 'recorded successful run at this exact head' };
  if (e.conclusion === 'failure' || e.conclusion === 'cancelled')
    return { state: 'MEASURED_FAIL', label: `recorded CI conclusion ${e.conclusion} at this head` };
  return { state: 'UNMEASURED', label: 'run recorded without a terminal conclusion — UNMEASURED' };
}

/* ---- PWA: waiting != applied; precache list != offline proof ---- */
export interface PwaUpdateEvidence {
  controllingVersion?: string | null; waitingVersion?: string | null;
  reloadMeasuredAfterUpdate?: boolean; precacheEntries?: number;
  offlineReloadMeasured?: boolean; cacheQuotaExceeded?: boolean;
}
export function classifyPwaUpdateDepth(e: PwaUpdateEvidence) {
  if (e.cacheQuotaExceeded)
    return { state: 'DEGRADED', label: 'cache quota exceeded — precache may be partial, offline claim UNMEASURED' };
  if (!e.controllingVersion)
    return { state: 'UNMEASURED', label: 'no controlling worker measured — shell version UNKNOWN, not current' };
  if (e.waitingVersion && e.waitingVersion !== e.controllingVersion && !e.reloadMeasuredAfterUpdate)
    return { state: 'UPDATE_WAITING_OLD_SHELL', label: 'new worker waiting; controlling shell is still the old version until a measured reload' };
  if (e.waitingVersion && e.waitingVersion === e.controllingVersion)
    return { state: 'INVALID', label: 'waiting and controlling claim the same version — version evidence inconsistent' };
  if ((e.precacheEntries ?? 0) > 0 && !e.offlineReloadMeasured)
    return { state: 'UNMEASURED', label: 'precache entries listed is not an offline reload — offline UNMEASURED' };
  if (e.offlineReloadMeasured)
    return { state: 'MEASURED_OFFLINE_SHELL', label: 'offline reload measured under the controlling worker (shell only, no sync claim)' };
  return { state: 'CONTROLLING_ONLY', label: 'controlling worker measured; offline and update state UNMEASURED' };
}

/* ---- provider: stages cannot be skipped; revoked blocks all ---- */
export const PROVIDER_STAGES = [
  'KEY_STORED', 'BACKEND_CONFIGURED', 'CONNECTION_TESTED',
  'PROVIDER_AVAILABLE', 'STAR_ROUTING_AUTHORIZED',
] as const;
export interface ProviderEvidence {
  providerId?: string; stage?: string; previousStage?: string;
  keyRevokedOrExpired?: boolean; sensitiveData?: boolean; zdrOnlyRouting?: boolean;
}
export function classifyProviderTransition(e: ProviderEvidence) {
  const id = (e.providerId ?? '').toLowerCase();
  if (id.includes('deepseek'))
    return { state: 'EXCLUDED', label: 'DeepSeek is revoked/excluded from every provider tier and role' };
  if (e.keyRevokedOrExpired)
    return { state: 'BLOCKED_REVOKED', label: 'revoked/expired key blocks every stage — stored is not usable, never reuse' };
  const cur = PROVIDER_STAGES.indexOf(e.stage as typeof PROVIDER_STAGES[number]);
  if (cur < 0)
    return { state: 'NOT_CONNECTED', label: 'no recognized stage evidence — NOT_CONNECTED, not available' };
  if (e.previousStage !== undefined) {
    const prev = PROVIDER_STAGES.indexOf(e.previousStage as typeof PROVIDER_STAGES[number]);
    if (prev < 0 || cur > prev + 1)
      return { state: 'INVALID_SKIP', label: 'provider stages cannot be skipped: KEY STORED is not connected' };
  }
  if (e.sensitiveData && e.stage === 'STAR_ROUTING_AUTHORIZED' && !e.zdrOnlyRouting)
    return { state: 'BLOCKED_SENSITIVE', label: 'sensitive data needs ZDR-only routing or is not sent at all' };
  return {
    state: e.stage,
    label: cur === 0
      ? 'KEY STORED only — not connected, not tested, not routed'
      : `stage ${e.stage} evidenced; later stages remain unclaimed`,
  };
}

/* ---- security: shadow verdicts are not enforcement ---- */
export interface SecurityEvidence {
  shadowVerdict?: string; enforcementOn?: boolean;
  approveRecorded?: boolean; liveFetchMeasured?: boolean;
  executionClaimed?: boolean;
}
export function classifySecurityPostureDepth(e: SecurityEvidence) {
  if (e.executionClaimed)
    return { state: 'INVALID', label: 'execution claimed while execution is DISABLED — flags only' };
  if (e.enforcementOn)
    return { state: 'INVALID', label: 'enforcement claimed ON without its own ruling — posture is shadow/observe, enforcement OFF' };
  if (e.shadowVerdict === 'WOULD_ALLOW' || e.shadowVerdict === 'WOULD_DENY')
    return {
      state: 'SHADOW_ONLY',
      label: `${e.shadowVerdict} is a recorded shadow verdict, not ALLOW/DENY; ` +
        (e.approveRecorded ? 'approve recording is not a live fetch' : 'no live fetch is implied'),
    };
  if (e.liveFetchMeasured && !e.approveRecorded)
    return { state: 'INVALID', label: 'live fetch claimed without recorded approval evidence' };
  return { state: 'UNMEASURED', label: 'no shadow verdict measured — security posture UNMEASURED, not safe-by-default' };
}

/* ---- preservation: verified != uploaded; hash mismatch blocks ---- */
export interface PreservationEvidence {
  manifestComplete?: boolean; bundleVerified?: boolean;
  hashesMatch?: boolean; uploadedLegs?: string[];
  backupHead?: string | null; currentHead?: string | null;
  secretShapedEntry?: boolean;
}
export function classifyPreservationDepth(e: PreservationEvidence) {
  if (e.secretShapedEntry)
    return { state: 'REFUSED', label: 'secret-shaped entry in set — refused, name withheld, set not preservable as-is' };
  if (!e.backupHead || !e.currentHead)
    return { state: 'UNMEASURED', label: 'backup or current head unknown — currency UNMEASURED, never current by default' };
  if (e.backupHead !== e.currentHead)
    return { state: 'STALE_BACKUP', label: 'backup head differs from current head — stale for current content, fresh set owed' };
  if (!e.manifestComplete)
    return { state: 'PARTIAL', label: 'manifest incomplete — partial set, legs blocked' };
  if (e.hashesMatch !== true)
    return { state: 'INVALID', label: 'manifest hashes not verified matching — set integrity UNMEASURED/blocked' };
  if (!e.bundleVerified)
    return { state: 'PREP_ONLY', label: 'manifest complete but bundle unverified — PREP ONLY, nothing preserved yet' };
  const legs = e.uploadedLegs ?? [];
  if (legs.length === 0)
    return { state: 'VERIFIED_LOCAL_ONLY', label: 'bundle verified locally is not uploaded — every outward leg still needs its specific yes' };
  return { state: 'LEGS_RECORDED', label: `recorded legs: ${legs.join(', ')}; unlisted legs remain owed, not done by association` };
}
