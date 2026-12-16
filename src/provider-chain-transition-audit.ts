/* Wave 24 provider chain transition audit (2026-12-16).
 *
 * Wave 9/13 classify a snapshot of the chain
 *   KEY_STORED -> BACKEND_CONFIGURED -> CONNECTION_TESTED
 *     -> PROVIDER_AVAILABLE -> STAR_ROUTING_AUTHORIZED
 * This module audits MOVEMENT between two snapshots, where
 * registry drift actually hides:
 *  - Advancing more than one stage in one step is a SKIP unless
 *    every intermediate stage carries its own evidence record
 *    (stage + measuredAtMs). A jump KEY_STORED ->
 *    STAR_ROUTING_AUTHORIZED with no intermediate records is
 *    refused as evidence, however confident the claim sounds.
 *  - STAR_ROUTING_AUTHORIZED additionally needs an owner ruling
 *    reference; evidence booleans alone never authorize routing.
 *  - CONNECTION_TESTED / PROVIDER_AVAILABLE evidence goes stale:
 *    a test older than the freshness window no longer supports
 *    "connected/available" and is named STALE_EVIDENCE, with the
 *    honest stage falling back to BACKEND_CONFIGURED at most.
 *  - Regression is honest and allowed (key revoked, backend
 *    removed) but must be NAMED: a silent drop from connected
 *    to KEY_STORED_ONLY with no reason is a defect, because
 *    dashboards keep showing the old claim.
 *  - UNKNOWN never counts as movement: UNKNOWN -> true with no
 *    measurement record is UNMEASURED_TRANSITION, not progress.
 *  - DeepSeek is REVOKED: any snapshot naming it is refused
 *    before evaluation, excluded from every count.
 *  - Names only: value-shaped fields refuse the input and are
 *    never echoed.
 *
 * Pure classification. Nothing connects, calls, routes, or
 * spends. Execution stays DISABLED.
 */
import {
  PROVIDER_CONNECTION_STAGES,
  assessProviderConnection,
  isExcludedProvider,
  type ProviderConnectionEvidence,
  type ProviderConnectionStage,
} from './provider-connection-truth';

export interface StageEvidenceRecord {
  stage: ProviderConnectionStage;
  measuredAtMs?: number | null;
  /** e.g. 'owner-ruling-2026-12-15' for STAR routing. */
  rulingRef?: string | null;
}

export interface ProviderSnapshot {
  providerId: string;
  providerName: string;
  evidence: ProviderConnectionEvidence;
  records?: StageEvidenceRecord[];
  [extra: string]: unknown;
}

export type TransitionDefect =
  | 'REFUSED_EXCLUDED_PROVIDER'
  | 'REFUSED_KEY_MATERIAL'
  | 'STAGE_SKIP_WITHOUT_RECORDS'
  | 'STAR_WITHOUT_OWNER_RULING'
  | 'STALE_CONNECTION_EVIDENCE'
  | 'SILENT_REGRESSION'
  | 'UNMEASURED_TRANSITION'
  | 'PROVIDER_IDENTITY_CHANGED';

export interface TransitionAudit {
  providerId: string;
  fromStage: ProviderConnectionStage | null;
  toStage: ProviderConnectionStage | null;
  /** Honest stage after stale-evidence fallback. */
  honestStage: ProviderConnectionStage | null;
  movement: 'ADVANCED' | 'UNCHANGED' | 'REGRESSED' | 'REFUSED' | 'UNMEASURED';
  isConnected: boolean;
  starRoutingAuthorized: boolean;
  defects: TransitionDefect[];
  label: string;
  execution: 'DISABLED';
}

const stageIndex = (s: ProviderConnectionStage | null): number =>
  s === null ? -1 : PROVIDER_CONNECTION_STAGES.indexOf(s);

function carriesKeyMaterial(input: unknown): boolean {
  if (!input || typeof input !== 'object') return false;
  for (const [field, value] of Object.entries(input as Record<string, unknown>)) {
    const n = field.toLowerCase().replace(/[^a-z_]/g, '');
    if (['apikey', 'api_key', 'keyvalue', 'secret', 'token', 'password',
      'privatekey', 'credential', 'credentials', 'authorization'].includes(n)
      && typeof value === 'string' && value.length > 0) return true;
    if (value && typeof value === 'object' && carriesKeyMaterial(value)) return true;
  }
  return false;
}

export function auditProviderTransition(
  before: ProviderSnapshot,
  after: ProviderSnapshot,
  opts: { nowMs: number; freshnessWindowMs: number; regressionReason?: string | null },
): TransitionAudit {
  const base = {
    providerId: after?.providerId ?? '',
    execution: 'DISABLED' as const,
  };
  const refused = (defect: TransitionDefect, label: string): TransitionAudit => ({
    ...base, fromStage: null, toStage: null, honestStage: null,
    movement: 'REFUSED', isConnected: false, starRoutingAuthorized: false,
    defects: [defect], label,
  });
  if (isExcludedProvider(before.providerId) || isExcludedProvider(before.providerName)
    || isExcludedProvider(after.providerId) || isExcludedProvider(after.providerName)) {
    return refused('REFUSED_EXCLUDED_PROVIDER',
      'DeepSeek is REVOKED — excluded everywhere; transition refused, never counted connected/routed');
  }
  if (carriesKeyMaterial(before) || carriesKeyMaterial(after)) {
    return refused('REFUSED_KEY_MATERIAL',
      'Snapshot carried a value-shaped field. Names only — the value was not read or echoed');
  }
  const defects: TransitionDefect[] = [];
  if (before.providerId !== after.providerId) defects.push('PROVIDER_IDENTITY_CHANGED');

  const from = assessProviderConnection(before);
  const to = assessProviderConnection(after);
  const fromIdx = stageIndex(from.stageReached);
  const toIdx = stageIndex(to.stageReached);
  const records = after.records ?? [];
  const recordFor = (s: ProviderConnectionStage) => records.find((r) => r.stage === s);

  // UNKNOWN -> claimed progress with no measurement record.
  const hadUnknown = from.unmeasuredStages.length > 0;
  if (hadUnknown && toIdx > fromIdx
    && PROVIDER_CONNECTION_STAGES.slice(fromIdx + 1, toIdx + 1)
      .some((s) => from.unmeasuredStages.includes(s) && !recordFor(s)?.measuredAtMs)) {
    defects.push('UNMEASURED_TRANSITION');
  }

  // Multi-stage jump needs a record per intermediate stage.
  if (toIdx - fromIdx > 1) {
    const missing = PROVIDER_CONNECTION_STAGES
      .slice(fromIdx + 1, toIdx)
      .filter((s) => !recordFor(s)?.measuredAtMs);
    if (missing.length) defects.push('STAGE_SKIP_WITHOUT_RECORDS');
  }

  // STAR routing needs the owner's ruling reference, always.
  let starRoutingAuthorized = to.verdict === 'STAR_ROUTING_AUTHORIZED';
  if (starRoutingAuthorized && !recordFor('STAR_ROUTING_AUTHORIZED')?.rulingRef) {
    defects.push('STAR_WITHOUT_OWNER_RULING');
    starRoutingAuthorized = false;
  }

  // Stale connection/availability evidence falls back honestly.
  let honestIdx = toIdx;
  for (const s of ['CONNECTION_TESTED', 'PROVIDER_AVAILABLE'] as const) {
    if (toIdx >= stageIndex(s)) {
      const at = recordFor(s)?.measuredAtMs;
      if (at !== null && at !== undefined
        && (at > opts.nowMs || opts.nowMs - at > opts.freshnessWindowMs)) {
        defects.push('STALE_CONNECTION_EVIDENCE');
        honestIdx = Math.min(honestIdx, stageIndex('BACKEND_CONFIGURED'));
        starRoutingAuthorized = false;
        break;
      }
    }
  }

  if (toIdx < fromIdx && !opts.regressionReason) defects.push('SILENT_REGRESSION');

  const movement = defects.includes('UNMEASURED_TRANSITION') && toIdx > fromIdx
    ? 'UNMEASURED'
    : toIdx > fromIdx ? 'ADVANCED' : toIdx < fromIdx ? 'REGRESSED' : 'UNCHANGED';
  const honestStage = honestIdx < 0 ? null : PROVIDER_CONNECTION_STAGES[honestIdx];
  const isConnected = honestIdx >= stageIndex('CONNECTION_TESTED')
    && !defects.includes('STAGE_SKIP_WITHOUT_RECORDS');
  return {
    ...base,
    fromStage: from.stageReached,
    toStage: to.stageReached,
    honestStage,
    movement,
    isConnected,
    starRoutingAuthorized: starRoutingAuthorized && isConnected
      && honestStage === 'STAR_ROUTING_AUTHORIZED',
    defects,
    label: `${after.providerId}: ${from.stageReached ?? 'NOT_STORED'} -> `
      + `${to.stageReached ?? 'NOT_STORED'} (${movement}); honest stage `
      + `${honestStage ?? 'NOT_STORED'}; KEY_STORED alone is never connected`
      + (defects.length ? `; DEFECTS ${defects.join(',')}` : ''),
  };
}
