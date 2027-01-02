/* Lane B census/k-handler recount, 2027-01-01 (base de58e6f).
 *
 * RECOUNT ONLY: derives every count from source registries
 * actually present in this worktree; wires nothing, fetches
 * nothing, probes nothing, reads no env/key. Execution
 * DISABLED; no LIVE / CONNECTION_TESTED / STAR claim is made
 * or promoted here. Absent wiring is named as a gap, never
 * silently counted as wired; UNKNOWN is never zero.
 *
 * Pins under audit (claimed before this recount):
 *   gateway census 227 actions / 158 families (wired 2027-01-01; was 207/140)
 *     (src/gateway-action-census.ts header; dispatcher
 *     netlify/functions/mti6-proxy.mjs allowlist+switch;
 *     guard netlify/functions/mti6-proxy-guard.mjs
 *     ACTION_TIERS)
 *   hookup matrix 197 rows (was 179) (src/api-full-hookup-matrix.ts)
 *     NOTE: a different 179 exists for world-camera coverage
 *     (12 wired + 28 catalog + 10 faded + 129 gap, see
 *     src/gateway-action-census.ts cameras extraSteps).
 *     The two 179s are separate denominators, never summed.
 *   K legs 15 (src/k-gateway-handlers.ts, replayed
 *     2027-01-01; rows derived in src/k-census-rows.ts)
 *   Jan-1 legs 5 (src/research-20270101.ts)
 *
 * Dispatcher/guard action lists live in .mjs source text, so
 * they are passed in by the caller (the test reads the files)
 * rather than imported; when not supplied those fields are
 * null = UNKNOWN/not-supplied, never assumed. */

import {
  GATEWAY_ACTION_CENSUS, GATEWAY_CENSUS_ORPHANS,
} from './gateway-action-census.ts';
import { API_FULL_HOOKUP_MATRIX } from './api-full-hookup-matrix.ts';
import { K_GATEWAY_HANDLERS } from './k-gateway-handlers.ts';
import { K_CENSUS_ROWS } from './k-census-rows.ts';
import { RESEARCH20270101_LEGS } from './research-20270101.ts';

export const K_CENSUS_WIRING_DATE = '2027-01-01' as const;
export const K_CENSUS_WIRING_CAN_EXECUTE = false as const;

export const K_CENSUS_WIRING_PINS = {
  censusActions: 229, censusFamilies: 160, matrixRows: 199,
  kLegs: 15, jan1Legs: 5,
} as const;

export interface UnwiredLeg {
  action: string;
  origin: 'K_HANDLER' | 'JAN1_RESEARCH';
  /** Census convention: family = action prefix before '.'. */
  prefix: string;
  state: 'CONFIGURED_UNTESTED';
  inCensus: boolean;
  inMatrixGatewayActions: boolean;
  /** null = caller did not supply that source list. */
  inDispatcher: boolean | null;
  inGuardTiers: boolean | null;
  /** Census family with the same prefix already exists
   *  (digitraffic.marine), so wiring adds an action, not
   *  a family, if the prefix convention is kept. */
  prefixFamilyAlreadyInCensus: boolean;
  gaps: string[];
  evidence: string;
  liveClaim: false;
  connectionTested: false;
  execution: 'DISABLED';
}

export interface KCensusWiringRecount {
  date: typeof K_CENSUS_WIRING_DATE;
  census: {
    families: number; actions: number; uniqueActions: number;
    keyedFamilies: number; keylessOrInternalFamilies: number;
    orphans: number;
  };
  matrix: {
    rows: number;
    /** 179 decomposition; parts must sum to rows. */
    censusFamilyRows: number; orphanRows: number;
    masterOnlyRows: number;
    censusFamiliesCovered: number; orphansCovered: number;
    masterIdsCovered: number; gatewayActionsCovered: number;
    rowsWithNoGatewayAction: number;
    byStatus: Record<string, number>;
  };
  /** null counts = source list not supplied by caller. */
  dispatcher: { actions: number; unique: number } | null;
  guard: { tiered: number; unique: number } | null;
  kLegs: {
    handlers: number; censusRows: number; providers: number;
    topicFamilies: number; prefixes: number;
    readOnly: number; quoteOnly: number;
    configuredUntested: number; inCensus: number;
  };
  jan1Legs: {
    legs: number; configuredUntested: number; inCensus: number;
  };
  unwired: UnwiredLeg[];
  unwiredTotal: number;
  /** What the pins become IF every unwired leg is wired
   *  under the census prefix convention. Projection only:
   *  nothing here wires them, and the matrix-row projection
   *  is deliberately not a number (rows are provider/seam
   *  rows, not 1:1 with actions; row design is owed). */
  projectionIfWired: {
    actions: number; families: number;
    newFamilies: number; matrixRows: 'UNKNOWN_ROW_DESIGN_OWED';
    note: string;
  };
  pinsMatch: {
    censusActions: boolean; censusFamilies: boolean;
    matrixRows: boolean; kLegs: boolean; jan1Legs: boolean;
  };
  execution: 'DISABLED';
}

const prefixOf = (action: string) => action.split('.')[0];
const tally = (xs: string[]) => {
  const out: Record<string, number> = {};
  for (const x of xs) out[x] = (out[x] ?? 0) + 1;
  return out;
};

export function buildKCensusWiringRecount(input: {
  dispatcherActions?: readonly string[];
  guardTierActions?: readonly string[];
} = {}): KCensusWiringRecount {
  const censusActions = GATEWAY_ACTION_CENSUS
    .flatMap((f) => f.actions);
  const censusActionSet = new Set(censusActions);
  const censusFamilies = new Set(
    GATEWAY_ACTION_CENSUS.map((f) => f.family));
  const matrixActions = new Set(API_FULL_HOOKUP_MATRIX
    .flatMap((r) => r.gatewayActions));
  const dispatcher = input.dispatcherActions
    ? new Set(input.dispatcherActions) : null;
  const guard = input.guardTierActions
    ? new Set(input.guardTierActions) : null;

  const leg = (
    action: string, origin: UnwiredLeg['origin'],
    evidence: string,
  ): UnwiredLeg => {
    const inCensus = censusActionSet.has(action);
    const inMatrix = matrixActions.has(action);
    const inDispatcher = dispatcher ? dispatcher.has(action) : null;
    const inGuard = guard ? guard.has(action) : null;
    const gaps: string[] = [];
    if (!inCensus) gaps.push('not in GATEWAY_ACTION_CENSUS');
    if (!inMatrix) gaps.push('not in matrix gatewayActions');
    if (inDispatcher === false)
      gaps.push('not in dispatcher allowlist/switch '
        + '(netlify/functions/mti6-proxy.mjs)');
    if (inGuard === false)
      gaps.push('not in guard ACTION_TIERS '
        + '(netlify/functions/mti6-proxy-guard.mjs)');
    if (inDispatcher === null)
      gaps.push('dispatcher membership UNKNOWN (list not supplied)');
    if (inGuard === null)
      gaps.push('guard membership UNKNOWN (list not supplied)');
    gaps.push('handler mti6-proxy-keyless20270101.mjs wired 2027-01-01; '
      + 'dated Deploy Preview probe owed before any '
      + 'CONNECTION_TESTED gateway claim');
    return {
      action, origin, prefix: prefixOf(action),
      state: 'CONFIGURED_UNTESTED', inCensus,
      inMatrixGatewayActions: inMatrix,
      inDispatcher, inGuardTiers: inGuard,
      prefixFamilyAlreadyInCensus:
        censusFamilies.has(prefixOf(action)),
      gaps, evidence, liveClaim: false,
      connectionTested: false, execution: 'DISABLED',
    };
  };

  const unwired: UnwiredLeg[] = [
    ...K_GATEWAY_HANDLERS.map((h) => leg(h.action, 'K_HANDLER',
      'src/k-gateway-handlers.ts K_GATEWAY_HANDLERS + '
      + 'src/k-census-rows.ts K_CENSUS_ROWS (design only, '
      + 'wired 2027-01-01 into census 227/158)')),
    ...RESEARCH20270101_LEGS.map((l) => leg(l.id, 'JAN1_RESEARCH',
      'src/research-20270101.ts RESEARCH20270101_LEGS '
      + '(CONFIGURED_UNTESTED, no endpoint probed)')),
  ];

  const censusFamilyRows = API_FULL_HOOKUP_MATRIX
    .filter((r) => r.censusFamilies.length).length;
  const orphanRows = API_FULL_HOOKUP_MATRIX
    .filter((r) => r.orphanIds.length).length;
  const masterOnlyRows = API_FULL_HOOKUP_MATRIX.filter(
    (r) => r.masterIds.length && !r.censusFamilies.length
      && !r.orphanIds.length).length;

  const newPrefixes = new Set(unwired
    .filter((u) => !u.inCensus && !u.prefixFamilyAlreadyInCensus)
    .map((u) => u.prefix));

  return {
    date: K_CENSUS_WIRING_DATE,
    census: {
      families: GATEWAY_ACTION_CENSUS.length,
      actions: censusActions.length,
      uniqueActions: censusActionSet.size,
      keyedFamilies: GATEWAY_ACTION_CENSUS
        .filter((f) => f.keyEnvNames.length).length,
      keylessOrInternalFamilies: GATEWAY_ACTION_CENSUS
        .filter((f) => !f.keyEnvNames.length).length,
      orphans: GATEWAY_CENSUS_ORPHANS.length,
    },
    matrix: {
      rows: API_FULL_HOOKUP_MATRIX.length,
      censusFamilyRows, orphanRows, masterOnlyRows,
      censusFamiliesCovered: API_FULL_HOOKUP_MATRIX
        .reduce((n, r) => n + r.censusFamilies.length, 0),
      orphansCovered: API_FULL_HOOKUP_MATRIX
        .reduce((n, r) => n + r.orphanIds.length, 0),
      masterIdsCovered: API_FULL_HOOKUP_MATRIX
        .reduce((n, r) => n + r.masterIds.length, 0),
      gatewayActionsCovered: API_FULL_HOOKUP_MATRIX
        .reduce((n, r) => n + r.gatewayActions.length, 0),
      rowsWithNoGatewayAction: API_FULL_HOOKUP_MATRIX
        .filter((r) => !r.gatewayActions.length).length,
      byStatus: tally(API_FULL_HOOKUP_MATRIX.map((r) => r.status)),
    },
    dispatcher: dispatcher
      ? { actions: input.dispatcherActions!.length,
          unique: dispatcher.size } : null,
    guard: guard
      ? { tiered: input.guardTierActions!.length,
          unique: guard.size } : null,
    kLegs: {
      handlers: K_GATEWAY_HANDLERS.length,
      censusRows: K_CENSUS_ROWS.length,
      providers: new Set(K_GATEWAY_HANDLERS.map(
        (h) => h.provider.replace(/ \(.*\)$/, ''))).size,
      topicFamilies: new Set(
        K_GATEWAY_HANDLERS.map((h) => h.family)).size,
      prefixes: new Set(
        K_GATEWAY_HANDLERS.map((h) => prefixOf(h.action))).size,
      readOnly: K_GATEWAY_HANDLERS
        .filter((h) => h.accessMode === 'READ_ONLY').length,
      quoteOnly: K_GATEWAY_HANDLERS
        .filter((h) => h.accessMode === 'QUOTE_ONLY').length,
      configuredUntested: K_GATEWAY_HANDLERS
        .filter((h) => h.state === 'CONFIGURED_UNTESTED').length,
      inCensus: K_GATEWAY_HANDLERS
        .filter((h) => censusActionSet.has(h.action)).length,
    },
    jan1Legs: {
      legs: RESEARCH20270101_LEGS.length,
      configuredUntested: RESEARCH20270101_LEGS
        .filter((l) => l.state === 'CONFIGURED_UNTESTED').length,
      inCensus: RESEARCH20270101_LEGS
        .filter((l) => censusActionSet.has(l.id)).length,
    },
    unwired,
    unwiredTotal: unwired.length,
    projectionIfWired: {
      actions: censusActions.length
        + unwired.filter((u) => !u.inCensus).length,
      families: GATEWAY_ACTION_CENSUS.length + newPrefixes.size,
      newFamilies: newPrefixes.size,
      matrixRows: 'UNKNOWN_ROW_DESIGN_OWED',
      note: 'Prefix convention kept: digitraffic.trains joins '
        + 'existing digitraffic family (digitraffic.marine); '
        + 'coinmarketcap.keyless is a new prefix unless folded '
        + 'into existing cmc family (integrator decision, '
        + 'would make families one fewer). Matrix rows are '
        + 'provider/seam rows, not 1:1 with actions, so no '
        + 'row projection is claimed.',
    },
    pinsMatch: {
      censusActions:
        censusActions.length === K_CENSUS_WIRING_PINS.censusActions,
      censusFamilies: GATEWAY_ACTION_CENSUS.length
        === K_CENSUS_WIRING_PINS.censusFamilies,
      matrixRows: API_FULL_HOOKUP_MATRIX.length
        === K_CENSUS_WIRING_PINS.matrixRows,
      kLegs: K_GATEWAY_HANDLERS.length
        === K_CENSUS_WIRING_PINS.kLegs,
      jan1Legs: RESEARCH20270101_LEGS.length
        === K_CENSUS_WIRING_PINS.jan1Legs,
    },
    execution: 'DISABLED',
  };
}

/** Default recount without dispatcher/guard source lists;
 *  those memberships stay UNKNOWN until a caller supplies
 *  the .mjs lists (the test does, from the actual files). */
export const K_CENSUS_WIRING_RECOUNT = buildKCensusWiringRecount();

/** Validator: [] = recount internally consistent and pins
 *  hold. Parts must sum; unwired legs must stay unpromoted. */
export function kCensusWiringProblems(
  recount: KCensusWiringRecount = K_CENSUS_WIRING_RECOUNT,
  input: {
    dispatcherActions?: readonly string[];
    guardTierActions?: readonly string[];
  } = {},
): string[] {
  const p: string[] = [];
  const { census, matrix, kLegs, jan1Legs } = recount;
  if (census.actions !== census.uniqueActions)
    p.push('census actions not unique');
  if (census.keyedFamilies + census.keylessOrInternalFamilies
    !== census.families)
    p.push('keyed+keyless families != families');
  if (matrix.censusFamilyRows + matrix.orphanRows
    + matrix.masterOnlyRows !== matrix.rows)
    p.push('matrix row parts do not sum to rows');
  const statusSum = Object.values(matrix.byStatus)
    .reduce((s, v) => s + v, 0);
  if (statusSum !== matrix.rows)
    p.push('matrix byStatus does not sum to rows');
  if (matrix.censusFamiliesCovered !== census.families)
    p.push('matrix census families covered != census families');
  if (matrix.orphansCovered !== census.orphans)
    p.push('matrix orphans covered != census orphans');
  if (matrix.gatewayActionsCovered !== census.actions)
    p.push('matrix gateway actions covered != census actions');
  if (kLegs.handlers !== kLegs.censusRows)
    p.push('K handlers != K census rows');
  if (kLegs.readOnly + kLegs.quoteOnly !== kLegs.handlers)
    p.push('K access modes do not sum to handlers');
  if (recount.unwiredTotal !== kLegs.handlers + jan1Legs.legs)
    p.push('unwired total != K legs + Jan-1 legs');
  if (recount.unwired.length !== recount.unwiredTotal)
    p.push('unwired list length != unwired total');
  const seen = new Set<string>();
  for (const u of recount.unwired) {
    if (seen.has(u.action)) p.push(`duplicate unwired ${u.action}`);
    seen.add(u.action);
    if (u.state !== 'CONFIGURED_UNTESTED' || u.liveClaim !== false
      || u.connectionTested !== false
      || u.execution !== 'DISABLED')
      p.push(`${u.action} promoted without dated probe`);
    if (!u.gaps.length || !u.evidence)
      p.push(`${u.action} missing gap/evidence record`);
  }
  if (recount.projectionIfWired.actions !== census.actions
    + recount.unwired.filter((u) => !u.inCensus).length)
    p.push('projection actions do not sum');
  if (recount.projectionIfWired.families !== census.families
    + recount.projectionIfWired.newFamilies)
    p.push('projection families do not sum');
  for (const [k, ok] of Object.entries(recount.pinsMatch))
    if (!ok) p.push(`pin mismatch: ${k}`);
  if (input.dispatcherActions) {
    const censusSet = new Set(GATEWAY_ACTION_CENSUS
      .flatMap((f) => f.actions));
    const d = new Set(input.dispatcherActions);
    if (d.size !== censusSet.size
      || [...d].some((a) => !censusSet.has(a)))
      p.push('dispatcher allowlist != census actions');
  }
  if (input.guardTierActions) {
    const censusSet = new Set(GATEWAY_ACTION_CENSUS
      .flatMap((f) => f.actions));
    const g = new Set(input.guardTierActions);
    if (g.size !== censusSet.size
      || [...g].some((a) => !censusSet.has(a)))
      p.push('guard ACTION_TIERS != census actions');
  }
  if (recount.execution !== 'DISABLED'
    || K_CENSUS_WIRING_CAN_EXECUTE !== false)
    p.push('execution not DISABLED');
  return p;
}
