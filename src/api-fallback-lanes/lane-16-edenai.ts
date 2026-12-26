/* API fallback lane 16/20 — Eden AI model catalog.
 *
 * Self-contained lane record: no imports, no shared registry, no
 * fetch, no key values, no inference, no credits, no STAR routing.
 * It only names the ordered legs a caller may try and the honest
 * state of each leg, so integration can wire it without this file
 * claiming anything live.
 *
 * Order: Eden AI catalog (edenai.models, KEY_STORED) -> Ollama
 * catalog (ollama.models, KEY_STORED) -> Groq catalog/record leg
 * (record only, no gateway catalog action exists and groq.chat
 * inference is never a catalog fallback) -> NO_DATA.
 *
 * Eden honesty rule: the Eden catalog may answer keyless, so an
 * edenai.models answer NEVER proves the stored key. keyProven is
 * false for that leg by construction, whatever a catalog returns;
 * only a dated measured authenticated call (not this lane) could
 * change the recorded state, and this file does not record one.
 * KEY_STORED is not connected for either catalog leg.
 *
 * Near-limit / 429 rule: at >=80% of a leg's known quota, move to
 * the next leg before the limit is hit. A 429 is a HARD_STOP for
 * that leg/provider: no retry, no backoff hammering, no same-leg
 * re-call in this lane; advance to the next leg or NO_DATA.
 * Unknown quota is UNKNOWN, never treated as 0% or as headroom.
 * DeepSeek models are excluded from every leg. Execution is
 * DISABLED and liveClaim is false throughout. */

export type ApiFallbackLegRole = 'PRIMARY' | 'FALLBACK' | 'TERMINAL';
export type ApiFallbackLegKind =
  | 'GATEWAY_CATALOG'
  | 'RECORD_ONLY'
  | 'NO_DATA';

export interface ApiFallbackLeg {
  order: number;
  id: string;
  provider: string;
  role: ApiFallbackLegRole;
  kind: ApiFallbackLegKind;
  /* Gateway action name only; null when no such action may be
   * called for this leg (record-only and terminal legs). */
  action: string | null;
  state: string;
  /* Env NAME only, never a value; null when no key is involved. */
  keyEnvName: string | null;
  /* Whether this leg's answer could prove a stored key. Eden is
   * false always (keyless catalog); Ollama is false until a dated
   * measured Bearer-required answer is recorded elsewhere. */
  keyProven: boolean;
  inference: false;
  credits: 'NONE';
  starRoutingAuthorized: false;
  liveClaim: false;
  execution: 'DISABLED';
  note: string;
}

const leg = (input: ApiFallbackLeg): ApiFallbackLeg => input;

export const API_FALLBACK_LANE_16_LEGS: ApiFallbackLeg[] = [
  leg({
    order: 1,
    id: 'edenai',
    provider: 'Eden AI',
    role: 'PRIMARY',
    kind: 'GATEWAY_CATALOG',
    action: 'edenai.models',
    state: 'KEY_STORED',
    keyEnvName: 'MTI6_EDENAI_API_KEY',
    keyProven: false,
    inference: false,
    credits: 'NONE',
    starRoutingAuthorized: false,
    liveClaim: false,
    execution: 'DISABLED',
    note: 'Model catalog observation only; no inference, no credits. '
      + 'Key stored 2026-12-24, KEY_STORED is not connected. The catalog '
      + 'may answer keyless, so edenai.models never proves the key and '
      + 'never promotes this leg. DeepSeek models excluded.',
  }),
  leg({
    order: 2,
    id: 'ollama',
    provider: 'Ollama Cloud',
    role: 'FALLBACK',
    kind: 'GATEWAY_CATALOG',
    action: 'ollama.models',
    state: 'KEY_STORED',
    keyEnvName: 'MTI6_OLLAMA_API_KEY',
    keyProven: false,
    inference: false,
    credits: 'NONE',
    starRoutingAuthorized: false,
    liveClaim: false,
    execution: 'DISABLED',
    note: 'Model-list observation only; no inference, no credits. '
      + 'Key stored 2026-12-24, KEY_STORED is not connected and not '
      + 'connection-tested in this record. The endpoint is '
      + 'Bearer-required, so a future dated measured answer with model '
      + 'rows would be connection evidence; none is claimed here. '
      + 'DeepSeek models excluded.',
  }),
  leg({
    order: 3,
    id: 'groq-record',
    provider: 'Groq',
    role: 'FALLBACK',
    kind: 'RECORD_ONLY',
    action: null,
    state: 'RECORD_ONLY',
    keyEnvName: 'MTI6_GROQ_API_KEY',
    keyProven: false,
    inference: false,
    credits: 'NONE',
    starRoutingAuthorized: false,
    liveClaim: false,
    execution: 'DISABLED',
    note: 'Catalog/record leg only: the recorded Groq allowlisted model '
      + 'names (openai/gpt-oss-20b, openai/gpt-oss-120b, '
      + 'llama-3.3-70b-versatile, llama-3.1-8b-instant) as a dated '
      + 'record, labelled record-only and never a live catalog answer. '
      + 'No groq.models gateway action exists in this build and '
      + 'groq.chat inference is never called as a catalog fallback, so '
      + 'no inference and no credits. STAR routing not authorized.',
  }),
  leg({
    order: 4,
    id: 'no-data',
    provider: 'NO_DATA',
    role: 'TERMINAL',
    kind: 'NO_DATA',
    action: null,
    state: 'NO_DATA',
    keyEnvName: null,
    keyProven: false,
    inference: false,
    credits: 'NONE',
    starRoutingAuthorized: false,
    liveClaim: false,
    execution: 'DISABLED',
    note: 'Terminal honest empty: no model rows are invented, NO_DATA '
      + 'is never shown as zero models measured live, and the lane '
      + 'never wraps back to the primary leg.',
  }),
];

export const API_FALLBACK_LANE = {
  lane: 16,
  id: 'edenai',
  provider: 'Eden AI',
  capability: 'AI model catalog observation (no inference)',
  primary: API_FALLBACK_LANE_16_LEGS[0],
  legs: API_FALLBACK_LANE_16_LEGS,
  nearLimit80: {
    thresholdPercent: 80,
    action: 'SWITCH_TO_NEXT_LEG_BEFORE_LIMIT',
    unknownQuota: 'UNKNOWN_NEVER_ZERO_OR_HEADROOM',
    note: 'At >=80% of a leg known quota, advance to the next leg '
      + 'instead of spending the last headroom; unmeasured quota '
      + 'stays UNKNOWN and never justifies extra calls.',
  },
  on429: {
    status: 429,
    action: 'HARD_STOP',
    scope: 'LEG_PROVIDER',
    retrySameLeg: false,
    advanceToNextLeg: true,
    note: '429 hard-stops that leg/provider in this lane: no retry, '
      + 'no backoff hammering, no same-leg re-call; advance to the '
      + 'next leg or NO_DATA and record the stop honestly.',
  },
  execution: 'DISABLED' as const,
  liveClaim: false as const,
};

export type ApiFallbackLane = typeof API_FALLBACK_LANE;

export interface PickNextLegContext {
  /* Leg ids already failed, hard-stopped, or exhausted; skipped. */
  unavailableLegIds?: readonly string[];
  /* Measured usage of the current leg, percent of known quota.
   * Omit when UNKNOWN; unknown is never read as 0. */
  usagePercent?: number | null;
  httpStatus?: number | null;
}

/* True only for a measured finite usage at/over the 80% line.
 * UNKNOWN (null/undefined/non-finite) is not near-limit and is
 * not headroom either; it simply does not trigger a switch. */
export function isNearLimit80(usagePercent?: number | null): boolean {
  return typeof usagePercent === 'number'
    && Number.isFinite(usagePercent)
    && usagePercent >= API_FALLBACK_LANE.nearLimit80.thresholdPercent;
}

/* Next leg to try. No current leg -> primary. Otherwise advance
 * strictly forward (failure, near-limit-80, and 429 hard-stop all
 * advance the same way), skipping unavailable legs, ending at the
 * terminal NO_DATA leg. Never wraps, never returns an inference
 * leg, and an unknown current id fails closed to NO_DATA rather
 * than restarting at the primary and re-spending quota. */
export function pickNextLeg(
  currentLegId?: string | null,
  context: PickNextLegContext = {},
): ApiFallbackLeg {
  const legs = API_FALLBACK_LANE.legs;
  const terminal = legs[legs.length - 1];
  if (currentLegId === undefined || currentLegId === null) {
    return API_FALLBACK_LANE.primary;
  }
  const currentIndex = legs.findIndex((l) => l.id === currentLegId);
  if (currentIndex < 0) return terminal;
  const unavailable = new Set(context.unavailableLegIds ?? []);
  for (let i = currentIndex + 1; i < legs.length; i += 1) {
    if (!unavailable.has(legs[i].id)) return legs[i];
  }
  return terminal;
}

/* Structural/honesty validator. Defaults to this lane; a caller may
 * pass a candidate copy to check it before integration. Returns
 * problem strings; empty means the lane record is sound. It makes
 * no live claim and checks no key value (names only). */
export function laneProblems(
  lane: ApiFallbackLane = API_FALLBACK_LANE,
): string[] {
  const problems: string[] = [];
  if (lane.lane !== 16) problems.push('lane must be 16');
  if (lane.id !== 'edenai') problems.push("id must be 'edenai'");
  if (lane.execution !== 'DISABLED') {
    problems.push('execution must be DISABLED');
  }
  if (lane.liveClaim !== false) problems.push('liveClaim must be false');
  if (lane.nearLimit80?.thresholdPercent !== 80) {
    problems.push('nearLimit80 thresholdPercent must be 80');
  }
  if (lane.on429?.action !== 'HARD_STOP'
    || lane.on429?.retrySameLeg !== false) {
    problems.push('on429 must HARD_STOP with no same-leg retry');
  }

  const legs = lane.legs ?? [];
  const expectedIds = ['edenai', 'ollama', 'groq-record', 'no-data'];
  if (legs.map((l) => l.id).join(',') !== expectedIds.join(',')) {
    problems.push(`legs must be ${expectedIds.join(' -> ')}`);
  }
  if (lane.primary !== legs[0] && lane.primary?.id !== legs[0]?.id) {
    problems.push('primary must be the first leg (edenai)');
  }
  const seen = new Set<string>();
  legs.forEach((l, i) => {
    if (seen.has(l.id)) problems.push(`duplicate leg id ${l.id}`);
    seen.add(l.id);
    if (l.order !== i + 1) problems.push(`${l.id} order must be ${i + 1}`);
    if (l.inference !== false) problems.push(`${l.id} inference must be false`);
    if (l.credits !== 'NONE') problems.push(`${l.id} credits must be NONE`);
    if (l.liveClaim !== false) problems.push(`${l.id} liveClaim must be false`);
    if (l.execution !== 'DISABLED') {
      problems.push(`${l.id} execution must be DISABLED`);
    }
    if (l.starRoutingAuthorized !== false) {
      problems.push(`${l.id} STAR routing must not be authorized`);
    }
    if (l.keyProven !== false) {
      problems.push(`${l.id} keyProven must be false in this record`);
    }
    if (/deepseek/i.test(`${l.provider} ${l.action ?? ''}`)
      && !/excluded/i.test(l.note)) {
      problems.push(`${l.id} must not offer DeepSeek models`);
    }
    if (l.keyEnvName !== null
      && !/^MTI6_[A-Z0-9_]+$/.test(l.keyEnvName)) {
      problems.push(`${l.id} keyEnvName must be an env NAME only`);
    }
  });

  const [eden, ollama, groq, terminal] = legs;
  if (eden && (eden.action !== 'edenai.models'
    || eden.state !== 'KEY_STORED'
    || eden.keyEnvName !== 'MTI6_EDENAI_API_KEY')) {
    problems.push('edenai leg must be edenai.models KEY_STORED');
  }
  if (eden && !/may answer keyless/i.test(eden.note)) {
    problems.push('edenai note must state the catalog may answer keyless');
  }
  if (ollama && (ollama.action !== 'ollama.models'
    || ollama.state !== 'KEY_STORED'
    || ollama.keyEnvName !== 'MTI6_OLLAMA_API_KEY')) {
    problems.push('ollama leg must be ollama.models KEY_STORED');
  }
  if (groq && (groq.kind !== 'RECORD_ONLY' || groq.action !== null)) {
    problems.push('groq leg must be RECORD_ONLY with no gateway action '
      + '(groq.chat inference is never a catalog fallback)');
  }
  if (terminal && (terminal.role !== 'TERMINAL'
    || terminal.kind !== 'NO_DATA'
    || terminal.state !== 'NO_DATA'
    || terminal.action !== null)) {
    problems.push('last leg must be terminal NO_DATA with no action');
  }
  return problems;
}
