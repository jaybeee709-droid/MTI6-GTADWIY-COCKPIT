/* Wave 62 provider / security / preservation census
 * (2026-12-16, base e95dee7).
 *
 * Cross-census agreement check composing Wave48 (provider
 * chain / F2-OPEN-1 / preservation prep), Wave54 provider
 * stages, and Wave55 preservation legs: the same provider
 * must not be CONNECTED in one census and KEY_STORED/NO_KEY/
 * REVOKED in another, STAR routing claimed in a stage list
 * without the full chain + owner ruling record in Wave48 is
 * refused, DeepSeek stays REVOKED/excluded everywhere,
 * F2-OPEN-1 stays OPEN (a closed claim is refused until
 * Daniel rules per importer), enforcement stays OFF (shadow
 * is not enforcement), and a backup-complete claim beside
 * PREP_ONLY/BLOCKED/UNMEASURED legs or prep packets is
 * refused — prep is never a completed backup. Claims are
 * partitioned CONSISTENT / REFUSED / UNMEASURED_CLAIM.
 * Execution DISABLED, canExecute false; nothing connects,
 * calls, routes, spends, uploads, or reads a key value. Pure. */
import {
  WAVE48_EXECUTION, censusWave48, wave48Violations,
  type Wave48Census, type Wave48Input,
} from './wave48-provider-security-preservation';
import { wave54Census, type Wave54Census, type Wave54Evidence } from './wave54-test-ci-pwa-security-provider-depth';
import { wave55Census, type Wave55Census, type Wave55Evidence } from './wave55-docs-counts-census-preservation';

export const WAVE62_EXECUTION = 'DISABLED' as const;
export const WAVE62_F2_OPEN1 = 'OPEN' as const;

export type ClaimVerdict62 =
  | 'CONSISTENT' | 'REFUSED_CONTRADICTS_CENSUS' | 'UNMEASURED_CLAIM';

export interface Wave62Claims {
  f2ClosedClaimed?: boolean | null;
  enforcementOnClaimed?: boolean | null;
  backupCompleteClaimed?: boolean | null;
  executionClaimedEnabled?: boolean | null;
}

export interface Wave62Input extends Wave48Input {
  providers54?: Wave54Evidence['providers'];
  legs55?: Wave55Evidence['legs'];
  claims?: Wave62Claims;
}

export interface Wave62Census {
  wave48: Wave48Census;
  wave54: Wave54Census;
  wave55: Wave55Census;
  f2Open1: 'OPEN';
  enforcement: 'OFF';
  claimVerdicts: { claim: string; verdict: ClaimVerdict62; detail: string }[];
  claimPartition: Record<ClaimVerdict62, number>;
  disagreements: string[];
  defects: string[];
  execution: 'DISABLED';
  canExecute: false;
  label: string;
}

export function censusWave62(input: Wave62Input): Wave62Census {
  const w48 = censusWave48(input);
  const w54 = wave54Census({ providers: input.providers54 });
  const w55 = wave55Census({ legs: input.legs55 });
  const claims = input.claims ?? {};
  const disagreements: string[] = [];

  for (const p of input.providers54 ?? []) {
    const id = p.id;
    if (id.toLowerCase() === 'deepseek' && p.stage !== 'REVOKED_EXCLUDED')
      disagreements.push(`provider ${id}: DeepSeek REVOKED/excluded — stage ${p.stage} refused from every tier`);
    if (w48.provider.connectedIds.includes(id)
      && (p.stage === 'KEY_STORED' || p.stage === 'NO_KEY' || p.stage === 'REVOKED_EXCLUDED'))
      disagreements.push(`provider ${id}: CONNECTED in chain census but ${p.stage} in stage census — KEY_STORED is never CONNECTED, censuses must agree`);
    if (p.stage === 'STAR_ROUTING_AUTHORIZED'
      && !w48.provider.starRoutingAuthorizedIds.includes(id))
      disagreements.push(`provider ${id}: STAR routing claimed in stage census without full chain + owner ruling record in chain census — refused`);
    if (w48.provider.keyStoredOnlyIds.includes(id)
      && (p.stage === 'PROVIDER_AVAILABLE' || p.stage === 'STAR_ROUTING_AUTHORIZED'))
      disagreements.push(`provider ${id}: KEY_STORED-only in chain census but ${p.stage} in stage census — stored key never rounds up to connected`);
  }

  const verdicts: Wave62Census['claimVerdicts'] = [];
  const add = (claim: string, verdict: ClaimVerdict62, detail: string) =>
    verdicts.push({ claim, verdict, detail });
  if (claims.f2ClosedClaimed != null) {
    add('f2-open1-closed', claims.f2ClosedClaimed
      ? 'REFUSED_CONTRADICTS_CENSUS' : 'CONSISTENT',
    `F2-OPEN-1 OPEN with remainder ${w48.security.remainder.length}; closes only by Daniel ruling per importer`);
  }
  if (claims.enforcementOnClaimed != null) {
    add('enforcement-on', claims.enforcementOnClaimed
      ? 'REFUSED_CONTRADICTS_CENSUS' : 'CONSISTENT',
    'enforcement OFF until separately authorized; shadow WOULD_ALLOW/WOULD_DENY is not enforcement');
  }
  if (claims.backupCompleteClaimed != null) {
    if (!claims.backupCompleteClaimed)
      add('backup-complete', 'CONSISTENT', 'no backup-complete claim; preservation stays prep until verified');
    else if (w55.backupComplete && w48.preservation.state !== 'PREP_ONLY'
      && w48.preservation.state !== 'REFUSED_OUTWARD_ACTION')
      add('backup-complete', 'CONSISTENT', 'every leg VERIFIED_PRESENT and no prep-only packet outstanding');
    else if (!input.legs55?.length && !input.preservationPackets?.length)
      add('backup-complete', 'UNMEASURED_CLAIM', 'backup claimed complete with no legs or packets handed in');
    else add('backup-complete', 'REFUSED_CONTRADICTS_CENSUS',
      `legs verified=${w55.legs.VERIFIED_PRESENT} prep=${w55.legs.PREP_ONLY_NOT_ARCHIVED} blocked=${w55.legs.BLOCKED_NAMED} unmeasured=${w55.legs.UNMEASURED}, packets=${w48.preservation.state}; prep is never a completed backup`);
  }
  if (claims.executionClaimedEnabled != null) {
    add('execution', claims.executionClaimedEnabled
      ? 'REFUSED_CONTRADICTS_CENSUS' : 'CONSISTENT',
    'execution DISABLED by design; canExecute always false');
  }

  const claimPartition: Record<ClaimVerdict62, number> = {
    CONSISTENT: 0, REFUSED_CONTRADICTS_CENSUS: 0, UNMEASURED_CLAIM: 0,
  };
  for (const v of verdicts) claimPartition[v.verdict] += 1;
  const defects = [
    ...disagreements,
    ...verdicts.filter((v) => v.verdict !== 'CONSISTENT')
      .map((v) => `${v.claim}:${v.verdict} (${v.detail})`),
  ];
  return {
    wave48: w48, wave54: w54, wave55: w55,
    f2Open1: 'OPEN', enforcement: 'OFF',
    claimVerdicts: verdicts, claimPartition, disagreements, defects,
    execution: 'DISABLED', canExecute: false,
    label: 'Wave62 census — censuses must agree; KEY_STORED != CONNECTED, '
      + 'F2-OPEN-1 OPEN, enforcement OFF, preservation PREP only; execution DISABLED',
  };
}

export function wave62Violations(input: Wave62Input): string[] {
  const c = censusWave62(input);
  const bad: string[] = [];
  if (WAVE48_EXECUTION !== 'DISABLED') bad.push('wave48-envelope-drift');
  bad.push(...wave48Violations(input).map((v) => `wave48:${v}`));
  const total = Object.values(c.claimPartition).reduce((n, x) => n + x, 0);
  if (total !== c.claimVerdicts.length) bad.push('claim-partition-broken');
  if (c.f2Open1 !== 'OPEN' || c.wave48.security.f2Open1 !== 'OPEN')
    bad.push('f2-open1-rounded-closed');
  if (c.enforcement !== 'OFF' || c.wave48.security.enforcement !== 'OFF'
    || c.wave48.security.shadowIsEnforcement !== false)
    bad.push('enforcement-or-shadow-drift');
  if (c.wave54.connectedProviderIds.some((id) => id.toLowerCase() === 'deepseek')
    || c.wave48.provider.connectedIds.some((id) => id.toLowerCase() === 'deepseek'))
    bad.push('deepseek-connected');
  if (c.execution !== 'DISABLED' || c.canExecute !== false)
    bad.push('envelope-drift');
  return bad;
}
