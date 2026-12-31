/* MTI6 gateway probe definitions batch 1 (Dec 31 2026).
 *
 * Existing coverage audited first: src/next-fn-gateway-probes.ts
 * holds 14 definitions covering 12 census families (probeIds on
 * crypto, cmc, lifi, openaq, nasa, groq, openweather, dexpaprika,
 * alphavantage, finnhub, serpapi, coinbase; uphold/tailscale are
 * orphans with no gateway action). Gateway census derived
 * 207 actions / 140 families, so 128 families had NO probe
 * definition. This batch defines one for every one of those 128,
 * derived by import from the census — every family/action/provider
 * name already exists in the repo, none invented, zero overlap
 * with the existing 12.
 *
 * Definitions only: state DEFINED_NOT_RUN for every row. Nothing
 * here runs a probe, calls the network, reads env, or claims
 * tested/connected/live. A dated run is separately authorized
 * (authenticated Deploy Preview; the cron secret is scoped to
 * bots.tick only and must not be reused). 429/402 is a hard stop,
 * one call, no retry, guard budget checked first; fallback ends
 * NO_DATA. Key entries are env NAMES only. Execution DISABLED. */

import {
  GATEWAY_ACTION_CENSUS,
  type GatewayFamilyCensus,
} from './gateway-action-census.ts';
import { GATEWAY_PROBE_REGISTRY } from './next-fn-gateway-probes.ts';

export type ProbeRunGate =
  | 'READY_FOR_DATED_PROBE'
  | 'KEY_PRESENCE_CHECK_FIRST'
  | 'FIXTURE_ONLY'
  | 'INFERENCE_AUTHORIZATION_REQUIRED'
  | 'GENUINE_CALL_AUTHORIZATION_REQUIRED'
  | 'OWNER_RULING_REQUIRED_DO_NOT_RUN';

export interface GatewayProbeDefinitionBatch1 {
  id: string;
  family: string;
  provider: string;
  /** Safest existing action in the family (status/presence first). */
  action: string;
  method: 'POST_GATEWAY_/api/mti6';
  gatewayAuth: 'AUTHENTICATED_PREVIEW_EDGE_GATE_OR_OWNER_SESSION';
  providerAuth: 'KEY_REQUIRED' | 'KEYLESS_OR_INTERNAL';
  /** Env NAMES only, copied from census; [] = keyless/internal. */
  keyEnvNames: string[];
  costClass: 'FREE_KEYLESS' | 'UNKNOWN' | 'INTERNAL_NO_PROVIDER_COST';
  access: GatewayFamilyCensus['access'];
  runGate: ProbeRunGate;
  expectedShape: string;
  guardNote: string;
  hardStop: '429/402 hard stop: one call, no retry, no rotation';
  state: 'DEFINED_NOT_RUN';
  fallback: string;
  note: string;
  liveClaim: false;
  remeasured: false;
  canExecute: false;
  execution: 'DISABLED';
}

/* Safest-action overrides where the generic picker could land on
 * a write/verify/token/inference surface. */
const SAFE_ACTION: Record<string, string> = {
  gateway: 'gateway.ping',
  appLock: 'appLock.status',
  cesium: 'cesium.status',
  bots: 'bots.serverStatus',
  paper: 'paper.arenaStatus',
  memory: 'memory.status',
  star: 'star.providers',
  sovereign: 'sovereign.health',
  acquisition: 'acquisition.policy',
  universal: 'universal.status',
  flash: 'flash.status',
};

const SAFE_SUFFIX = ['.status', '.providers', '.health', '.policy', '.permissions', '.ping'];
const AVOID_SUFFIX = ['.verify', '.token', '.tick', '.save', '.clear', '.arenaStart', '.arenaTick', '.fetch', '.transcribe', '.chat'];

function pickAction(f: GatewayFamilyCensus): string {
  if (SAFE_ACTION[f.family]) return SAFE_ACTION[f.family];
  for (const s of SAFE_SUFFIX) {
    const hit = f.actions.find((a) => a.endsWith(s));
    if (hit) return hit;
  }
  const safe = f.actions.find((a) => !AVOID_SUFFIX.some((s) => a.endsWith(s)));
  return safe ?? f.actions[0];
}

function runGate(f: GatewayFamilyCensus, action: string): ProbeRunGate {
  if (f.access === 'REFUSED_STAGE_0') return 'OWNER_RULING_REQUIRED_DO_NOT_RUN';
  if (f.access === 'UPSTREAM_JOB_CREATE') return 'GENUINE_CALL_AUTHORIZATION_REQUIRED';
  if (f.access === 'VALIDATOR_ONLY') return 'FIXTURE_ONLY';
  if (action.endsWith('.chat')) return 'INFERENCE_AUTHORIZATION_REQUIRED';
  if (f.keyEnvNames.length) return 'KEY_PRESENCE_CHECK_FIRST';
  return 'READY_FOR_DATED_PROBE';
}

const INTERNAL = /internal|MTI6|validator|recorded state/i;

function define(f: GatewayFamilyCensus): GatewayProbeDefinitionBatch1 {
  const action = pickAction(f);
  const keyed = f.keyEnvNames.length > 0;
  return {
    id: `probe-b1-${f.family}`,
    family: f.family,
    provider: f.provider,
    action,
    method: 'POST_GATEWAY_/api/mti6',
    gatewayAuth: 'AUTHENTICATED_PREVIEW_EDGE_GATE_OR_OWNER_SESSION',
    providerAuth: keyed ? 'KEY_REQUIRED' : 'KEYLESS_OR_INTERNAL',
    keyEnvNames: [...f.keyEnvNames],
    costClass: keyed ? 'UNKNOWN' : INTERNAL.test(f.provider) ? 'INTERNAL_NO_PROVIDER_COST' : 'FREE_KEYLESS',
    access: f.access,
    runGate: runGate(f, action),
    expectedShape:
      'HTTP 200 gateway envelope with ok=true and source-labelled data, ' +
      'or an honest NOT_CONFIGURED/NO_DATA state; empty success, unlabelled ' +
      'fallback data, or a different provider answering = probe failed, ' +
      'never CONNECTION_TESTED',
    guardNote:
      'Check guard budget/quota for this family before the single dated ' +
      'call; ratecap guard applies, limits never wasted, result dated ' +
      'and source-named before any state promotion',
    hardStop: '429/402 hard stop: one call, no retry, no rotation',
    state: 'DEFINED_NOT_RUN',
    fallback: 'Defined probe -> honest NOT_CONFIGURED/UPSTREAM_ERROR state -> NO_DATA',
    note: f.extraSteps[0] ??
      'No probe definition existed for this family; definition derived from gateway census, run separately authorized.',
    liveClaim: false,
    remeasured: false,
    canExecute: false,
    execution: 'DISABLED',
  };
}

export const GATEWAY_PROBE_DEFINITIONS_BATCH1: GatewayProbeDefinitionBatch1[] =
  GATEWAY_ACTION_CENSUS.filter((f) => !f.probeIds.length).map(define);

export const GATEWAY_PROBE_BATCH1_COUNTS = {
  familiesTotal: GATEWAY_ACTION_CENSUS.length,
  actionsTotal: GATEWAY_ACTION_CENSUS.reduce((n, f) => n + f.actions.length, 0),
  existingDefinitions: GATEWAY_PROBE_REGISTRY.length,
  existingFamiliesCovered: GATEWAY_ACTION_CENSUS.filter((f) => f.probeIds.length).length,
  batch1Defined: GATEWAY_PROBE_DEFINITIONS_BATCH1.length,
  familiesCoveredAfterBatch1:
    GATEWAY_ACTION_CENSUS.filter((f) => f.probeIds.length).length +
    GATEWAY_PROBE_DEFINITIONS_BATCH1.length,
  familiesRemaining:
    GATEWAY_ACTION_CENSUS.length -
    GATEWAY_ACTION_CENSUS.filter((f) => f.probeIds.length).length -
    GATEWAY_PROBE_DEFINITIONS_BATCH1.length,
  readyForDatedProbe: GATEWAY_PROBE_DEFINITIONS_BATCH1.filter((d) => d.runGate === 'READY_FOR_DATED_PROBE').length,
  keyPresenceFirst: GATEWAY_PROBE_DEFINITIONS_BATCH1.filter((d) => d.runGate === 'KEY_PRESENCE_CHECK_FIRST').length,
  gatedNotRunnable: GATEWAY_PROBE_DEFINITIONS_BATCH1.filter((d) =>
    d.runGate !== 'READY_FOR_DATED_PROBE' && d.runGate !== 'KEY_PRESENCE_CHECK_FIRST').length,
} as const;

export function gatewayProbeDefinitionsBatch1Problems(
  defs: GatewayProbeDefinitionBatch1[] = GATEWAY_PROBE_DEFINITIONS_BATCH1,
): string[] {
  const problems: string[] = [];
  const censusByFamily = new Map(GATEWAY_ACTION_CENSUS.map((f) => [f.family, f]));
  const existingFamilies = new Set(
    GATEWAY_ACTION_CENSUS.filter((f) => f.probeIds.length).map((f) => f.family));
  const seenFamily = new Set<string>();
  const seenId = new Set<string>();
  const envName = /^[A-Z][A-Z0-9_]+$/;
  for (const d of defs) {
    if (seenFamily.has(d.family)) problems.push(`duplicate family: ${d.family}`);
    seenFamily.add(d.family);
    if (seenId.has(d.id)) problems.push(`duplicate id: ${d.id}`);
    seenId.add(d.id);
    if (existingFamilies.has(d.family))
      problems.push(`overlaps existing 12 covered families: ${d.family}`);
    const f = censusByFamily.get(d.family);
    if (!f) { problems.push(`family not in census: ${d.family}`); continue; }
    if (!f.actions.includes(d.action))
      problems.push(`action not in family: ${d.action} in ${d.family}`);
    if (d.provider !== f.provider) problems.push(`provider drift: ${d.family}`);
    if (d.state !== 'DEFINED_NOT_RUN') problems.push(`state not DEFINED_NOT_RUN: ${d.family}`);
    if (d.liveClaim !== false || d.remeasured !== false || d.canExecute !== false ||
        d.execution !== 'DISABLED') problems.push(`honesty flags: ${d.family}`);
    if (!d.fallback.endsWith('NO_DATA')) problems.push(`fallback not NO_DATA: ${d.family}`);
    if (!d.hardStop.includes('429/402')) problems.push(`hard stop missing: ${d.family}`);
    if (!d.expectedShape || !d.guardNote) problems.push(`shape/guard missing: ${d.family}`);
    for (const n of d.keyEnvNames)
      if (!envName.test(n)) problems.push(`env entry not bare NAME: ${d.family}`);
    if ((d.providerAuth === 'KEY_REQUIRED') !== (d.keyEnvNames.length > 0))
      problems.push(`auth/key mismatch: ${d.family}`);
    if (d.action.endsWith('.verify') || d.action.endsWith('.token') ||
        d.action === 'bots.tick' || d.action.endsWith('.save') || d.action.endsWith('.clear'))
      problems.push(`unsafe probe action: ${d.action}`);
  }
  const c = GATEWAY_PROBE_BATCH1_COUNTS;
  if (c.existingFamiliesCovered + c.batch1Defined !== c.familiesTotal)
    problems.push('coverage does not reconcile to census families');
  if (c.familiesRemaining !== 0) problems.push(`families remaining: ${c.familiesRemaining}`);
  return problems;
}

export const GATEWAY_PROBE_BATCH1_EXECUTION = 'DISABLED' as const;
export function gatewayProbeDefinitionsBatch1CanExecute(): false { return false; }
