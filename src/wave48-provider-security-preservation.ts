/* Wave 48 provider / security / preservation depth
 * (2026-12-16, base 3f35e5f).
 *
 * One census over the Wave34 pure audits: provider chain
 * (KEY_STORED is never CONNECTED, DeepSeek REVOKED/excluded,
 * STAR routing only with the full chain + owner ruling record),
 * security posture (F2-OPEN-1 OPEN until Daniel rules per
 * importer, enforcement OFF, shadow is not enforcement, F4
 * gate/dual-write OFF), preservation prep (legs READY_TO_ASK /
 * BLOCKED only, no leg DONE/APPROVED, outward steps refused,
 * secret-shaped entries refused with names withheld).
 * Cross-lane contradiction naming: a STAR-authorized provider
 * beside a posture defect, or a ready preservation packet
 * beside an open F2 remainder, is named — never rounded into
 * "connected / enforced / backed up". Execution DISABLED,
 * canExecute false; nothing connects, calls, routes, spends,
 * uploads, or reads a key value. Pure. */
import {
  providerChainCensus, providerChainCensusViolations,
  type ProviderChainPair,
} from './wave34-provider-chain-census';
import {
  wave34SecurityCensus, wave34SecurityCensusViolations,
} from './wave34-security-f2-open1-census';
import {
  preservationPrepCensus, preservationPrepCensusViolations,
  type PreservationPrepPacketInput,
} from './wave34-preservation-prep-census';
import type { F2F4PostureInput } from './security-f2-f4-posture';

export const WAVE48_EXECUTION = 'DISABLED' as const;

export interface Wave48Input {
  providerPairs?: ProviderChainPair[];
  candidatePaths?: string[];
  posture?: F2F4PostureInput;
  preservationPackets?: PreservationPrepPacketInput[];
  nowMs: number;
  freshnessWindowMs: number;
}

export interface Wave48Census {
  provider: ReturnType<typeof providerChainCensus>;
  security: ReturnType<typeof wave34SecurityCensus>;
  preservation: ReturnType<typeof preservationPrepCensus>;
  contradictions: string[];
  execution: 'DISABLED';
  canExecute: false;
  label: string;
}

export function censusWave48(input: Wave48Input): Wave48Census {
  const provider = providerChainCensus(input.providerPairs ?? [], {
    nowMs: input.nowMs, freshnessWindowMs: input.freshnessWindowMs,
  });
  const security = wave34SecurityCensus({
    candidatePaths: input.candidatePaths, posture: input.posture,
  });
  const preservation = preservationPrepCensus(
    input.preservationPackets ?? []);
  const contradictions: string[] = [];
  if (provider.starRoutingAuthorizedIds.length > 0
    && security.defects.length > 0)
    contradictions.push('star-authorized-beside-security-defects (routing claim and posture defects coexist; neither rounds the other away)');
  if (preservation.packetsFullyReadyToAsk > 0
    && security.f2Open1 === 'OPEN')
    contradictions.push('preservation-ready-beside-f2-open1 (a ready-to-ask packet is prep, not a backup, and F2-OPEN-1 stays OPEN)');
  if (provider.connectedIds.length > 0
    && preservation.state === 'REFUSED_OUTWARD_ACTION')
    contradictions.push('connected-beside-refused-outward-preservation (connection evidence never authorizes an outward preservation step)');
  return {
    provider, security, preservation, contradictions,
    execution: 'DISABLED', canExecute: false,
    label: 'Wave48 census — KEY_STORED != CONNECTED, enforcement OFF, '
      + 'preservation PREP only; execution DISABLED',
  };
}

export function wave48Violations(input: Wave48Input): string[] {
  const c = censusWave48(input);
  const bad: string[] = [];
  bad.push(...providerChainCensusViolations(c.provider)
    .map((v) => `provider:${v}`));
  bad.push(...wave34SecurityCensusViolations(c.security)
    .map((v) => `security:${v}`));
  bad.push(...preservationPrepCensusViolations(c.preservation)
    .map((v) => `preservation:${v}`));
  if (c.provider.keyStoredCountsAsConnected !== false)
    bad.push('key-stored-counted-connected');
  if (c.provider.deepSeekExcluded !== true) bad.push('deepseek-not-excluded');
  if (c.provider.connectedIds.some((id) =>
    c.provider.keyStoredOnlyIds.includes(id)))
    bad.push('stored-only-in-connected');
  if (c.security.enforcement !== 'OFF'
    || c.security.shadowIsEnforcement !== false)
    bad.push('enforcement-or-shadow-drift');
  if (c.security.remainder.length > 0 && c.security.f2Open1 !== 'OPEN')
    bad.push('f2-open1-rounded-closed');
  if (c.preservation.anyLegDoneOrApproved !== false)
    bad.push('preservation-leg-done-or-approved');
  if (c.execution !== 'DISABLED' || c.canExecute !== false)
    bad.push('envelope-drift');
  return bad;
}
