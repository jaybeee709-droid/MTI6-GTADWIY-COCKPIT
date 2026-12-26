/* API fallback lane 17/20 — Ollama model catalog (owner Dec 26, 2026).
 *
 * Self-contained registry + chooser only: no fetch, no shared imports,
 * no keys/values, no signup, no credits, no inference. KEY_STORED is
 * not connected and never a live claim; a dated measured probe is the
 * only connection evidence, and none is claimed here.
 *
 * Chain: Ollama catalog (ollama.models, Bearer-required, KEY_STORED)
 *   -> Eden AI catalog (edenai.models, KEY_STORED; its catalog may
 *      answer keyless, so it never proves the Eden key)
 *   -> NO_DATA (honest terminal, never invented model rows).
 * STAR routing is not authorized by a stored key. DeepSeek models are
 * excluded. Execution stays DISABLED. */

export type ApiFallbackLegRole = 'PRIMARY' | 'FALLBACK' | 'TERMINAL';
export type ApiFallbackLegStatus = 'KEY_STORED' | 'NO_DATA';

export interface ApiFallbackLeg {
  id: string;
  provider: string;
  /** Gateway action name, or null for the NO_DATA terminal. */
  action: string | null;
  role: ApiFallbackLegRole;
  status: ApiFallbackLegStatus;
  /** KEY_STORED_NOT_CONNECTED for catalog legs; NO_DATA terminal. */
  connectionState: 'KEY_STORED_NOT_CONNECTED' | 'NO_DATA';
  auth: 'BEARER_REQUIRED' | 'KEY_STORED' | 'NONE';
  /** Env-var NAME only, never a value; null on the terminal leg. */
  keyEnvName: string | null;
  readOnly: true;
  inference: false;
  execution: 'DISABLED';
  liveClaim: false;
  note: string;
}

const leg = (l: ApiFallbackLeg): ApiFallbackLeg => Object.freeze(l);

const LEGS: readonly ApiFallbackLeg[] = Object.freeze([
  leg({
    id: 'ollama',
    provider: 'Ollama Cloud',
    action: 'ollama.models',
    role: 'PRIMARY',
    status: 'KEY_STORED',
    connectionState: 'KEY_STORED_NOT_CONNECTED',
    auth: 'BEARER_REQUIRED',
    keyEnvName: 'MTI6_OLLAMA_API_KEY',
    readOnly: true,
    inference: false,
    execution: 'DISABLED',
    liveClaim: false,
    note: 'Model-list read only, no inference/credits. Bearer-required endpoint: dated measured model rows would be connection evidence; none claimed here.',
  }),
  leg({
    id: 'edenai',
    provider: 'Eden AI',
    action: 'edenai.models',
    role: 'FALLBACK',
    status: 'KEY_STORED',
    connectionState: 'KEY_STORED_NOT_CONNECTED',
    auth: 'KEY_STORED',
    keyEnvName: 'MTI6_EDENAI_API_KEY',
    readOnly: true,
    inference: false,
    execution: 'DISABLED',
    liveClaim: false,
    note: 'Model-catalog read only, no inference/credits. Catalog may answer keyless, so a measured catalog never proves the key or a connected claim.',
  }),
  leg({
    id: 'no-data',
    provider: 'NO_DATA',
    action: null,
    role: 'TERMINAL',
    status: 'NO_DATA',
    connectionState: 'NO_DATA',
    auth: 'NONE',
    keyEnvName: null,
    readOnly: true,
    inference: false,
    execution: 'DISABLED',
    liveClaim: false,
    note: 'Honest terminal: no catalog rows, never invented models, never $0-style filler.',
  }),
]);

export const API_FALLBACK_LANE = Object.freeze({
  lane: 17,
  id: 'ollama',
  label: 'Ollama model catalog',
  primary: LEGS[0],
  legs: LEGS,
  /** Rotate to the next leg at 80% of a known limit, before the cap. */
  nearLimit80: 0.8,
  nearLimitAction: 'ROTATE_TO_NEXT_LEG_BEFORE_LIMIT',
  /** 429: hard-stop that leg/provider — no retry, no hammering it
   *  through another endpoint in this run. A different provider leg
   *  may still serve; if none can, the lane ends at NO_DATA. */
  on429: 'HARD_STOP',
  on429Scope: 'LEG_ONLY_NO_RETRY_SAME_PROVIDER',
  execution: 'DISABLED',
  liveClaim: false,
  starRouting: 'NOT_AUTHORIZED',
  excludedModels: Object.freeze(['deepseek']) as readonly string[],
});

export interface PickNextLegState {
  /** Leg ids that cannot serve (failed, unavailable, already tried). */
  unavailable?: readonly string[];
  failed?: readonly string[];
  /** Leg ids hard-stopped by a 429 — never retried in this run. */
  hardStopped?: readonly string[];
  rateLimited429?: readonly string[];
  /** Known-limit usage ratio per leg id (0..1+); >=0.8 rotates away.
   *  Unknown/absent ratio is UNKNOWN, never treated as 0 or safe. */
  usageRatio?: Readonly<Record<string, number>>;
}

/** Next leg that may serve, in chain order. Accepts a state object,
 *  a bare list of unavailable leg ids, or one unavailable leg id.
 *  Always returns a leg: the NO_DATA terminal when no catalog leg
 *  can serve (all unavailable / hard-stopped / at-or-over 80%). */
export function pickNextLeg(
  state: PickNextLegState | readonly string[] | string = {},
): ApiFallbackLeg {
  const s: PickNextLegState =
    typeof state === 'string' ? { unavailable: [state] }
    : Array.isArray(state as unknown) ? { unavailable: state as readonly string[] }
    : (state as PickNextLegState) ?? {};
  const blocked = new Set([
    ...(s.unavailable ?? []),
    ...(s.failed ?? []),
    ...(s.hardStopped ?? []),
    ...(s.rateLimited429 ?? []),
  ]);
  for (const candidate of API_FALLBACK_LANE.legs) {
    if (candidate.role === 'TERMINAL') return candidate;
    if (blocked.has(candidate.id)) continue;
    const ratio = s.usageRatio?.[candidate.id];
    if (typeof ratio === 'number' && Number.isFinite(ratio)
      && ratio >= API_FALLBACK_LANE.nearLimit80) continue;
    return candidate;
  }
  return API_FALLBACK_LANE.legs[API_FALLBACK_LANE.legs.length - 1];
}

/** Structural/truth problems in a lane record (defaults to this
 *  lane). Empty array = the record is internally honest. */
export function laneProblems(lane: unknown = API_FALLBACK_LANE): string[] {
  const problems: string[] = [];
  const l = lane as Record<string, unknown> | null;
  if (!l || typeof l !== 'object') return ['lane-not-an-object'];
  if (l.lane !== 17) problems.push('lane-not-17');
  if (l.id !== 'ollama') problems.push('id-not-ollama');
  if (l.nearLimit80 !== 0.8) problems.push('nearLimit80-not-0.8');
  if (typeof l.on429 !== 'string' || !l.on429.startsWith('HARD_STOP'))
    problems.push('on429-not-hard-stop');
  if (l.execution !== 'DISABLED') problems.push('execution-not-disabled');
  if (l.liveClaim !== false) problems.push('live-claim-not-false');

  const legs = Array.isArray(l.legs) ? (l.legs as Record<string, unknown>[]) : [];
  if (legs.length !== 3) problems.push('legs-not-3');
  const ids = legs.map((x) => x?.id);
  if (new Set(ids).size !== ids.length) problems.push('leg-ids-not-unique');
  if (ids.join(',') !== 'ollama,edenai,no-data')
    problems.push('leg-order-not-ollama-edenai-no-data');

  const primary = l.primary as Record<string, unknown> | undefined;
  if (!primary || primary.id !== 'ollama' || primary.action !== 'ollama.models')
    problems.push('primary-not-ollama-models');
  if (primary && legs[0] && primary.id !== legs[0].id)
    problems.push('primary-not-first-leg');

  const expect: Array<[number, string, string | null, string, string]> = [
    [0, 'PRIMARY', 'ollama.models', 'KEY_STORED', 'BEARER_REQUIRED'],
    [1, 'FALLBACK', 'edenai.models', 'KEY_STORED', 'KEY_STORED'],
    [2, 'TERMINAL', null, 'NO_DATA', 'NONE'],
  ];
  for (const [i, role, action, status, auth] of expect) {
    const x = legs[i];
    if (!x) continue;
    if (x.role !== role) problems.push(`leg-${i}-role-not-${role.toLowerCase()}`);
    if (x.action !== action) problems.push(`leg-${i}-action-mismatch`);
    if (x.status !== status) problems.push(`leg-${i}-status-not-${status.toLowerCase()}`);
    if (x.auth !== auth) problems.push(`leg-${i}-auth-mismatch`);
    if (x.readOnly !== true) problems.push(`leg-${i}-not-read-only`);
    if (x.inference !== false) problems.push(`leg-${i}-inference-not-false`);
    if (x.execution !== 'DISABLED') problems.push(`leg-${i}-execution-not-disabled`);
    if (x.liveClaim !== false) problems.push(`leg-${i}-live-claim-not-false`);
    if (status === 'KEY_STORED' && x.connectionState !== 'KEY_STORED_NOT_CONNECTED')
      problems.push(`leg-${i}-key-stored-claims-connected`);
  }
  const serialized = JSON.stringify(l);
  if (/bearer\s+[A-Za-z0-9._-]{12,}|sk-[A-Za-z0-9]|api[_-]?key\s*[:=]\s*\S/i.test(serialized))
    problems.push('secret-shaped-value-in-lane');
  return problems;
}
