/* Wave34 provider chain census (2026-12-16, base 5373c23).
 * Batch census over Wave24 transition audits: KEY_STORED is
 * never CONNECTED, DeepSeek is REVOKED/excluded (refused,
 * never in connected/STAR counts), STAR routing needs the
 * owner ruling record Wave24 already requires, stale or
 * stage-skipping evidence never rounds up to connected.
 * Pure classification: nothing connects, calls, routes,
 * spends, or reads a key value. Execution DISABLED. */
import {
  auditProviderTransition, type ProviderSnapshot, type TransitionAudit,
} from './provider-chain-transition-audit';
import { PROVIDER_CONNECTION_STAGES } from './provider-connection-truth';

export interface ProviderChainPair {
  before: ProviderSnapshot;
  after: ProviderSnapshot;
  regressionReason?: string | null;
}

export interface ProviderChainCensus {
  state: 'MEASURED_FROM_SUPPLIED_PAIRS' | 'NO_INPUT_SUPPLIED';
  total: number;
  audits: TransitionAudit[];
  connectedIds: string[];
  keyStoredOnlyIds: string[];
  starRoutingAuthorizedIds: string[];
  refusedIds: string[];
  duplicateProviderIds: string[];
  byMovement: Record<string, number>;
  byHonestStage: Record<string, number>;
  byNextGate: Record<string, number>;
  defectsByKind: Record<string, number>;
  keyStoredCountsAsConnected: false;
  deepSeekExcluded: true;
  execution: 'DISABLED';
  label: string;
}

const tally = (xs: string[]): Record<string, number> => {
  const out: Record<string, number> = {};
  for (const x of xs) out[x] = (out[x] ?? 0) + 1;
  return out;
};

export function providerChainCensus(
  pairs: ProviderChainPair[] = [],
  opts: { nowMs: number; freshnessWindowMs: number },
): ProviderChainCensus {
  const audits = pairs.map((p) => auditProviderTransition(
    p.before, p.after,
    { ...opts, regressionReason: p.regressionReason ?? null }));
  const seen = new Map<string, number>();
  for (const a of audits) {
    const k = a.providerId.toLowerCase();
    seen.set(k, (seen.get(k) ?? 0) + 1);
  }
  const duplicateProviderIds = [...seen.entries()]
    .filter(([, n]) => n > 1).map(([k]) => k).sort();
  const nextGate = (a: TransitionAudit): string => {
    if (a.movement === 'REFUSED') return 'REFUSED_NO_GATE';
    const i = a.honestStage
      ? PROVIDER_CONNECTION_STAGES.indexOf(a.honestStage) : -1;
    return PROVIDER_CONNECTION_STAGES[i + 1] ?? 'NONE_FULL_CHAIN';
  };
  const connectedIds = audits.filter((a) => a.isConnected)
    .map((a) => a.providerId);
  const keyStoredOnlyIds = audits
    .filter((a) => a.honestStage === 'KEY_STORED' && !a.isConnected)
    .map((a) => a.providerId);
  const starRoutingAuthorizedIds = audits
    .filter((a) => a.starRoutingAuthorized).map((a) => a.providerId);
  const refusedIds = audits.filter((a) => a.movement === 'REFUSED')
    .map((a) => a.providerId);
  return {
    state: pairs.length ? 'MEASURED_FROM_SUPPLIED_PAIRS' : 'NO_INPUT_SUPPLIED',
    total: audits.length,
    audits,
    connectedIds, keyStoredOnlyIds, starRoutingAuthorizedIds, refusedIds,
    duplicateProviderIds,
    byMovement: tally(audits.map((a) => a.movement)),
    byHonestStage: tally(audits.map((a) => a.honestStage ?? 'NOT_STORED')),
    byNextGate: tally(audits.map(nextGate)),
    defectsByKind: tally(audits.flatMap((a) => a.defects)),
    keyStoredCountsAsConnected: false,
    deepSeekExcluded: true,
    execution: 'DISABLED',
    label: pairs.length
      ? `Provider chain census: ${audits.length} supplied, `
        + `${connectedIds.length} connected (CONNECTION_TESTED+ honest, defect-free), `
        + `${keyStoredOnlyIds.length} KEY_STORED only (never connected), `
        + `${starRoutingAuthorizedIds.length} STAR-routing authorized, `
        + `${refusedIds.length} refused (DeepSeek REVOKED / key material), `
        + `${duplicateProviderIds.length} duplicate id(s); execution DISABLED`
      : 'Provider chain census: NO_INPUT_SUPPLIED — no provider state '
        + 'measured, nothing claimed connected; KEY_STORED != CONNECTED, '
        + 'DeepSeek excluded, execution DISABLED',
  };
}

export function providerChainCensusViolations(
  c: ProviderChainCensus,
): string[] {
  const bad: string[] = [];
  if (c.execution !== 'DISABLED' || c.keyStoredCountsAsConnected !== false
    || c.deepSeekExcluded !== true) bad.push('census-surface');
  if (c.total !== c.audits.length) bad.push('census-total');
  const sum = (r: Record<string, number>) =>
    Object.values(r).reduce((n, x) => n + x, 0);
  if (sum(c.byMovement) !== c.total || sum(c.byHonestStage) !== c.total
    || sum(c.byNextGate) !== c.total) bad.push('census-partition');
  if (c.keyStoredOnlyIds.some((id) => c.connectedIds.includes(id)))
    bad.push('key-stored-counted-connected');
  if (c.starRoutingAuthorizedIds.some((id) => !c.connectedIds.includes(id)))
    bad.push('star-without-connection');
  if (c.refusedIds.some((id) => c.connectedIds.includes(id)
    || c.starRoutingAuthorizedIds.includes(id))) bad.push('refused-counted');
  if (c.audits.some((a) => /deepseek/i.test(a.providerId)
    && (a.isConnected || a.starRoutingAuthorized))) {
    bad.push('deepseek-counted');
  }
  return bad;
}
