/* Sovereign Data Federation — gateway cache, health, permission,
 * super fallback (Daniel 2026-12-13, on the Federated Data
 * Architecture catalog).
 *
 * Sovereign means MTI6 owns the routing decision: no provider can
 * hold the platform hostage, no key or account is a single point
 * of failure, and Daniel (owner) controls enable/disable and key
 * configuration. STAR supervises, the canonical Tribe owner runs
 * the category, workers probe/record, Angels support security.
 *
 * Four governed mechanisms, all pure and testable:
 *  1. PERMISSION — who may READ / PROBE / ROUTE / CONFIGURE /
 *     ENABLE_DISABLE. EXECUTE / SIGN / BROADCAST are forbidden for
 *     every role including STAR: bots prepare, Daniel signs in
 *     his own wallet. Deny by default.
 *  2. CACHE — per-category TTL + stale window. Fresh cache serves
 *     labelled FRESH; stale cache serves ONLY as emergency,
 *     labelled STALE with its age; expired/empty is NO_DATA.
 *     Cached is never presented as live, UNKNOWN never zero.
 *  3. HEALTH — measured dimensions only (latency, freshness,
 *     success, rate-limit, identity). No single score, ever.
 *     Unmeasured = UNMEASURED, failed = UNREACHABLE.
 *  4. SUPER FALLBACK — the route planner walks PRIMARY ->
 *     SECONDARY -> TERTIARY -> FALLBACK -> EMERGENCY, skipping
 *     disabled / unpermitted / NOT_CONNECTED / PLANNED legs with
 *     a stated reason, and always terminates at the honest
 *     emergency surface (recorded/cache/UNKNOWN/NO_DATA). */

import {
  FEDERATED_CATEGORIES, type FederatedCategory, type FederatedRoute,
} from './federated-data';

/* ---------------- permission ---------------- */

export type SovereignRole = 'OWNER' | 'STAR' | 'TRIBE_OWNER' | 'WORKER' | 'ANGEL';
export type SovereignAction =
  | 'READ' | 'PROBE' | 'ROUTE' | 'CONFIGURE_KEY' | 'ENABLE_DISABLE'
  | 'EXECUTE' | 'SIGN' | 'BROADCAST';

export const SOVEREIGN_ROLES: SovereignRole[] =
  ['OWNER', 'STAR', 'TRIBE_OWNER', 'WORKER', 'ANGEL'];
export const SOVEREIGN_ACTIONS: SovereignAction[] =
  ['READ', 'PROBE', 'ROUTE', 'CONFIGURE_KEY', 'ENABLE_DISABLE', 'EXECUTE', 'SIGN', 'BROADCAST'];

/** The permission matrix. EXECUTE/SIGN/BROADCAST: nobody, ever —
 *  financial execution stays disabled until Daniel separately
 *  designs, secures, and approves it. Key configuration and
 *  enable/disable are owner-only (Daniel), even though he trusts
 *  Muse to place keys he approves: the platform record stays
 *  owner-gated. */
export const SOVEREIGN_PERMISSIONS: Record<SovereignRole, Record<SovereignAction, boolean>> = {
  OWNER:       { READ: true,  PROBE: true,  ROUTE: true,  CONFIGURE_KEY: true,  ENABLE_DISABLE: true,  EXECUTE: false, SIGN: false, BROADCAST: false },
  STAR:        { READ: true,  PROBE: true,  ROUTE: true,  CONFIGURE_KEY: false, ENABLE_DISABLE: false, EXECUTE: false, SIGN: false, BROADCAST: false },
  TRIBE_OWNER: { READ: true,  PROBE: true,  ROUTE: true,  CONFIGURE_KEY: false, ENABLE_DISABLE: false, EXECUTE: false, SIGN: false, BROADCAST: false },
  WORKER:      { READ: true,  PROBE: true,  ROUTE: false, CONFIGURE_KEY: false, ENABLE_DISABLE: false, EXECUTE: false, SIGN: false, BROADCAST: false },
  ANGEL:       { READ: true,  PROBE: false, ROUTE: false, CONFIGURE_KEY: false, ENABLE_DISABLE: false, EXECUTE: false, SIGN: false, BROADCAST: false },
};

export interface PermissionDecision {
  allowed: boolean;
  role: SovereignRole;
  action: SovereignAction;
  reason: string;
}

export function sovereignPermission(role: SovereignRole, action: SovereignAction): PermissionDecision {
  const allowed = SOVEREIGN_PERMISSIONS[role]?.[action] === true;
  const reason = allowed
    ? `${role} may ${action} under the sovereign permission matrix.`
    : action === 'EXECUTE' || action === 'SIGN' || action === 'BROADCAST'
      ? `${action} is forbidden for every role — bots prepare, Daniel signs in his own wallet; execution stays disabled.`
      : `${role} may not ${action} — owner-gated (Daniel) under the sovereign permission matrix.`;
  return { allowed, role, action, reason };
}

/* ---------------- cache ---------------- */

export interface CachePolicy {
  categoryId: string;
  /** Serve as FRESH within this age. */
  ttlMs: number;
  /** Serve as labelled STALE emergency up to this age. */
  staleMs: number;
  note: string;
}

const CACHE_DEFAULTS: Record<string, { ttlMs: number; staleMs: number; note: string }> = {
  'crypto-prices': { ttlMs: 60_000, staleMs: 900_000, note: 'Prices: 60s fresh, 15m labelled-stale emergency.' },
  'swap-quotes': { ttlMs: 15_000, staleMs: 120_000, note: 'Quotes expire fast; stale quote is never presented as executable.' },
  'bridge-quotes': { ttlMs: 30_000, staleMs: 300_000, note: 'Bridge availability only.' },
  'rpc-federation': { ttlMs: 60_000, staleMs: 600_000, note: 'Health probes cached 60s at the gateway.' },
  'weather': { ttlMs: 600_000, staleMs: 3_600_000, note: 'Weather tolerates a longer stale window, labelled.' },
  'cameras': { ttlMs: 30_000, staleMs: 300_000, note: 'Camera lists; snapshot URLs expire on their own clock.' },
  'star-brain': { ttlMs: 0, staleMs: 0, note: 'Chat answers are never cached as live.' },
};

export function cachePolicyFor(categoryId: string): CachePolicy {
  const d = CACHE_DEFAULTS[categoryId] ?? { ttlMs: 120_000, staleMs: 1_800_000, note: 'Default: 2m fresh, 30m labelled-stale emergency.' };
  return { categoryId, ...d };
}

export type CacheDecisionState = 'FRESH' | 'STALE_EMERGENCY' | 'EXPIRED' | 'EMPTY';
export interface CacheDecision {
  state: CacheDecisionState;
  ageMs: number | null;
  serve: boolean;
  label: string;
}

/** Pure cache decision. Age is measured, never assumed; a null
 *  age (no entry) is EMPTY/NO_DATA, never a zero-age fresh hit. */
export function cacheDecision(categoryId: string, ageMs: number | null): CacheDecision {
  const policy = cachePolicyFor(categoryId);
  if (ageMs === null || !Number.isFinite(ageMs) || ageMs < 0) {
    return { state: 'EMPTY', ageMs: null, serve: false, label: 'NO_DATA — no cache entry; nothing invented.' };
  }
  if (policy.ttlMs > 0 && ageMs <= policy.ttlMs) {
    return { state: 'FRESH', ageMs, serve: true, label: `FRESH cache, age ${Math.round(ageMs / 1000)}s (TTL ${Math.round(policy.ttlMs / 1000)}s).` };
  }
  if (policy.staleMs > 0 && ageMs <= policy.staleMs) {
    return { state: 'STALE_EMERGENCY', ageMs, serve: true, label: `STALE emergency cache, age ${Math.round(ageMs / 1000)}s — labelled stale, never presented as live.` };
  }
  return { state: 'EXPIRED', ageMs, serve: false, label: 'EXPIRED — beyond stale window; NO_DATA rather than an old value dressed as current.' };
}

/* ---------------- health ---------------- */

export type HealthState =
  | 'LIVE' | 'DEGRADED' | 'RATE_LIMITED' | 'UNREACHABLE'
  | 'UNMEASURED' | 'NOT_CONNECTED';

export interface HealthProbe {
  ok: boolean;
  latencyMs?: number | null;
  /** Age of the data the provider returned, when it reports one. */
  freshnessMs?: number | null;
  rateLimited?: boolean;
  identityMatch?: boolean | null;
  error?: string;
}

export interface HealthRow {
  provider: string;
  state: HealthState;
  latencyMs: number | null;
  freshnessMs: number | null;
  detail: string;
}

/** Derive health from ONE measured probe. Dimensions stay
 *  separate; there is deliberately no score field. */
export function deriveHealth(provider: string, probe: HealthProbe | null): HealthRow {
  if (!probe) {
    return { provider, state: 'UNMEASURED', latencyMs: null, freshnessMs: null,
      detail: 'Not probed in this read — UNKNOWN, never zero.' };
  }
  const latencyMs = typeof probe.latencyMs === 'number' && Number.isFinite(probe.latencyMs) ? probe.latencyMs : null;
  const freshnessMs = typeof probe.freshnessMs === 'number' && Number.isFinite(probe.freshnessMs) ? probe.freshnessMs : null;
  if (probe.rateLimited) {
    return { provider, state: 'RATE_LIMITED', latencyMs, freshnessMs,
      detail: 'Provider rate/credit limit hit — super fallback serves the next lane.' };
  }
  if (!probe.ok) {
    return { provider, state: 'UNREACHABLE', latencyMs, freshnessMs,
      detail: `Probe failed (${probe.error ?? 'no answer'}) — UNKNOWN, never zero.` };
  }
  if (probe.identityMatch === false) {
    return { provider, state: 'DEGRADED', latencyMs, freshnessMs,
      detail: 'Answered but identity anchor mismatched — do not trust reads from this leg.' };
  }
  if (latencyMs !== null && latencyMs > 5000) {
    return { provider, state: 'DEGRADED', latencyMs, freshnessMs,
      detail: `Answered slowly (${latencyMs}ms) — dimension recorded, no score.` };
  }
  return { provider, state: 'LIVE', latencyMs, freshnessMs,
    detail: 'Measured this read: latency/freshness dimensions, no score.' };
}

/* ---------------- super fallback planner ---------------- */

export interface RouteAttempt {
  slot: FederatedRoute['slot'];
  provider: string;
  state: FederatedRoute['state'];
  decision: 'TRY' | 'SKIP' | 'EMERGENCY';
  reason: string;
}

export interface RoutePlan {
  categoryId: string;
  title: string;
  owner: string;
  attempts: RouteAttempt[];
  /** First TRY provider, or null when only emergency remains. */
  firstTry: string | null;
  emergency: string;
}

export interface RouteOptions {
  /** Providers Daniel has disabled (owner enable/disable). */
  disabled?: string[];
  /** Measured health by provider name, when a probe read exists. */
  health?: Record<string, HealthState>;
  /** Role asking to route; ROUTE permission is checked. */
  role?: SovereignRole;
}

/** The super-fallback planner. Pure: same catalog + health +
 *  permissions in, same plan out. Skips are always explained;
 *  the plan always terminates at the emergency surface. */
export function planSuperFallback(category: FederatedCategory, opts: RouteOptions = {}): RoutePlan {
  const disabled = new Set(opts.disabled ?? []);
  const role = opts.role ?? 'STAR';
  const routePermitted = sovereignPermission(role, 'ROUTE').allowed;
  const attempts: RouteAttempt[] = category.routes.map((r) => {
    if (r.slot === 'EMERGENCY') {
      return { slot: r.slot, provider: r.provider, state: r.state, decision: 'EMERGENCY' as const,
        reason: 'Last honest surface: recorded/cache labelled, or UNKNOWN/NO_DATA — never invented.' };
    }
    if (!routePermitted) {
      return { slot: r.slot, provider: r.provider, state: r.state, decision: 'SKIP' as const,
        reason: `${role} has no ROUTE permission — STAR/Tribe owner routes, workers probe.` };
    }
    if (disabled.has(r.provider)) {
      return { slot: r.slot, provider: r.provider, state: r.state, decision: 'SKIP' as const,
        reason: 'Disabled by owner (Daniel enable/disable control).' };
    }
    if (r.state === 'NOT_CONNECTED') {
      return { slot: r.slot, provider: r.provider, state: r.state, decision: 'SKIP' as const,
        reason: 'NOT_CONNECTED — honest absence, never a fake leg.' };
    }
    if (r.state === 'PLANNED') {
      return { slot: r.slot, provider: r.provider, state: r.state, decision: 'SKIP' as const,
        reason: 'PLANNED — free-key signup in flight; not a call path yet.' };
    }
    if (r.state === 'DOCUMENTED') {
      return { slot: r.slot, provider: r.provider, state: r.state, decision: 'SKIP' as const,
        reason: 'DOCUMENTED route — recorded, no wired call path yet.' };
    }
    const health = opts.health?.[r.provider];
    if (health === 'UNREACHABLE' || health === 'RATE_LIMITED' || health === 'NOT_CONNECTED') {
      return { slot: r.slot, provider: r.provider, state: r.state, decision: 'SKIP' as const,
        reason: `Measured health ${health} — super fallback moves to the next lane.` };
    }
    return { slot: r.slot, provider: r.provider, state: r.state, decision: 'TRY' as const,
      reason: health ? `WIRED, measured ${health}.` : 'WIRED; health UNMEASURED until probed.' };
  });
  const firstTry = attempts.find((a) => a.decision === 'TRY')?.provider ?? null;
  return {
    categoryId: category.id, title: category.title, owner: category.owner,
    attempts, firstTry,
    emergency: category.routes[4].provider,
  };
}

export function planForCategory(categoryId: string, opts: RouteOptions = {}): RoutePlan | null {
  const category = FEDERATED_CATEGORIES.find((c) => c.id === categoryId);
  return category ? planSuperFallback(category, opts) : null;
}

export function sovereignSummary() {
  const plans = FEDERATED_CATEGORIES.map((c) => planSuperFallback(c));
  return {
    categories: FEDERATED_CATEGORIES.length,
    withWiredTry: plans.filter((p) => p.firstTry !== null).length,
    emergencyOnly: plans.filter((p) => p.firstTry === null).map((p) => p.categoryId),
    forbiddenActions: SOVEREIGN_ACTIONS.filter(
      (a) => SOVEREIGN_ROLES.every((r) => !SOVEREIGN_PERMISSIONS[r][a])),
  };
}

export function sovereignStarLine(): string {
  const s = sovereignSummary();
  return `Sovereign Data Federation: MTI6 owns the routing decision across ${s.categories} categories — ${s.withWiredTry} have a WIRED first-try lane today, the rest terminate honestly at recorded/UNKNOWN emergency. Permissions: Daniel owns CONFIGURE_KEY and ENABLE_DISABLE; STAR/Tribe route; workers probe; ${s.forbiddenActions.join('/')} forbidden for every role. Cache serves FRESH inside TTL, labelled STALE only as emergency, then NO_DATA. Health is measured dimensions, no score. Super fallback skips disabled/planned/unreachable legs with a stated reason.`;
}

export function sovereignViolations(): string[] {
  const bad: string[] = [];
  for (const role of SOVEREIGN_ROLES) {
    for (const action of ['EXECUTE', 'SIGN', 'BROADCAST'] as SovereignAction[]) {
      if (SOVEREIGN_PERMISSIONS[role][action]) bad.push(`forbidden-allowed-${role}-${action}`);
    }
    if (role !== 'OWNER' && SOVEREIGN_PERMISSIONS[role].CONFIGURE_KEY) bad.push(`configure-not-owner-${role}`);
    if (role !== 'OWNER' && SOVEREIGN_PERMISSIONS[role].ENABLE_DISABLE) bad.push(`enable-not-owner-${role}`);
  }
  for (const c of FEDERATED_CATEGORIES) {
    const plan = planSuperFallback(c);
    if (plan.attempts.length !== 5) bad.push(`plan-slots-${c.id}`);
    if (plan.attempts[4].decision !== 'EMERGENCY') bad.push(`plan-emergency-${c.id}`);
    const policy = cachePolicyFor(c.id);
    if (policy.staleMs < policy.ttlMs) bad.push(`cache-window-${c.id}`);
  }
  if (cacheDecision('crypto-prices', null).serve) bad.push('cache-empty-serves');
  if (cacheDecision('crypto-prices', 10_000_000).serve) bad.push('cache-expired-serves');
  if (deriveHealth('x', null).state !== 'UNMEASURED') bad.push('health-unmeasured');
  return bad;
}
