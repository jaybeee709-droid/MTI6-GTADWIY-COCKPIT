/* Wave 13 provider registry KEY_STORED chain audit (2026-12-15).
 *
 * Registry-level audit on top of provider-connection-truth.ts
 * (Wave 9). The chain, unchanged:
 *   KEY_STORED -> BACKEND_CONFIGURED -> CONNECTION_TESTED
 *     -> PROVIDER_AVAILABLE -> STAR_ROUTING_AUTHORIZED
 * KEY STORED is not CONNECTED. This audit adds registry hygiene:
 *  - Names only. Entries carry provider id/name and the env var
 *    NAME (e.g. MTI6_COINGECKO_API_KEY), never a value. Any
 *    value-shaped field refuses that entry; the value is never
 *    echoed. An env name that looks like a value (long, mixed,
 *    not SCREAMING_SNAKE) is refused as suspected key material.
 *  - DeepSeek is REVOKED: excluded everywhere. An entry naming
 *    it is a registry defect, flagged EXCLUDED_PROVIDER_PRESENT,
 *    never counted as available/routed.
 *  - Duplicate provider ids or duplicate env names are defects
 *    (two providers reading one env name = silent cross-wiring).
 *  - A claimed status string that overstates the evidenced stage
 *    ("CONNECTED" at KEY_STORED_ONLY, "LIVE" before
 *    PROVIDER_AVAILABLE, "STAR" before routing authorized) is
 *    flagged OVERSTATED_CLAIM with the honest stage named.
 *  - Census counts by verdict; UNKNOWN evidence is counted as
 *    UNMEASURED, never folded into zero/absent.
 *
 * Pure classification. Nothing connects, calls, routes, or
 * spends. Execution stays DISABLED.
 */
import {
  assessProviderConnection,
  isExcludedProvider,
  type ProviderConnectionEvidence,
  type ProviderConnectionVerdict,
} from './provider-connection-truth';

export interface RegistryEntryInput {
  providerId: string;
  providerName: string;
  /** Env var NAME only, e.g. MTI6_COINGECKO_API_KEY. Never a value. */
  envName?: string | null;
  /** Status string the registry/UI currently claims, if any. */
  claimedStatus?: string | null;
  evidence: ProviderConnectionEvidence;
  [extra: string]: unknown;
}

export type RegistryDefect =
  | 'EXCLUDED_PROVIDER_PRESENT'
  | 'KEY_MATERIAL_REFUSED'
  | 'ENV_NAME_SUSPECT_VALUE'
  | 'DUPLICATE_PROVIDER_ID'
  | 'DUPLICATE_ENV_NAME'
  | 'OVERSTATED_CLAIM'
  | 'CLAIMS_BEHIND_GAP';

export interface RegistryEntryAudit {
  providerId: string;
  verdict: ProviderConnectionVerdict;
  stageReached: string | null;
  nextGate: string | null;
  isConnected: boolean;
  defects: RegistryDefect[];
  label: string;
}

export interface RegistryAudit {
  entries: RegistryEntryAudit[];
  census: Record<string, number>;
  defectCount: number;
  connectedCount: number;
  starRoutingAuthorizedCount: number;
  label: string;
  execution: 'DISABLED';
}

const ENV_NAME_RE = /^[A-Z][A-Z0-9_]{2,63}$/;

function overstates(claimed: string, verdict: ProviderConnectionVerdict): boolean {
  const c = claimed.toUpperCase();
  if (/\b(CONNECTED|LIVE|AVAILABLE|ROUTING|STAR)\b/.test(c)) {
    if (verdict === 'STAR_ROUTING_AUTHORIZED') return false;
    if (verdict === 'AVAILABLE_NOT_ROUTING_AUTHORIZED') return /ROUTING|\bSTAR\b/.test(c);
    if (verdict === 'CONNECTED_NOT_AVAILABLE') return /\b(LIVE|AVAILABLE|ROUTING|STAR)\b/.test(c);
    return true; // KEY_STORED_ONLY / BACKEND_CONFIGURED_NOT_TESTED / NOT_STORED / UNMEASURED / refused
  }
  return false;
}

export function auditProviderRegistry(entries: RegistryEntryInput[]): RegistryAudit {
  const idCounts = new Map<string, number>();
  const envCounts = new Map<string, number>();
  for (const e of entries) {
    idCounts.set(e.providerId, (idCounts.get(e.providerId) ?? 0) + 1);
    if (e.envName) envCounts.set(e.envName, (envCounts.get(e.envName) ?? 0) + 1);
  }
  const audited: RegistryEntryAudit[] = entries.map((e) => {
    const defects: RegistryDefect[] = [];
    const assessment = assessProviderConnection({
      providerId: e.providerId, providerName: e.providerName, evidence: e.evidence,
      // Pass extras through so value-shaped fields are refused by
      // the Wave 9 guard; values are never read back out.
      ...(e as Record<string, unknown>),
    } as never);
    if (isExcludedProvider(e.providerId) || isExcludedProvider(e.providerName)) {
      defects.push('EXCLUDED_PROVIDER_PRESENT');
    }
    if (assessment.verdict === 'REFUSED_KEY_MATERIAL') defects.push('KEY_MATERIAL_REFUSED');
    if (e.envName !== null && e.envName !== undefined && !ENV_NAME_RE.test(e.envName)) {
      defects.push('ENV_NAME_SUSPECT_VALUE');
    }
    if ((idCounts.get(e.providerId) ?? 0) > 1) defects.push('DUPLICATE_PROVIDER_ID');
    if (e.envName && (envCounts.get(e.envName) ?? 0) > 1) defects.push('DUPLICATE_ENV_NAME');
    if (assessment.claimsBehindGap.length) defects.push('CLAIMS_BEHIND_GAP');
    if (e.claimedStatus && overstates(e.claimedStatus, assessment.verdict)) {
      defects.push('OVERSTATED_CLAIM');
    }
    return {
      providerId: e.providerId,
      verdict: assessment.verdict,
      stageReached: assessment.stageReached,
      nextGate: assessment.nextGate,
      isConnected: assessment.isConnected,
      defects,
      label: `${e.providerId}: ${assessment.verdict}`
        + (assessment.nextGate ? ` (next gate ${assessment.nextGate})` : '')
        + (defects.length ? ` DEFECTS ${defects.join(',')}` : ''),
    };
  });
  const census: Record<string, number> = {};
  for (const a of audited) census[a.verdict] = (census[a.verdict] ?? 0) + 1;
  const defectCount = audited.reduce((s, a) => s + a.defects.length, 0);
  const connectedCount = audited.filter((a) => a.isConnected).length;
  const starRoutingAuthorizedCount = audited.filter((a) => a.verdict === 'STAR_ROUTING_AUTHORIZED').length;
  return {
    entries: audited, census, defectCount, connectedCount, starRoutingAuthorizedCount,
    label: `REGISTRY AUDIT ${audited.length} entries, ${connectedCount} connected (CONNECTION_TESTED+), `
      + `${starRoutingAuthorizedCount} STAR-routing-authorized, ${defectCount} defect(s); KEY_STORED alone is never connected`,
    execution: 'DISABLED',
  };
}
