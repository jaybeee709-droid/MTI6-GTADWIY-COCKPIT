/**
 * Mobile/tablet federation facade (read-only, 2026-12-13).
 *
 * Consumes the latest shared contracts single-homed in
 * packages/knowledge-data — federated-data, sovereign-federation,
 * data-acquisition and rpc-federation — the same records the web
 * cockpit reads through its src/ shims. Nothing is copied here:
 * summaries, route plans, priorities and RPC tiers are computed
 * by the shared modules, so phone, tablet and web cannot drift.
 *
 * Truth law: this is the RECORDED catalog. Mobile runs no provider
 * probe and no gateway call from this facade, so live provider
 * health is UNKNOWN (never zero, never "0 live"), cache state is
 * NO_DATA (no mobile cache entry is claimed), and vault entries
 * are key NAMES + recorded status only — values never leave
 * Netlify env / Secure Vault and never reach this device.
 * EXECUTE / SIGN / BROADCAST stay forbidden for every role.
 *
 * Reads pass the shared Knowledge Layer gate first, exactly like
 * mobile/src/data/registry.ts; a refusal withholds the data.
 */
import {
  FEDERATED_CATEGORIES,
  federatedSummary,
  federatedViolations,
  privacyFor,
  type FederatedCategory,
  type FederatedWorld,
  type PrivacyClass,
} from '../../../packages/knowledge-data/src/federated-data';
import {
  cacheDecision,
  planForCategory,
  sovereignSummary,
  sovereignViolations,
  type CacheDecision,
  type RoutePlan,
} from '../../../packages/knowledge-data/src/sovereign-federation';
import {
  acquisitionSummary,
  acquisitionViolations,
  priorityFor,
  type PriorityRow,
} from '../../../packages/knowledge-data/src/data-acquisition';
import {
  rpcFederationSummary,
  rpcFederationViolations,
} from '../../../packages/knowledge-data/src/rpc-federation';
import {
  STAR_ACTOR,
  checkAccess,
  denialNote,
} from '../../../packages/knowledge-data/src/knowledge-gate';

export interface FederationRead<T> {
  ok: boolean;
  /** Null when the gate refused — refusal is shown, data withheld. */
  data: T | null;
  refusal: string | null;
  provenance: string;
  freshness: 'FROZEN';
  truth: 'UNVERIFIED';
  /** Live health is not probed on mobile: UNKNOWN, never zero. */
  liveHealth: 'UNKNOWN';
}

function gated<T>(provenance: string, read: () => T): FederationRead<T> {
  const verdict = checkAccess(
    { actor: STAR_ACTOR, domain: 'encyclopedia', query: { kind: 'counts' }, by: 'owner' },
    {},
  );
  if (verdict.verdict !== 'ALLOWED') {
    return {
      ok: false,
      data: null,
      refusal:
        verdict.verdict === 'DENIED'
          ? denialNote(verdict.deniedFor, verdict.axis, 'encyclopedia')
          : verdict.reason,
      provenance,
      freshness: 'FROZEN',
      truth: 'UNVERIFIED',
      liveHealth: 'UNKNOWN',
    };
  }
  return {
    ok: true,
    data: read(),
    refusal: null,
    provenance,
    freshness: 'FROZEN',
    truth: 'UNVERIFIED',
    liveHealth: 'UNKNOWN',
  };
}

export interface FederationOverview {
  federated: ReturnType<typeof federatedSummary>;
  sovereign: ReturnType<typeof sovereignSummary>;
  acquisition: ReturnType<typeof acquisitionSummary>;
  rpc: ReturnType<typeof rpcFederationSummary>;
  /** Contract self-checks; empty is the only healthy reading. */
  violations: string[];
  worlds: FederatedWorld[];
  categories: { id: string; title: string; world: FederatedWorld; owner: string }[];
}

/** Recorded-catalog overview for phone + tablet Operations. */
export function readFederationOverview(): FederationRead<FederationOverview> {
  return gated(
    'packages/knowledge-data federated-data + sovereign-federation + data-acquisition + rpc-federation (shared single home, web shims re-export)',
    () => ({
      federated: federatedSummary(),
      sovereign: sovereignSummary(),
      acquisition: acquisitionSummary(),
      // No probe rows handed in: liveNow/measuredNow stay null in
      // the shared summary, rendered UNKNOWN — never zero.
      rpc: rpcFederationSummary(),
      violations: [
        ...federatedViolations(),
        ...sovereignViolations(),
        ...acquisitionViolations(),
        ...rpcFederationViolations(),
      ],
      worlds: [...new Set(FEDERATED_CATEGORIES.map((c) => c.world))],
      categories: FEDERATED_CATEGORIES.map((c) => ({
        id: c.id,
        title: c.title,
        world: c.world,
        owner: c.owner,
      })),
    }),
  );
}

export interface FederationCategoryDetail {
  category: FederatedCategory;
  privacy: PrivacyClass;
  priority: PriorityRow;
  plan: RoutePlan;
  /** No mobile cache entry exists: EMPTY / NO_DATA, never fresh. */
  cache: CacheDecision;
}

/** One category's governed route plan, or null for an unknown id
 *  (unknown stays unknown — no nearest-match invention). */
export function readFederationCategory(
  categoryId: string,
): FederationRead<FederationCategoryDetail | null> {
  return gated(
    'packages/knowledge-data sovereign route plan + acquisition priority (recorded catalog)',
    () => {
      const category = FEDERATED_CATEGORIES.find((c) => c.id === categoryId);
      const plan = planForCategory(categoryId);
      if (!category || !plan) return null;
      return {
        category,
        privacy: privacyFor(category.id),
        priority: priorityFor(category),
        plan,
        cache: cacheDecision(category.id, null),
      };
    },
  );
}
