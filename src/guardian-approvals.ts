/* MTI6 Guardian approvals + camera/traffic + commercial gate
 * (lane C, owner Dec 26, 2026).
 *
 * Audit finding this module encodes: four different things share
 * near-identical names and must never be conflated —
 *   1. Guardian decision engine: guardianDecide() in
 *      master-universal-api-registry.ts. Pure, read-only verdicts
 *      (ALLOW_READ / FALLBACK_NEXT / LOCAL_FALLBACK / NOT_CONNECTED
 *      / REFUSE), 429 hard stop, 80% near-limit switch, $0 default
 *      ceiling, execution always DISABLED.
 *   2. Gateway guard proxy: netlify/functions/mti6-proxy-guard.mjs
 *      wired OBSERVE-ONLY (2026-12-18); ratecap/enforce are clamped
 *      to observe in mti6-proxy.mjs until a separate Daniel tap.
 *      CONTROL_PLANE_AUTH_ENFORCED = false. It denies nothing.
 *   3. Angels: alert lifecycle surface (angel-security.ts) with NO
 *      detectors behind it and no autonomous enforcement; an alert
 *      exists only because Daniel recorded it.
 *   4. "The Guardian" newspaper API: KEY_STORED, not connected —
 *      a news provider, not a security mechanism.
 *
 * This module adds the missing layer in front of (1): an APPROVAL
 * gate. Reachability is not rights. A feed measured reachable on a
 * dated day (NYCDOT, 2026-12-18) is still BLOCKED_AGREEMENT until
 * the agreement is signed, and a submitted application (511NY) is
 * blocked until approved — and must never be re-applied for.
 * Commercial legs are gated separately: free-first, $0 ceiling by
 * default, commercial only when a documented free-chain gap makes
 * it needed, and even then only PREPARED for Daniel's specific yes
 * (named service + exact terms + cap) before any card/paid step.
 *
 * Pure module: connects nothing, fetches nothing, reads no env
 * value, creates no account, spends nothing, flips no enforcement,
 * authorizes no execution. Main FROZEN, money OWNER_ONLY.
 */
import {
  guardianDecide,
  type GuardianDecision,
  type MasterProviderState,
  type ProviderFacts,
} from './master-universal-api-registry.ts';

export const GUARDIAN_ENFORCEMENT = 'OFF_OBSERVE_ONLY' as const;
export const COMMERCIAL_COST_CEILING_DEFAULT = 0 as const;

export const GUARDIAN_SURFACES = [
  { id: 'decision-engine', label: 'Guardian decision engine (guardianDecide)',
    state: 'PURE_READ_ONLY',
    note: 'Verdicts only; ALLOW_READ is the best outcome it can give. Execution DISABLED in every verdict.' },
  { id: 'guard-proxy', label: 'Gateway guard proxy (mti6-proxy-guard)',
    state: 'OBSERVE_ONLY_CLAMPED',
    note: 'Wired 2026-12-18 observe-only; ratecap/enforce clamped to observe until a separate Daniel tap. Denies nothing today.' },
  { id: 'angels', label: 'Angels (angel-security alert lifecycle)',
    state: 'NO_DETECTORS_NO_AUTONOMY',
    note: 'Alerts exist only when Daniel records them; no scanning, no autonomous enforcement, no live security feed claimed.' },
  { id: 'guardian-news-api', label: 'The Guardian newspaper API',
    state: 'KEY_STORED_NOT_CONNECTED',
    note: 'A news provider with a stored key. Not a security mechanism; KEY_STORED is not connected.' },
] as const;

export type ApprovalState =
  /* Application sent, awaiting decision. Re-applying is forbidden. */
  | 'APPLICATION_SUBMITTED_DO_NOT_REAPPLY'
  /* Agreement requested, unsigned. Reachability is not rights. */
  | 'BLOCKED_AGREEMENT_UNSIGNED'
  /* Dated measurement on record; recheck owed, never "live now". */
  | 'RECORDED_LIVE_DATED'
  /* Wired in code, no dated measured ok yet. */
  | 'CONFIGURED_UNTESTED'
  /* Key stored only; not connected, not tested. */
  | 'KEY_STORED'
  /* Seam/candidate only; nothing wired or approved. */
  | 'NOT_CONNECTED'
  | 'CANDIDATE_NOT_CONNECTED'
  /* Paid/commercial terms; Daniel specific yes required first. */
  | 'COMMERCIAL_GATED_OWNER_YES';

export interface ApprovalRecord {
  id: string;
  provider: string;
  domain: 'cameras' | 'traffic';
  approval: ApprovalState;
  /** Master-registry provider state this approval maps to. */
  masterState: MasterProviderState;
  costClass: 'FREE' | 'FREE_IF_APPROVED' | 'COMMERCIAL' | 'UNKNOWN';
  /** ISO date of the dated measurement/application, if any. */
  datedAt: string | null;
  doNotReapply: boolean;
  /** May MTI6 ingest/display this feed at all right now? */
  canIngest: boolean;
  terms: string;
  nextStep: string;
}

/* Camera/traffic approvals as recorded in-repo (Dec 18–26, 2026).
 * Order inside each domain IS the fallback order: lawful free legs
 * first, commercial legs last behind the commercial gate. */
export const CAMERA_TRAFFIC_APPROVALS: ApprovalRecord[] = [
  { id: 'nycdot-cameras', provider: 'NYCDOT cameras', domain: 'cameras',
    approval: 'BLOCKED_AGREEMENT_UNSIGNED', masterState: 'NOT_CONNECTED',
    costClass: 'FREE_IF_APPROVED', datedAt: '2026-12-18',
    doNotReapply: false, canIngest: false,
    terms: 'Data-sharing agreement requested 2026-12-18, awaiting reply/signature. Gateway reachability was measured 2026-12-18 (dated, not remeasured) but reachability is NOT rights; cameras.nyc returns BLOCKED_AGREEMENT 403 before any upstream fetch.',
    nextStep: 'Wait for the signed agreement. Do not ingest, scrape around, or label reachable as live.' },
  { id: '511ny', provider: '511NY cameras + traffic', domain: 'cameras',
    approval: 'APPLICATION_SUBMITTED_DO_NOT_REAPPLY',
    masterState: 'NOT_CONNECTED', costClass: 'FREE_IF_APPROVED',
    datedAt: null, doNotReapply: true, canIngest: false,
    terms: 'Free developer access if approved (10 calls/60s, attribution "powered by 511NY"). Application already submitted, manual review; feeds BLOCKED until approved.',
    nextStep: 'DO NOT re-apply. Wait for the approval email, then key goes to proxy/secure store only — never chat, never frontend.' },
  { id: 'windy-webcams', provider: 'Windy webcams', domain: 'cameras',
    approval: 'RECORDED_LIVE_DATED', masterState: 'RECORDED_LIVE',
    costClass: 'FREE', datedAt: '2026-12-18',
    doNotReapply: false, canIngest: true,
    terms: 'Gateway measured LIVE 2026-12-18 (dated). Terms: image links to Windy page, visible windy.com credit, unmutated image URLs, no cache/archive, SNAPSHOT + age, never LIVE video.',
    nextStep: 'Recheck owed before any current-live claim; serve dated SNAPSHOT labels only.' },
  { id: 'caltrans-cameras', provider: 'Caltrans cameras', domain: 'cameras',
    approval: 'CONFIGURED_UNTESTED', masterState: 'CONFIGURED_UNTESTED',
    costClass: 'FREE', datedAt: null,
    doNotReapply: false, canIngest: false,
    terms: 'Keyless gateway leg wired (cameras.california); leg UNMEASURED on record. Wired is not tested and not live.',
    nextStep: 'One dated split probe of this feed alone before any live claim.' },
  { id: 'utah-cameras', provider: 'Utah UDOT cameras', domain: 'cameras',
    approval: 'RECORDED_LIVE_DATED', masterState: 'RECORDED_LIVE',
    costClass: 'FREE', datedAt: '2026-12-18',
    doNotReapply: false, canIngest: true,
    terms: 'Measured 2026-12-18 (dated, not remeasured); keyless endpoint returns a fixed featured set, statewide list needs the free UDOT developer key.',
    nextStep: 'Recheck owed; featured set only until a key is separately approved.' },
  { id: 'maryland-louisiana-cameras', provider: 'Maryland / Louisiana cameras',
    domain: 'cameras', approval: 'CONFIGURED_UNTESTED',
    masterState: 'CONFIGURED_UNTESTED', costClass: 'FREE', datedAt: null,
    doNotReapply: false, canIngest: false,
    terms: 'Keyless gateway legs wired; UNMEASURED on record. One feed answering proves nothing about the others.',
    nextStep: 'Dated split probe per feed before any live claim.' },
  { id: 'earthcam', provider: 'EarthCam licensed', domain: 'cameras',
    approval: 'COMMERCIAL_GATED_OWNER_YES',
    masterState: 'CANDIDATE_NOT_CONNECTED', costClass: 'COMMERCIAL',
    datedAt: null, doNotReapply: false, canIngest: false,
    terms: 'Licensed/commercial player terms; link-out only today. Commercial leg: free chain first, Daniel specific yes (named service + terms + cap) before any card/paid step.',
    nextStep: 'Only if a documented free-chain gap needs it: prepare the exact terms for Daniel; do not sign up.' },
  { id: 'nyc-open-data', provider: 'NYC Open Data (Socrata)', domain: 'traffic',
    approval: 'NOT_CONNECTED', masterState: 'NOT_CONNECTED',
    costClass: 'FREE', datedAt: null,
    doNotReapply: false, canIngest: false,
    terms: 'Free, keyless / app token optional, NYC open data terms. Candidate leg only — no dataset wired or measured yet.',
    nextStep: 'Pick a named dataset, wire a read seam, dated measured test; until then traffic floor stays NOT_CONNECTED.' },
  { id: 'open511', provider: 'Open511', domain: 'traffic',
    approval: 'CANDIDATE_NOT_CONNECTED',
    masterState: 'CANDIDATE_NOT_CONNECTED', costClass: 'UNKNOWN',
    datedAt: null, doNotReapply: false, canIngest: false,
    terms: 'Candidate only: licence/quota/cost/coverage unevaluated. There is no single 511 API; each jurisdiction is governed individually.',
    nextStep: 'Evaluate licence + cost free-first before any signup; candidate is not connected.' },
  { id: 'mapbox-traffic', provider: 'Mapbox', domain: 'traffic',
    approval: 'KEY_STORED', masterState: 'KEY_STORED',
    costClass: 'UNKNOWN', datedAt: null,
    doNotReapply: false, canIngest: false,
    terms: 'Key stored in Netlify 2026-12-24; KEY_STORED is not connected and no traffic leg is tested. Paid tiers sit behind the commercial gate.',
    nextStep: 'Dated connection test of a named free leg first; any paid tier needs Daniel specific yes.' },
  { id: 'tomtom-here-traffic', provider: 'TomTom / HERE Traffic',
    domain: 'traffic', approval: 'COMMERCIAL_GATED_OWNER_YES',
    masterState: 'CANDIDATE_NOT_CONNECTED', costClass: 'COMMERCIAL',
    datedAt: null, doNotReapply: false, canIngest: false,
    terms: 'Commercial traffic APIs. Free-first rule: 511NY/NYC Open Data/Open511 legs are exhausted and the gap documented before either is even prepared for Daniel.',
    nextStep: 'No signup, no card. Prepare exact price/terms/cap for Daniel specific yes only when a real gap is documented.' },
];

export const APPROVAL_FLOORS = {
  cameras: { localFallback: 'Camera location marker only, then unavailable.',
    floor: 'NO_DATA' },
  traffic: { localFallback: 'Road network without traffic, labelled as such.',
    floor: 'NOT_CONNECTED' },
} as const;

/* ---- Commercial gate: free-first, $0 default, owner yes ---- */
export interface CommercialFacts {
  provider: string;
  /** Estimated cost; null = UNKNOWN cost. */
  costEstimate: number | null;
  /** Defaults to $0 when omitted. */
  costCeiling?: number;
  requiresCard: boolean;
  /** A free leg can serve this need right now. */
  freeLegAvailable: boolean;
  /** Free chain walked and the gap written down. */
  freeChainExhausted: boolean;
  /** Why commercial is needed at all; '' = not needed yet. */
  needReason: string;
  /** Daniel said yes to THIS service, THESE terms, THIS cap. */
  danielSpecificYes: boolean;
}
export interface CommercialVerdict {
  verdict: 'USE_FREE_FIRST' | 'NOT_NEEDED_YET'
    | 'NEEDS_DANIEL_SPECIFIC_YES' | 'PREPARED_FOR_OWNER'
    | 'FREE_WITHIN_CEILING';
  reasons: string[];
  /** This module never spends; best case is prepared for Daniel. */
  spend: 'DISABLED';
}

export function commercialGate(f: CommercialFacts): CommercialVerdict {
  const ceiling = f.costCeiling ?? COMMERCIAL_COST_CEILING_DEFAULT;
  const out = (verdict: CommercialVerdict['verdict'], reasons: string[]):
    CommercialVerdict => ({ verdict, reasons, spend: 'DISABLED' });
  if (f.freeLegAvailable)
    return out('USE_FREE_FIRST',
      ['a free leg can serve this; commercial is not needed']);
  if (!f.freeChainExhausted || !f.needReason.trim())
    return out('NOT_NEEDED_YET',
      ['commercial only when needed: walk the free chain and document the gap first']);
  if (f.costEstimate === null)
    return out('NEEDS_DANIEL_SPECIFIC_YES',
      ['cost UNKNOWN; never spend blind — exact price/terms/cap to Daniel first']);
  if (f.costEstimate <= ceiling && !f.requiresCard)
    return out('FREE_WITHIN_CEILING',
      [`cost ${f.costEstimate} within ceiling ${ceiling}, no card step`]);
  if (!f.danielSpecificYes)
    return out('NEEDS_DANIEL_SPECIFIC_YES', [
      f.requiresCard
        ? 'card step needs Daniel specific yes for this named service and its exact terms'
        : `cost ${f.costEstimate} over ceiling ${ceiling}; Daniel specific yes + cap required`,
    ]);
  return out('PREPARED_FOR_OWNER',
    ['specific yes recorded; still only PREPARED — the paid step itself is Daniel tap, never automatic']);
}

/* ---- Approval gate in front of the Guardian decision ---- */
export interface ApprovalLegResult {
  provider: string;
  approval: ApprovalState;
  canIngest: boolean;
  decision: GuardianDecision['decision'] | 'BLOCKED_APPROVAL';
  reasons: string[];
}

const BLOCKED_WORDS: Partial<Record<ApprovalState, string>> = {
  APPLICATION_SUBMITTED_DO_NOT_REAPPLY:
    'application submitted, awaiting approval — DO NOT re-apply; blocked until approved',
  BLOCKED_AGREEMENT_UNSIGNED:
    'agreement unsigned; reachability is not rights — no ingest until signed',
  KEY_STORED: 'KEY_STORED is not connected; dated test owed before routing',
  NOT_CONNECTED: 'not connected; a seam cannot answer',
  CANDIDATE_NOT_CONNECTED: 'candidate only; not connected',
  COMMERCIAL_GATED_OWNER_YES:
    'commercial leg; free-first + Daniel specific yes before any card/paid step',
  CONFIGURED_UNTESTED: 'wired but UNMEASURED; dated probe owed before any live claim',
};

/** Walk one domain's approval chain. A leg may serve only if its
 *  approval allows ingest AND guardianDecide() ALLOW_READs measured
 *  facts for it. Approval blocks are decided before Guardian is
 *  even consulted, so no fact pattern can talk past an unsigned
 *  agreement or a submitted application. */
export function planApprovalFallback(
  domain: 'cameras' | 'traffic',
  facts: Record<string, Partial<ProviderFacts>> = {},
): { domain: string; chosen: string | null;
     legs: ApprovalLegResult[]; floor: string; localFallback: string } {
  const legs: ApprovalLegResult[] = [];
  for (const rec of CAMERA_TRAFFIC_APPROVALS.filter((r) => r.domain === domain)) {
    if (!rec.canIngest) {
      legs.push({ provider: rec.provider, approval: rec.approval,
        canIngest: false, decision: 'BLOCKED_APPROVAL',
        reasons: [BLOCKED_WORDS[rec.approval] ?? rec.approval] });
      continue;
    }
    const f: ProviderFacts = {
      provider: rec.provider, state: rec.masterState,
      available: false, authenticated: false, permissionGranted: false,
      freshnessSec: null, maxFreshnessSec: 300, coverageOk: false,
      functionOk: false, accuracyOk: false, rateUsedPct: null,
      costEstimate: null, costCeiling: COMMERCIAL_COST_CEILING_DEFAULT,
      deviceOk: false, licenceVerified: true, securityOk: false,
      circuitOpen: false, lastStatus429: false, emergencyPause: false,
      manualOverride: 'AUTO', wantsExecution: false,
      ...(facts[rec.provider] ?? {}),
    };
    /* Approval facts are not overridable by caller facts. */
    f.provider = rec.provider; f.state = rec.masterState;
    f.licenceVerified = true; f.wantsExecution = false;
    const d = guardianDecide(f);
    legs.push({ provider: rec.provider, approval: rec.approval,
      canIngest: true, decision: d.decision, reasons: d.reasons });
    if (d.decision === 'ALLOW_READ')
      return { domain, chosen: rec.provider, legs,
        floor: APPROVAL_FLOORS[domain].floor,
        localFallback: APPROVAL_FLOORS[domain].localFallback };
  }
  return { domain, chosen: null, legs,
    floor: APPROVAL_FLOORS[domain].floor,
    localFallback: APPROVAL_FLOORS[domain].localFallback };
}

export function guardianApprovalsCounts() {
  const byApproval = {} as Record<ApprovalState, number>;
  for (const r of CAMERA_TRAFFIC_APPROVALS)
    byApproval[r.approval] = (byApproval[r.approval] ?? 0) + 1;
  return {
    records: CAMERA_TRAFFIC_APPROVALS.length,
    cameras: CAMERA_TRAFFIC_APPROVALS.filter((r) => r.domain === 'cameras').length,
    traffic: CAMERA_TRAFFIC_APPROVALS.filter((r) => r.domain === 'traffic').length,
    canIngest: CAMERA_TRAFFIC_APPROVALS.filter((r) => r.canIngest).length,
    doNotReapply: CAMERA_TRAFFIC_APPROVALS.filter((r) => r.doNotReapply).length,
    byApproval,
    surfaces: GUARDIAN_SURFACES.length,
    enforcement: GUARDIAN_ENFORCEMENT,
    commercialCeilingDefault: COMMERCIAL_COST_CEILING_DEFAULT,
  };
}

export function guardianApprovalsProblems(): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const r of CAMERA_TRAFFIC_APPROVALS) {
    if (seen.has(r.id)) problems.push(`duplicate id ${r.id}`);
    seen.add(r.id);
    if (!r.terms.trim() || !r.nextStep.trim())
      problems.push(`${r.id}: missing terms/next step`);
    if (r.approval === 'APPLICATION_SUBMITTED_DO_NOT_REAPPLY'
        && !r.doNotReapply)
      problems.push(`${r.id}: submitted application must be do-not-reapply`);
    if (r.canIngest && r.approval !== 'RECORDED_LIVE_DATED')
      problems.push(`${r.id}: canIngest without dated recorded-live approval`);
    if (r.approval === 'RECORDED_LIVE_DATED' && !r.datedAt)
      problems.push(`${r.id}: dated state without a date`);
    if (r.costClass === 'COMMERCIAL'
        && r.approval !== 'COMMERCIAL_GATED_OWNER_YES')
      problems.push(`${r.id}: commercial leg not behind owner-yes gate`);
    if (r.canIngest && r.costClass === 'COMMERCIAL')
      problems.push(`${r.id}: commercial leg ingestible without owner yes`);
  }
  for (const domain of ['cameras', 'traffic'] as const) {
    const chain = CAMERA_TRAFFIC_APPROVALS.filter((r) => r.domain === domain);
    if (chain.length < 2) problems.push(`${domain}: chain too short`);
    const firstCommercial = chain.findIndex((r) => r.costClass === 'COMMERCIAL');
    if (firstCommercial >= 0
        && chain.slice(firstCommercial).some((r) => r.costClass === 'FREE'))
      problems.push(`${domain}: free leg ordered behind a commercial leg`);
  }
  const blob = JSON.stringify(CAMERA_TRAFFIC_APPROVALS);
  if (/deepseek/i.test(blob)) problems.push('excluded provider present');
  if (/(sk-[A-Za-z0-9]|ghp_[A-Za-z0-9]|AKIA[A-Z0-9]|-----BEGIN)/.test(blob))
    problems.push('secret-shaped value present');
  return problems;
}

export function guardianApprovalsCanExecute(): false { return false; }
