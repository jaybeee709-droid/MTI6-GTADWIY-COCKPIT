/* Lanes 13-16 shared triage core (owner Dec 27, 2026).
 *
 * Audit base: origin/development 6e831e7. The existing provider
 * registry (src/provider-registry-2100.ts) seeds 760 unique
 * providers toward the 2,100 target (1,340 shortfall, measured
 * by providerRegistryCounts() at this base; the doc claim and
 * the computed count agree). Lanes 13-16 are CONSUMERS/TRIAGE
 * for the import lanes that registry already names
 * (Transitland Atlas, NASA CMR, Geofabrik, public-apis,
 * APIs.guru). They add no provider rows to the 760, duplicate
 * no existing name, connect nothing, fetch nothing at import,
 * create no account, read no key value, spend no credit, and
 * scrape nothing in bulk: every parser takes caller-supplied
 * text/JSON and every network step is a named PLAN, not a call.
 *
 * Truth rules (all four lanes):
 * - A catalog listing is not a connection and not proof of free.
 * - VERIFIED_FREE requires per-provider evidence for licence,
 *   quota, cost AND auth, each with a source URL and check
 *   date. Anything missing stays UNKNOWN_TRIAGE.
 * - UNKNOWN is never zero; unmeasured counts are null/UNKNOWN,
 *   never invented. Counts that are reported must sum.
 * - Execution DISABLED, main FROZEN, PR #1 HOLD, money
 *   OWNER_ONLY, 429 is a hard stop, DeepSeek REVOKED/absent.
 */
import { PROVIDER_REGISTRY_SEED } from './provider-registry-2100.ts';

export const LANES_13_16_BASE = 'origin/development 6e831e7';
export const LANES_13_16_AUDITED_SEED = 760;
export const LANES_13_16_TARGET = 2100;

/** Normalize a provider name to the registry dedupe key shape. */
export const normProviderName = (s: string): string =>
  s.toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

const SEED_IDS = new Set(PROVIDER_REGISTRY_SEED.map((p) => p.id));
const SEED_NAMES = new Set(
  PROVIDER_REGISTRY_SEED.map((p) => normProviderName(p.name)));

/** True when the name already exists in the audited 760 seed. */
export function alreadyInSeed760(name: string): boolean {
  const n = normProviderName(name);
  return n.length > 0 && (SEED_IDS.has(n) || SEED_NAMES.has(n));
}

export function seed760Count(): number {
  return PROVIDER_REGISTRY_SEED.length;
}

export type TriageFreeStatus =
  | 'VERIFIED_FREE' | 'UNKNOWN_TRIAGE' | 'NOT_FREE_OR_PAID'
  | 'NEEDS_KEY_OR_ACCOUNT' | 'REJECTED_EXCLUDED';

export interface EvidenceField {
  /** What was found, e.g. licence name or quota text. */
  value: string;
  /** Provider/catalog page the value was read from. */
  sourceUrl: string;
  /** ISO date the evidence was checked (YYYY-MM-DD). */
  checkedAt: string;
}

export interface ProviderEvidence {
  licence?: EvidenceField;
  quota?: EvidenceField;
  /** Must state the free tier / zero cost explicitly. */
  cost?: EvidenceField;
  /** Must state the auth requirement explicitly. */
  auth?: EvidenceField;
}

export interface TriageAssessment {
  freeStatus: TriageFreeStatus;
  /** Evidence fields still missing; empty only when complete. */
  missing: string[];
  /** True only with complete licence+quota+cost+auth evidence. */
  verifiedFree: boolean;
  note: string;
}

const EVIDENCE_KEYS = ['licence', 'quota', 'cost', 'auth'] as const;

function fieldOk(f: EvidenceField | undefined): boolean {
  return !!f && f.value.trim().length > 0
    && /^https:\/\//.test(f.sourceUrl)
    && /^\d{4}-\d{2}-\d{2}$/.test(f.checkedAt);
}

/**
 * Assess per-provider evidence. No evidence, partial evidence,
 * or evidence without source/date can never yield VERIFIED_FREE.
 * A cost value that names a price, or an auth value that needs
 * a paid/approved account, is reported honestly, not as free.
 */
export function assessEvidence(
  ev: ProviderEvidence | undefined,
): TriageAssessment {
  const missing = EVIDENCE_KEYS.filter((k) => !fieldOk(ev?.[k]));
  if (!ev || missing.length > 0) {
    return {
      freeStatus: 'UNKNOWN_TRIAGE', missing: [...missing],
      verifiedFree: false,
      note: 'Free status not verified per provider; catalog '
        + 'listing alone is not evidence.',
    };
  }
  const cost = ev.cost!.value.toLowerCase();
  const auth = ev.auth!.value.toLowerCase();
  if (/\$\s*[1-9]|paid only|no free tier|commercial licence required/
    .test(cost)) {
    return {
      freeStatus: 'NOT_FREE_OR_PAID', missing: [],
      verifiedFree: false,
      note: 'Evidence shows paid/commercial terms; needs Daniel '
        + 'specific yes for named service + exact terms.',
    };
  }
  if (/approval|partner|enterprise agreement/.test(auth)) {
    return {
      freeStatus: 'NEEDS_KEY_OR_ACCOUNT', missing: [],
      verifiedFree: false,
      note: 'Evidence shows approval-gated access, not open free.',
    };
  }
  return {
    freeStatus: 'VERIFIED_FREE', missing: [], verifiedFree: true,
    note: 'Licence, quota, cost and auth each evidenced with '
      + 'source URL and check date.',
  };
}

export interface FetchPlan {
  lane: 13 | 14 | 15 | 16;
  purpose: string;
  method: 'GET';
  url: string;
  auth: 'KEYLESS' | 'FREE_KEY_ENV_NAME_ONLY' | 'FREE_ACCOUNT_LOGIN';
  /** Env var NAME only, never a value. Null when keyless. */
  envVarName: string | null;
  licence: string;
  quota: 'UNKNOWN';
  status: 'NOT_CONNECTED';
  executed: false;
  guard: string;
}

export const PLAN_GUARD =
  'Plan only, not executed by this module. One bounded request '
  + 'when a future authorized wave runs it; 429 = hard stop for '
  + 'that provider this run; no bulk scraping, no account, no '
  + 'key value in code/chat, no credit spend.';

export function lanes1316CanExecute(): false { return false; }

/** Sum helper so every reported breakdown can be checked. */
export const sumCounts = (r: Record<string, number>): number =>
  Object.values(r).reduce((a, b) => a + b, 0);
