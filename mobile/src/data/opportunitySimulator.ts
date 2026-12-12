/**
 * Mobile Opportunities L4-B — simulation records.
 *
 * Mirrors the web simulator contract (src/simulator.ts) without
 * copying web code or data: a simulation is a SIMULATION record,
 * never an execution and never real accounting. It carries
 * accountingScope SIMULATION_ONLY, states SIMULATED / NOT
 * EXECUTED, and writes nothing into positions or earnings.
 * Inputs are the opportunity's recorded references plus Daniel's
 * amount / currency ASSUMPTIONS. Everything the record does not
 * carry is UNKNOWN, never invented:
 *  - Prices: B1 candidates carry no sourced prices on the
 *    opportunity record, so prices are UNKNOWN with the reason.
 *  - Costs: no cost records are wired, so every shared cost kind
 *    is UNKNOWN (listed in full) — never zero.
 *  - Expected outcome: numeric return fields are FORBIDDEN in
 *    opportunity records, so the outcome is UNKNOWN, stated,
 *    never computed from air. No return/APY/score field exists.
 *
 * Creating a simulation is the ONLY way a mobile opportunity
 * reaches SIMULATED; manual advance refuses that step.
 * Storage goes through the Lane B records seam, capped at 100.
 */
import { COST_KINDS } from '../../../packages/knowledge-data/src/cost-risk-data';
import { storageDelete, storageGet, storageSet } from '../storage/adapter';

export interface SimulatableRecord {
  id: string;
  title: string;
  radar: { asset: string; signalIds: string[]; freshness: string };
  chain: 'UNKNOWN';
  network: 'UNKNOWN';
  protocol: 'UNKNOWN';
  strategy: 'UNKNOWN';
}

export interface MobileSimulationRecord {
  id: string;
  opportunityId: string;
  createdAt: number;
  accountingScope: 'SIMULATION_ONLY';
  state: 'SIMULATED';
  executionState: 'NOT EXECUTED';
  verificationStatus: 'UNVERIFIED';
  inputs: {
    title: string;
    asset: string;
    signalIds: string[];
    freshnessAtSimulation: string;
    chain: 'UNKNOWN';
    network: 'UNKNOWN';
    protocol: 'UNKNOWN';
    strategy: 'UNKNOWN';
    /** Owner-entered ASSUMPTIONS, labelled as such. */
    amountAssumption: number | 'UNKNOWN';
    currencyAssumption: string;
    assumptionsLabel: 'OWNER ASSUMPTIONS — not sourced figures';
  };
  pricesUsed: { state: 'UNKNOWN'; detail: string };
  costsUsed: { state: 'UNKNOWN'; detail: string };
  unknownCosts: string[];
  unknowns: string[];
  expectedOutcome: { state: 'UNKNOWN'; detail: string };
}

const SIMULATIONS_KEY = 'opportunities:simulations:v1';
export const MAX_SIMULATIONS = 100;

export function createSimulation(
  record: SimulatableRecord,
  amountRaw: string,
  currencyRaw: string,
  now: number = Date.now(),
): MobileSimulationRecord {
  const parsed = Number(amountRaw);
  const amountAssumption: number | 'UNKNOWN' =
    amountRaw.trim() !== '' && Number.isFinite(parsed) && parsed > 0 ? parsed : 'UNKNOWN';
  const currencyAssumption = currencyRaw.trim().toUpperCase() || 'UNKNOWN';
  const unknownCosts = COST_KINDS.map((k) => k.kind);
  return {
    id: `sim-${record.id}-${now}`,
    opportunityId: record.id,
    createdAt: now,
    accountingScope: 'SIMULATION_ONLY',
    state: 'SIMULATED',
    executionState: 'NOT EXECUTED',
    verificationStatus: 'UNVERIFIED',
    inputs: {
      title: record.title,
      asset: record.radar.asset,
      signalIds: [...record.radar.signalIds],
      freshnessAtSimulation: record.radar.freshness,
      chain: 'UNKNOWN',
      network: 'UNKNOWN',
      protocol: 'UNKNOWN',
      strategy: 'UNKNOWN',
      amountAssumption,
      currencyAssumption,
      assumptionsLabel: 'OWNER ASSUMPTIONS — not sourced figures',
    },
    pricesUsed: {
      state: 'UNKNOWN',
      detail:
        'B1 candidates carry no sourced price on the opportunity record; no price was invented.',
    },
    costsUsed: {
      state: 'UNKNOWN',
      detail:
        'No cost records are wired to this opportunity, so every cost kind is UNKNOWN — never zero, never assumed.',
    },
    unknownCosts,
    unknowns: [
      'price',
      'chain',
      'network',
      'protocol',
      'strategy',
      'expected outcome',
      ...unknownCosts.map((k) => `cost: ${k}`),
    ],
    expectedOutcome: {
      state: 'UNKNOWN',
      detail:
        'Numeric return fields are forbidden in opportunity records, so no outcome figure is computed. This simulation is not a forecast.',
    },
  };
}

export function loadSimulations(): MobileSimulationRecord[] {
  try {
    const raw = storageGet('records', SIMULATIONS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (s): s is MobileSimulationRecord =>
        !!s &&
        typeof s === 'object' &&
        typeof (s as MobileSimulationRecord).id === 'string' &&
        (s as MobileSimulationRecord).accountingScope === 'SIMULATION_ONLY' &&
        (s as MobileSimulationRecord).executionState === 'NOT EXECUTED',
    );
  } catch {
    return [];
  }
}

export function saveSimulation(sim: MobileSimulationRecord): MobileSimulationRecord[] {
  const next = [sim, ...loadSimulations()].slice(0, MAX_SIMULATIONS);
  storageSet('records', SIMULATIONS_KEY, JSON.stringify(next));
  return next;
}

export function clearSimulations(): void {
  storageDelete('records', SIMULATIONS_KEY);
}
