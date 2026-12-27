/* Provider triage lane D (Dec 27, 2026) — consolidated census
 * toward the 2,100-provider target, offline evidence only.
 *
 * Base: development 07cd126 (next-D refresh). This module advances TRIAGE, not
 * the seed count: it consolidates every triage inventory
 * already in-repo (awesome-selfhosted candidates; public-apis,
 * APIs.guru and Mobility Database parsers/plans), dedupes
 * against the live seed, and classifies each candidate
 * UNKNOWN_TRIAGE vs verified using assessEvidence() — the only
 * path to VERIFIED_FREE, requiring per-provider licence +
 * quota + cost + auth, each with source URL and check date.
 *
 * Honest result: 24 deduped providers were added to the seed
 * on 2026-12-27 with official-docs free-access evidence
 * (VERIFIED_ADDITIONS_2026_12_27 in provider-registry-2100),
 * moving the seed 763 to 794 and the shortfall to 1,306.
 * Get-C (2026-12-27) then licence-verified and imported 43
 * of those candidates (VERIFIED_SELFHOSTED_GET_C_2026_12_27),
 * moving the seed 794 to 837, shortfall 1,263 (837 + 1,263 =
 * 2,100); installed still 0, host decision still owed. The
 * remaining candidates still carry a licence NAME to verify
 * (no source URL, no check date, no quota/cost/auth
 * evidence), so they stay UNKNOWN_TRIAGE and count toward
 * 2,100 only after per-provider triage + a host decision by
 * Daniel. Get2-C (2026-12-27) licence-verified 19 more
 * self-hosted plus 33 keyless/free-registration APIs
 * (VERIFIED_GET2_C_2026_12_27), seed 844 to 896, shortfall
 * 1,204; 11 self-hosted candidates remain UNKNOWN_TRIAGE
 * (projected 907, shortfall 1,193 — projection only). public-apis, APIs.guru
 * and Mobility hold parsers/plans with ZERO stored provider
 * rows in-repo, so they contribute 0 candidates and 0 verified
 * until an authorized bounded import runs. Get3-C
 * (2026-12-27) licence-verified 42 more self-hosted plus
 * 14 keyless APIs (VERIFIED_GET3_C_2026_12_27) against the
 * integrated 904 seed. Seed is 966 integrated, shortfall 1,134
 * (966 + 1,134 = 2,100); 11 candidates remain
 * UNKNOWN_TRIAGE (projected 971, shortfall 1,129 —
 * projection only). Listing connects/installs nothing, creates
 * no account, reads no key value, spends nothing.
 * Execution DISABLED, main FROZEN, PR #1 HOLD, DeepSeek absent. */
import {
  PROVIDER_REGISTRY_SEED, PROVIDER_TARGET, providerRegistryCounts,
  providerRegistryProblems,
} from './provider-registry-2100.ts';
import {
  AWESOME_SELFHOSTED_TRIAGE, awesomeSelfHostedCounts,
  awesomeSelfHostedProblems,
} from './awesome-selfhosted-triage.ts';
import { assessEvidence, normProviderName, sumCounts }
  from './lanes13-16-triage-core.ts';

export const LANE_D_BASE = 'development 07cd126';
export const LANE_D_DATE = '2026-12-27';

export interface LaneDCandidate {
  name: string;
  source: 'awesome-selfhosted';
  /** UNKNOWN_TRIAGE until complete sourced evidence exists. */
  freeStatus: 'UNKNOWN_TRIAGE' | 'VERIFIED_FREE';
  verifiedFree: boolean;
  /** Evidence legs still missing (licence/quota/cost/auth). */
  missingEvidence: string[];
  licenceToVerify: string;
  hostNeed: string;
  lane: string;
  relation: 'FALLBACK' | 'COMPLEMENT';
  fallbackGroup: string;
  /** False until triage + host decision; projection only. */
  countsToward2100Now: false;
  installed: false;
  execution: 'DISABLED';
}

/* Dedupe is re-checked here against the live seed, not trusted
 * from the candidate state alone. No stored evidence object
 * exists for any candidate, so assessEvidence() honestly
 * returns UNKNOWN_TRIAGE with all four legs missing. */
const SEED_IDS = new Set(PROVIDER_REGISTRY_SEED.map((p) => p.id));

export const LANE_D_CANDIDATES: LaneDCandidate[] =
  AWESOME_SELFHOSTED_TRIAGE
    .filter((c) => c.state === 'NOT_INSTALLED_TRIAGE'
      && !SEED_IDS.has(normProviderName(c.name)))
    .map((c) => {
      const a = assessEvidence(undefined);
      return {
        name: c.name,
        source: 'awesome-selfhosted' as const,
        freeStatus: a.verifiedFree ? 'VERIFIED_FREE' as const
          : 'UNKNOWN_TRIAGE' as const,
        verifiedFree: a.verifiedFree,
        missingEvidence: a.missing,
        licenceToVerify: c.licenceToVerify,
        hostNeed: c.hostNeed,
        lane: c.lane,
        relation: c.relation,
        fallbackGroup: c.fallbackGroup,
        countsToward2100Now: false as const,
        installed: false as const,
        execution: 'DISABLED' as const,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));

/* Import-lane inventories with parsers/plans but no stored
 * provider rows in-repo: 0 candidates, 0 verified, honestly. */
export const LANE_D_EMPTY_INVENTORIES = [
  { catalog: 'public-apis community list', storedRows: 0,
    verifiedFree: 0, status: 'PARSER_AND_PLAN_ONLY',
    module: 'src/lanes13-16-public-apis-triage.ts' },
  { catalog: 'APIs.guru OpenAPI Directory', storedRows: 0,
    verifiedFree: 0, status: 'PARSER_AND_PLAN_ONLY',
    module: 'src/lanes13-16-apis-guru-triage.ts' },
  { catalog: 'Mobility Database', storedRows: 0,
    verifiedFree: 0, status: 'PARSER_AND_PLAN_ONLY',
    module: 'src/lanes9-12-mobility.ts' },
] as const;

export function laneDTriageCounts() {
  const seed = providerRegistryCounts();
  const selfHosted = awesomeSelfHostedCounts();
  const verified = LANE_D_CANDIDATES.filter((c) => c.verifiedFree).length;
  const byHost: Record<string, number> = {};
  const byLane: Record<string, number> = {};
  for (const c of LANE_D_CANDIDATES) {
    byHost[c.hostNeed] = (byHost[c.hostNeed] ?? 0) + 1;
    byLane[c.lane] = (byLane[c.lane] ?? 0) + 1;
  }
  return {
    target: PROVIDER_TARGET,
    seedUnique: seed.seedUnique,
    shortfall: seed.shortfall,
    seedByFree: seed.byFree,
    seedByRelation: seed.byRelation,
    candidatesTotal: AWESOME_SELFHOSTED_TRIAGE.length,
    candidatesNewUnknownTriage: LANE_D_CANDIDATES.length - verified,
    candidatesVerifiedFree: verified,
    candidatesAlreadySeededDedupe:
      AWESOME_SELFHOSTED_TRIAGE.length - LANE_D_CANDIDATES.length,
    emptyInventories: LANE_D_EMPTY_INVENTORIES.length,
    emptyInventoryStoredRows:
      LANE_D_EMPTY_INVENTORIES.reduce((a, i) => a + i.storedRows, 0),
    /* Projection only — after per-provider triage + host call. */
    projectedSeedIfTriaged: seed.seedUnique + LANE_D_CANDIDATES.length,
    shortfallAfterProjection:
      Math.max(0, PROVIDER_TARGET - seed.seedUnique - LANE_D_CANDIDATES.length),
    selfHostedProjectionAgrees:
      selfHosted.projectedSeedIfTriaged
        === seed.seedUnique + LANE_D_CANDIDATES.length,
    byHost, byLane,
    execution: 'DISABLED' as const,
  };
}

export function laneDTriageProblems(): string[] {
  const out: string[] = [
    ...providerRegistryProblems().map((p) => `seed: ${p}`),
    ...awesomeSelfHostedProblems().map((p) => `selfhosted: ${p}`),
  ];
  const c = laneDTriageCounts();
  if (c.seedUnique + c.shortfall !== c.target)
    out.push('seed + shortfall != target');
  if (sumCounts(c.seedByFree) !== c.seedUnique)
    out.push('seed free classes do not sum to seed');
  if (sumCounts(c.seedByRelation) !== c.seedUnique)
    out.push('seed relations do not sum to seed');
  if (c.candidatesNewUnknownTriage + c.candidatesVerifiedFree
      + c.candidatesAlreadySeededDedupe !== c.candidatesTotal)
    out.push('candidate breakdown does not sum to candidate total');
  if (c.projectedSeedIfTriaged + c.shortfallAfterProjection !== c.target)
    out.push('projection + projected shortfall != target');
  if (sumCounts(c.byHost) !== LANE_D_CANDIDATES.length)
    out.push('byHost does not sum to candidates');
  if (sumCounts(c.byLane) !== LANE_D_CANDIDATES.length)
    out.push('byLane does not sum to candidates');
  if (!c.selfHostedProjectionAgrees)
    out.push('self-hosted projection disagrees with lane D');
  const ids = new Set<string>();
  for (const cand of LANE_D_CANDIDATES) {
    const id = normProviderName(cand.name);
    if (ids.has(id)) out.push(`duplicate candidate: ${cand.name}`);
    ids.add(id);
    if (SEED_IDS.has(id)) out.push(`candidate already seeded: ${cand.name}`);
    if (cand.countsToward2100Now !== false)
      out.push(`candidate claimed counting now: ${cand.name}`);
    if (cand.verifiedFree && cand.missingEvidence.length > 0)
      out.push(`verified with missing evidence: ${cand.name}`);
    if (/deepseek/i.test(cand.name)) out.push('excluded provider present');
    if (cand.execution !== 'DISABLED')
      out.push(`execution not disabled: ${cand.name}`);
  }
  return out;
}

export function laneDCanExecute(): false { return false; }
