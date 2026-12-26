/* MTI6 API fallback lane 15/20 — Groq inference.
 *
 * Self-contained descriptor + chooser. Nothing here fetches,
 * probes, signs up, reads a key, consumes credits, or executes.
 *
 * Truth states (dated records, not remeasured here):
 *  - Primary: Groq inference via gateway action `groq.chat`,
 *    RECORDED_LIVE on a dated gateway measurement (measured
 *    2026-12-18, re-verified 2026-12-26 per repo records).
 *    RECORDED_LIVE is not a current live claim: liveClaim false.
 *  - Fallback: local STAR deterministic fallback, which answers
 *    NO_DATA. It never invents a model reply, and a NO_DATA
 *    answer is never dressed up as provider output.
 *  - Ollama (`ollama.models`) and Eden AI (`edenai.models`) are
 *    catalog-only legs (KEY_STORED, model-list reads). They are
 *    NOT inference fallbacks: STAR routing is NOT authorized for
 *    them, and this lane makes no inference or credits claim
 *    for them. They are listed so the exclusion is explicit and
 *    validator-enforced, and the chooser never selects them.
 *  - DeepSeek is excluded absolutely — no leg, no fallback, no
 *    catalog entry; laneProblems() rejects it anywhere.
 * Execution DISABLED. Money OWNER_ONLY. Main FROZEN. */

export type FallbackLegKind =
  | 'INFERENCE'
  | 'CATALOG'
  | 'LOCAL_DETERMINISTIC';

export type FallbackLegRole =
  | 'PRIMARY'
  | 'CATALOG_ONLY_NOT_A_FALLBACK'
  | 'LOCAL_FALLBACK';

export interface ApiFallbackLeg {
  id: string;
  provider: string;
  role: FallbackLegRole;
  kind: FallbackLegKind;
  /** Gateway action, or null for the local leg (no gateway). */
  gatewayAction: string | null;
  /** Honest dated status; never plain "live"/"connected". */
  status: 'RECORDED_LIVE' | 'KEY_STORED' | 'LOCAL_ONLY';
  statusBasis: string;
  /** May the chooser ever select this leg as an answer path? */
  selectable: boolean;
  /** Does this leg claim to produce inference output? */
  inferenceClaim: boolean;
  /** Does this leg claim a credits-backed inference path? */
  creditsClaim: boolean;
  /** STAR routing authorization. False for every leg here:
   *  a recorded-live primary is not STAR routing authorized,
   *  and catalog legs are explicitly not authorized. */
  starRoutingAuthorized: boolean;
  /** Answer state when this leg is the one answering. */
  answerState: 'PROVIDER_OUTPUT' | 'CATALOG_ONLY' | 'NO_DATA';
  liveClaim: false;
}

export interface ApiFallbackLane {
  lane: 15;
  id: 'groq';
  capability: 'ai-inference';
  primary: ApiFallbackLeg;
  /** Ordered legs. Catalog-only legs sit between primary and
   *  local fallback in the listing only to make their exclusion
   *  explicit; selectable order is groq -> local-star. */
  legs: ApiFallbackLeg[];
  nearLimit80: {
    thresholdRatio: 0.8;
    action: 'SWITCH_TO_LOCAL_FALLBACK';
    fallbackLegId: 'local-star-deterministic';
    answerState: 'NO_DATA';
    note: string;
  };
  on429: {
    action: 'HARD_STOP';
    retrySameLeg: false;
    hammer: false;
    fallbackLegId: 'local-star-deterministic';
    answerState: 'NO_DATA';
    note: string;
  };
  excludedProviders: readonly ['deepseek'];
  execution: 'DISABLED';
  liveClaim: false;
}

const GROQ_LEG: ApiFallbackLeg = {
  id: 'groq',
  provider: 'Groq',
  role: 'PRIMARY',
  kind: 'INFERENCE',
  gatewayAction: 'groq.chat',
  status: 'RECORDED_LIVE',
  statusBasis:
    'groq.chat measured LIVE via gateway 2026-12-18 and re-verified 2026-12-26 per repo records; dated measurement, not remeasured here, no current live claim. STAR routing still needs its own owner authorization.',
  selectable: true,
  inferenceClaim: true,
  creditsClaim: false,
  starRoutingAuthorized: false,
  answerState: 'PROVIDER_OUTPUT',
  liveClaim: false,
};

const OLLAMA_CATALOG_LEG: ApiFallbackLeg = {
  id: 'ollama',
  provider: 'Ollama',
  role: 'CATALOG_ONLY_NOT_A_FALLBACK',
  kind: 'CATALOG',
  gatewayAction: 'ollama.models',
  status: 'KEY_STORED',
  statusBasis:
    'Catalog-only model-list leg (ollama.models, no inference). KEY_STORED is not connected; STAR routing NOT authorized; no inference or credits fallback claim.',
  selectable: false,
  inferenceClaim: false,
  creditsClaim: false,
  starRoutingAuthorized: false,
  answerState: 'CATALOG_ONLY',
  liveClaim: false,
};

const EDEN_CATALOG_LEG: ApiFallbackLeg = {
  id: 'edenai',
  provider: 'Eden AI',
  role: 'CATALOG_ONLY_NOT_A_FALLBACK',
  kind: 'CATALOG',
  gatewayAction: 'edenai.models',
  status: 'KEY_STORED',
  statusBasis:
    'Catalog-only model-catalog leg (edenai.models, no inference). KEY_STORED is not connected; STAR routing NOT authorized; no inference or credits fallback claim.',
  selectable: false,
  inferenceClaim: false,
  creditsClaim: false,
  starRoutingAuthorized: false,
  answerState: 'CATALOG_ONLY',
  liveClaim: false,
};

const LOCAL_STAR_LEG: ApiFallbackLeg = {
  id: 'local-star-deterministic',
  provider: 'Local STAR',
  role: 'LOCAL_FALLBACK',
  kind: 'LOCAL_DETERMINISTIC',
  gatewayAction: null,
  status: 'LOCAL_ONLY',
  statusBasis:
    'Local STAR deterministic fallback. Answers NO_DATA honestly; never invents a model reply and never labels NO_DATA as provider output.',
  selectable: true,
  inferenceClaim: false,
  creditsClaim: false,
  starRoutingAuthorized: false,
  answerState: 'NO_DATA',
  liveClaim: false,
};

export const API_FALLBACK_LANE: ApiFallbackLane = {
  lane: 15,
  id: 'groq',
  capability: 'ai-inference',
  primary: GROQ_LEG,
  legs: [GROQ_LEG, OLLAMA_CATALOG_LEG, EDEN_CATALOG_LEG, LOCAL_STAR_LEG],
  nearLimit80: {
    thresholdRatio: 0.8,
    action: 'SWITCH_TO_LOCAL_FALLBACK',
    fallbackLegId: 'local-star-deterministic',
    answerState: 'NO_DATA',
    note: 'At >=80% of the known Groq budget, preserve the primary and answer from the local deterministic fallback (NO_DATA) instead of spending the last headroom. Unknown budget stays UNKNOWN — never invent a ratio.',
  },
  on429: {
    action: 'HARD_STOP',
    retrySameLeg: false,
    hammer: false,
    fallbackLegId: 'local-star-deterministic',
    answerState: 'NO_DATA',
    note: 'HTTP 429 from Groq is a hard stop for that leg: no retry, no hammering, no reroute to Ollama/Eden inference (catalog-only, not authorized). Answer NO_DATA from the local fallback.',
  },
  excludedProviders: ['deepseek'],
  execution: 'DISABLED',
  liveClaim: false,
};

export interface PickNextLegState {
  /** Leg ids that already failed in this attempt chain. */
  failedLegIds?: readonly string[];
  /** Leg ids known exhausted (budget/quota spent). */
  exhaustedLegIds?: readonly string[];
  /** Known usage ratio 0..1, or null/undefined when UNKNOWN.
   *  UNKNOWN is never treated as 0 or as near-limit. */
  usageRatio?: number | null;
  /** True when the primary just answered HTTP 429. */
  rateLimited429?: boolean;
}

export interface PickNextLegDecision {
  leg: ApiFallbackLeg | null;
  reason:
    | 'PRIMARY_AVAILABLE'
    | 'NEAR_LIMIT_80'
    | 'HARD_STOP_429'
    | 'PRIMARY_UNAVAILABLE'
    | 'NO_LEG_AVAILABLE';
  /** NO_DATA whenever the local fallback answers or no leg can. */
  answerState: 'PROVIDER_OUTPUT' | 'NO_DATA';
}

/** Choose the next answer leg. Catalog-only legs (Ollama, Eden)
 *  are never selected, in any state. */
export function pickNextLegDecision(
  state: PickNextLegState = {},
  lane: ApiFallbackLane = API_FALLBACK_LANE,
): PickNextLegDecision {
  const blocked = new Set<string>([
    ...(state.failedLegIds ?? []),
    ...(state.exhaustedLegIds ?? []),
  ]);
  const selectable = lane.legs.filter(
    (leg) => leg.selectable && leg.kind !== 'CATALOG',
  );
  const primary = selectable.find((leg) => leg.role === 'PRIMARY') ?? null;
  const local =
    selectable.find((leg) => leg.role === 'LOCAL_FALLBACK') ?? null;
  const localOrNone = (
    reason: PickNextLegDecision['reason'],
  ): PickNextLegDecision =>
    local && !blocked.has(local.id)
      ? { leg: local, reason, answerState: 'NO_DATA' }
      : { leg: null, reason: 'NO_LEG_AVAILABLE', answerState: 'NO_DATA' };

  if (state.rateLimited429) return localOrNone('HARD_STOP_429');
  if (
    typeof state.usageRatio === 'number' &&
    Number.isFinite(state.usageRatio) &&
    state.usageRatio >= lane.nearLimit80.thresholdRatio
  ) {
    return localOrNone('NEAR_LIMIT_80');
  }
  if (primary && !blocked.has(primary.id)) {
    return { leg: primary, reason: 'PRIMARY_AVAILABLE', answerState: 'PROVIDER_OUTPUT' };
  }
  return localOrNone('PRIMARY_UNAVAILABLE');
}

export function pickNextLeg(
  state: PickNextLegState = {},
  lane: ApiFallbackLane = API_FALLBACK_LANE,
): ApiFallbackLeg | null {
  return pickNextLegDecision(state, lane).leg;
}

/** Validate a lane descriptor. Returns problem strings; [] = ok.
 *  Rejects DeepSeek anywhere and any unauthorized inference leg:
 *  the only inference leg allowed is the Groq primary, and a
 *  catalog-only leg may never claim inference, credits,
 *  selectability, or STAR routing. */
export function laneProblems(
  lane: ApiFallbackLane = API_FALLBACK_LANE,
): string[] {
  const problems: string[] = [];
  const legs = Array.isArray(lane?.legs) ? lane.legs : [];

  if (lane?.lane !== 15) problems.push('lane must be 15');
  if (lane?.id !== 'groq') problems.push("id must be 'groq'");
  if (lane?.execution !== 'DISABLED') problems.push('execution must be DISABLED');
  if (lane?.liveClaim !== false) problems.push('liveClaim must be false');
  if (!lane?.excludedProviders?.includes('deepseek')) {
    problems.push('deepseek must be in excludedProviders');
  }
  if (lane?.nearLimit80?.thresholdRatio !== 0.8) {
    problems.push('nearLimit80.thresholdRatio must be 0.8');
  }
  if (lane?.on429?.action !== 'HARD_STOP' || lane?.on429?.retrySameLeg !== false || lane?.on429?.hammer !== false) {
    problems.push('on429 must be HARD_STOP with no retry and no hammering');
  }

  const mentionsDeepSeek = (leg: ApiFallbackLeg): boolean =>
    [leg?.id, leg?.provider, leg?.gatewayAction]
      .filter((v): v is string => typeof v === 'string')
      .some((v) => v.toLowerCase().includes('deepseek'));

  const seen = new Set<string>();
  for (const leg of legs) {
    if (!leg?.id) { problems.push('every leg needs an id'); continue; }
    if (seen.has(leg.id)) problems.push(`duplicate leg id: ${leg.id}`);
    seen.add(leg.id);
    if (mentionsDeepSeek(leg)) {
      problems.push(`DeepSeek is excluded absolutely, found leg: ${leg.id}`);
    }
    if (leg.liveClaim !== false) problems.push(`leg ${leg.id}: liveClaim must be false`);

    const isGroqPrimary = leg.id === 'groq' && leg.role === 'PRIMARY';
    if (leg.kind === 'INFERENCE' && !isGroqPrimary) {
      problems.push(
        `unauthorized inference leg: ${leg.id} (only the Groq primary may be an inference leg; STAR routing is not authorized for any other leg)`,
      );
    }
    if (leg.inferenceClaim && !isGroqPrimary) {
      problems.push(`unauthorized inference claim on leg: ${leg.id}`);
    }
    if (leg.kind === 'CATALOG' || leg.role === 'CATALOG_ONLY_NOT_A_FALLBACK') {
      if (leg.selectable) problems.push(`catalog-only leg must not be selectable: ${leg.id}`);
      if (leg.inferenceClaim) problems.push(`catalog-only leg must not claim inference: ${leg.id}`);
      if (leg.creditsClaim) problems.push(`catalog-only leg must not claim credits: ${leg.id}`);
      if (leg.starRoutingAuthorized) {
        problems.push(`catalog-only leg must not claim STAR routing authorization: ${leg.id}`);
      }
      if (leg.answerState !== 'CATALOG_ONLY') {
        problems.push(`catalog-only leg answerState must be CATALOG_ONLY: ${leg.id}`);
      }
    }
    if ((leg.id === 'ollama' || leg.id === 'edenai') && leg.kind !== 'CATALOG') {
      problems.push(`${leg.id} is catalog-only and must stay kind CATALOG`);
    }
  }
  if (lane?.primary && mentionsDeepSeek(lane.primary)) {
    problems.push('DeepSeek is excluded absolutely, found as primary');
  }

  const primary = lane?.primary;
  if (!primary || primary.id !== 'groq' || primary.gatewayAction !== 'groq.chat') {
    problems.push("primary must be Groq via gateway action 'groq.chat'");
  } else {
    if (primary.kind !== 'INFERENCE' || !primary.selectable) {
      problems.push('primary must be a selectable INFERENCE leg');
    }
    if (primary.status !== 'RECORDED_LIVE') {
      problems.push('primary status must be RECORDED_LIVE (dated, not a live claim)');
    }
    if (!legs.some((leg) => leg.id === primary.id)) {
      problems.push('primary must appear in legs');
    }
  }

  const selectable = legs.filter((leg) => leg.selectable);
  const local = legs.find((leg) => leg.id === 'local-star-deterministic');
  if (!local) {
    problems.push('local STAR deterministic fallback leg is missing');
  } else {
    if (local.kind !== 'LOCAL_DETERMINISTIC' || local.role !== 'LOCAL_FALLBACK') {
      problems.push('local fallback must be LOCAL_DETERMINISTIC / LOCAL_FALLBACK');
    }
    if (local.answerState !== 'NO_DATA') {
      problems.push('local fallback must answer NO_DATA');
    }
    if (local.inferenceClaim || local.creditsClaim) {
      problems.push('local fallback must not claim inference or credits');
    }
    if (selectable[selectable.length - 1]?.id !== local.id) {
      problems.push('local fallback must be the last selectable leg');
    }
  }
  if (selectable[0]?.id !== 'groq') {
    problems.push('Groq primary must be the first selectable leg');
  }
  for (const leg of selectable) {
    if (leg.id !== 'groq' && leg.id !== 'local-star-deterministic') {
      problems.push(`unauthorized selectable fallback leg: ${leg.id}`);
    }
  }
  return problems;
}
