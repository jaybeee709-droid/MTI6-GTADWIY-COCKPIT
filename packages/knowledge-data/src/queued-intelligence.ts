/* Queued intelligence packages (2026-12-12) — dependency /
 * failure-cascade intelligence, tokenomics / treasury / MEV
 * surfaces, simulator path comparison, and the per-token
 * surface, built under MTI6 law:
 *  - Qualitative maps and evidence checklists only. No live
 *    figure is invented: unmeasured state reads UNKNOWN /
 *    UNMEASURED / NOT_CONNECTED / NO_DATA, never zero.
 *  - No single score, grade, probability, return, or ranking
 *    by outcome. Simulator paths compare recorded inputs and
 *    recorded unknowns only — expected outcome stays UNKNOWN.
 *  - Per-token rows join ONLY the recorded asset universe and
 *    the verified contract catalogue. A symbol with no
 *    catalogued contract reads CONTRACT UNKNOWN (standing
 *    anchor rule); identity is never filled from the symbol.
 *  - Execution stays DISABLED everywhere in this file.
 * Shared single home (2026-12-13 mobile/tablet parity): web
 * src/queued-intelligence.ts binds the recorded asset universe
 * (src/asset-universe.ts + contract catalogue, still web-side)
 * and re-exports; mobile imports this contract directly for the
 * dependency/cascade/evidence/comparison surfaces. The universe
 * is INJECTED, never copied — per-token on mobile stays
 * unavailable until the catalogue itself moves to packages. */

export interface UniverseAssetLike {
  symbol: string;
  subclass: string;
  tiers: number[];
  families: string[];
  contract: { address: string; network: string; support: string } | null;
}

/** Structural shape of a recorded simulation (web
 *  src/simulator.ts SimulationRecord satisfies this; mobile
 *  records adapt to it). Comparison reads recorded inputs only. */
export interface SimulationRecordLike {
  id: string;
  inputs: {
    title: string;
    amount: number | 'UNKNOWN';
    currency: string;
    networkRef: { networkId: string };
    majorActivityId: string;
    strategyId: string;
  };
  unknownCosts: string[];
  unknowns: string[];
}

/* ---------- dependency / failure-cascade intelligence ---------- */

export interface DependencyNode {
  id: string;
  label: string;
  /** What breaks above this node when it fails. */
  breaks: string;
  /** Node ids this node itself depends on. */
  dependsOn: string[];
  /** Recorded workspace ids where this dependency is watched. */
  watchedIn: string[];
  state: 'UNMEASURED';
}

const N = (
  id: string, label: string, breaks: string, dependsOn: string[], watchedIn: string[],
): DependencyNode => ({ id, label, breaks, dependsOn, watchedIn, state: 'UNMEASURED' });

export const DEPENDENCY_NODES: DependencyNode[] = [
  N('network', 'Network / validator set', 'Every contract, pool and balance read on that chain', [], ['networks', 'validators', 'nodes']),
  N('rpc-indexer', 'RPC / indexer / API providers', 'Every cockpit read that flows through the provider — stale or missing data, not lost funds', ['network'], ['rpc-infrastructure', 'live-data']),
  N('oracle', 'Price oracle feed', 'Lending valuations, liquidations and any contract pricing off the feed', ['network', 'rpc-indexer'], ['oracle', 'lending', 'liquidations']),
  N('stablecoin', 'Stablecoin issuer / reserves', 'Collateral value, settlement pairs and peg-dependent positions', ['network'], ['markets-assets', 'liquidations', 'payments']),
  N('bridge', 'Bridge / wrapped-form custodian', 'Backing of every wrapped asset minted through it', ['network', 'oracle'], ['bridge', 'cross-chain-routing', 'btcfi']),
  N('contract', 'Protocol smart contract', 'Pool, vault or market principal held by that contract', ['network', 'oracle'], ['protocols', 'security', 'vaults']),
  N('liquidity', 'Pool liquidity', 'Exit price and exit possibility for positions in the pool', ['contract', 'stablecoin'], ['liquidity', 'dex-aggregation', 'swap']),
  N('governance', 'Governance / admin keys', 'Protocol parameters, treasury spend and upgrade safety', ['contract'], ['governance', 'security']),
  N('custody', 'Owner wallet custody', 'Access to everything the wallet holds — seed stays with the owner, never MTI6', [], ['portfolio', 'positions', 'security']),
  N('sequencer', 'L2 sequencer / ordering', 'Transaction ordering, inclusion and MEV exposure on that rollup', ['network'], ['networks', 'trading']),
];

export interface CascadePath {
  id: string;
  name: string;
  trigger: string;
  /** Ordered propagation steps, qualitative — never a probability. */
  steps: string[];
  affectedWorkspaces: string[];
  ownerCheck: string;
  state: 'UNMEASURED';
}

const C = (
  id: string, name: string, trigger: string, steps: string[],
  affectedWorkspaces: string[], ownerCheck: string,
): CascadePath => ({ id, name, trigger, steps, affectedWorkspaces, ownerCheck, state: 'UNMEASURED' });

export const CASCADE_PATHS: CascadePath[] = [
  C('oracle-cascade', 'Oracle cascade', 'Oracle feed fails or is manipulated',
    ['Wrong prices inside lending markets', 'Healthy positions read as under-collateralised', 'Wrong liquidations execute', 'Liquidation selling pressures pool prices', 'Further positions breach thresholds'],
    ['oracle', 'lending', 'liquidations', 'risk'],
    'Check feed provenance and deviation guards before any preparation that prices off it.'),
  C('depeg-cascade', 'Stablecoin depeg cascade', 'A major stablecoin loses its peg',
    ['Collateral value gaps down', 'Borrow positions breach health thresholds', 'Liquidations cascade into thin pools', 'LP positions absorb the falling side', 'Settlement pairs reprice across venues'],
    ['markets-assets', 'liquidations', 'liquidity', 'risk'],
    'Treat peg state as measured-only: no peg figure renders without a governed source.'),
  C('bridge-cascade', 'Bridge cascade', 'Bridge exploited or insolvent',
    ['Wrapped asset loses backing', 'Wrapped holdings trade at a discount or to zero', 'Pools holding the wrapped form are drained of the sound side', 'Lending markets accepting it accrue bad debt'],
    ['bridge', 'cross-chain-routing', 'btcfi', 'risk'],
    'Record which wrapped form a route uses; native and wrapped are never the same record.'),
  C('contract-cascade', 'Contract cascade', 'Smart-contract bug or exploit',
    ['Pool or vault drained', 'Share / LP token value collapses', 'Composability dependents (vaults, aggregators) inherit the loss', 'Incentive emissions to the pool become worthless'],
    ['protocols', 'vaults', 'yield-aggregation', 'security'],
    'Audit and admin-key evidence recorded per protocol before any figure is trusted.'),
  C('liquidity-cascade', 'Liquidity cascade', 'Liquidity withdraws from a pool',
    ['Exit slippage explodes', 'Oracle TWAPs become manipulable at low cost', 'Liquidations execute at distressed prices', 'Remaining LPs hold the depreciating side'],
    ['liquidity', 'dex-aggregation', 'liquidations', 'trading'],
    'Source-reported liquidity is never relabelled as executable depth for a size.'),
  C('governance-cascade', 'Governance cascade', 'Harmful vote, captured quorum or compromised admin key',
    ['Parameters or treasury redirected', 'Strategy assumptions invalidated', 'Liquidity exits ahead of implementation', 'Remaining holders bear the changed rules'],
    ['governance', 'protocols', 'risk'],
    'Governance evidence is recorded proposals/votes only; no outcome is predicted.'),
  C('infrastructure-cascade', 'Infrastructure cascade', 'RPC / indexer / sequencer outage',
    ['Cockpit reads go stale or NO_DATA', 'Quotes and balances cannot be refreshed', 'Preparations pause — nothing is signed blind', 'Funds are not lost, but decisions must wait for fresh data'],
    ['rpc-infrastructure', 'live-data', 'networks', 'swap'],
    'Stale data renders as itself with its age; a fresh quote is required at handoff.'),
  C('custody-cascade', 'Custody cascade', 'Seed lost, stolen or phished',
    ['Wallet drained or unreachable', 'Every position and approval in that wallet is exposed', 'Loss is total and irreversible on-chain'],
    ['portfolio', 'positions', 'security'],
    'Seed and signing stay with the owner; MTI6 never holds keys or funds.'),
];

/** Downstream reach of one node: nodes that (transitively)
 *  depend on it. Measured from the recorded map only. */
export function cascadeReach(nodeId: string): string[] {
  const reached: string[] = [];
  const queue = [nodeId];
  const seen = new Set(queue);
  while (queue.length) {
    const cur = queue.shift() as string;
    for (const n of DEPENDENCY_NODES) {
      if (n.dependsOn.includes(cur) && !seen.has(n.id)) {
        seen.add(n.id);
        reached.push(n.id);
        queue.push(n.id);
      }
    }
  }
  return reached;
}

export function dependencyForWorkspace(id: string): {
  nodes: DependencyNode[]; cascades: CascadePath[];
} {
  return {
    nodes: DEPENDENCY_NODES.filter((n) => n.watchedIn.includes(id)),
    cascades: CASCADE_PATHS.filter((c) => c.affectedWorkspaces.includes(id)),
  };
}

/* ---------- tokenomics / treasury / MEV surfaces ---------- */

export interface EvidenceRow {
  item: string;
  state: 'UNKNOWN' | 'NOT_CONNECTED' | 'NO_DATA';
  /** What evidence would be required before a figure may show. */
  evidenceNeeded: string;
}

const E = (item: string, state: EvidenceRow['state'], evidenceNeeded: string): EvidenceRow =>
  ({ item, state, evidenceNeeded });

export const TOKENOMICS_ROWS: EvidenceRow[] = [
  E('Total / max supply', 'UNKNOWN', 'Contract-read supply with network-qualified anchor and provenance; never from symbol lookup alone'),
  E('Circulating supply', 'UNKNOWN', 'Governed supply source recorded in the registry with its methodology'),
  E('Emission / inflation schedule', 'UNKNOWN', 'Protocol documentation or contract parameters recorded with provenance'),
  E('Unlock / vesting schedule', 'UNKNOWN', 'Recorded vesting contracts or official schedule; no date is estimated'),
  E('Allocation (team / investors / community / treasury)', 'UNKNOWN', 'Official allocation record; percentages are never reconstructed from price action'),
  E('Burn / buyback mechanism', 'UNKNOWN', 'Contract or governance record showing the mechanism actually operates'),
  E('Fee switch / revenue share', 'UNKNOWN', 'Governance record that the switch is on, plus a governed fee source'),
  E('Governance rights of the token', 'UNKNOWN', 'Recorded governance scope — what a vote can and cannot change'),
  E('Holder concentration', 'NOT_CONNECTED', 'A governed holder-distribution source; concentration is never estimated from catalogue data'),
];

export const TREASURY_ROWS: EvidenceRow[] = [
  E('Treasury holdings by asset', 'NOT_CONNECTED', 'A governed treasury-address source per protocol, recorded with provenance'),
  E('Treasury runway', 'UNKNOWN', 'Holdings plus a recorded burn/spend rate — neither is on record, so runway is never computed'),
  E('Treasury diversification', 'UNKNOWN', 'Holdings evidence first; diversification is profiled, never scored'),
  E('Treasury control (multisig / timelock / governance)', 'UNKNOWN', 'Recorded signer set and timelock parameters from official sources'),
  E('Treasury spend proposals', 'NO_DATA', 'Recorded governance proposals; absence of a feed renders NO_DATA, not zero spend'),
  E('Protocol revenue to treasury', 'NOT_CONNECTED', 'A governed fee/revenue source recorded in the registry'),
];

export const MEV_ROWS: EvidenceRow[] = [
  E('Sandwich exposure on a route', 'NOT_CONNECTED', 'A governed mempool/ordering observation source; exposure is never estimated from pool size'),
  E('Front-running / back-running observation', 'NOT_CONNECTED', 'Recorded transaction-ordering evidence per venue; no figure is derived from volume'),
  E('Arbitrage extraction', 'NOT_CONNECTED', 'Governed cross-venue observation; price gaps alone are not an extraction figure'),
  E('Liquidation MEV', 'NOT_CONNECTED', 'A governed liquidation feed (also recorded NOT_CONNECTED on Liquidations)'),
  E('JIT liquidity behaviour', 'UNKNOWN', 'Pool-level evidence recorded per pool before any behaviour is claimed'),
  E('Sequencer ordering policy (L2)', 'UNKNOWN', 'Recorded ordering policy per rollup from official documentation'),
  E('Owner protection checklist', 'NO_DATA', 'Slippage bound set by the owner, fresh quote at handoff, venue interface signing — recorded per preparation, never auto-applied'),
];

/* ---------- simulator path comparison ---------- */

export interface SimulationPathRow {
  id: string;
  title: string;
  amount: number | 'UNKNOWN';
  currency: string;
  networkId: string;
  majorActivityId: string;
  strategyId: string;
  /** Measured from the record itself. */
  unknownCount: number;
  unknownCosts: string[];
  expectedOutcome: 'UNKNOWN';
  accountingScope: 'SIMULATION_ONLY';
}

export interface SimulationComparison {
  rows: SimulationPathRow[];
  /** Fields identical across every compared path. */
  shared: string[];
  /** Fields that differ — the only honest basis of comparison. */
  divergent: string[];
  verdict: 'NOT_RANKABLE_BY_OUTCOME';
  note: string;
}

/** Compare recorded simulation paths by their recorded inputs
 *  and unknowns ONLY. Expected outcome is UNKNOWN on every
 *  path, so no path is ranked, scored, or recommended here. */
export function compareSimulationPaths(records: SimulationRecordLike[]): SimulationComparison {
  const rows: SimulationPathRow[] = records.map((r) => ({
    id: r.id,
    title: r.inputs.title,
    amount: r.inputs.amount,
    currency: r.inputs.currency,
    networkId: r.inputs.networkRef.networkId,
    majorActivityId: r.inputs.majorActivityId,
    strategyId: r.inputs.strategyId,
    unknownCount: r.unknowns.length,
    unknownCosts: [...r.unknownCosts],
    expectedOutcome: 'UNKNOWN' as const,
    accountingScope: 'SIMULATION_ONLY' as const,
  }));
  const fields: Array<[string, (r: SimulationPathRow) => string]> = [
    ['amount', (r) => String(r.amount)],
    ['currency', (r) => r.currency],
    ['network', (r) => r.networkId],
    ['major activity', (r) => r.majorActivityId],
    ['strategy', (r) => r.strategyId],
    ['unknown count', (r) => String(r.unknownCount)],
  ];
  const shared: string[] = [];
  const divergent: string[] = [];
  if (rows.length > 1) {
    for (const [label, get] of fields) {
      (new Set(rows.map(get)).size === 1 ? shared : divergent).push(label);
    }
  }
  return {
    rows,
    shared,
    divergent,
    verdict: 'NOT_RANKABLE_BY_OUTCOME',
    note: rows.length === 0
      ? 'NO_DATA — no simulation records on this device yet. Run Simulate on an opportunity record; paths are never invented to fill the comparison.'
      : 'Paths compare by recorded inputs and recorded unknowns only. Expected outcome is UNKNOWN on every path (prices and costs unrecorded, numeric return fields forbidden), so no path ranks above another here. SIMULATION_ONLY — nothing executed.',
  };
}

/* ---------- per-token surface ---------- */

export interface PerTokenSurface {
  symbol: string;
  subclass: string;
  tiers: number[];
  families: string[];
  /** Catalogued contract, or null = CONTRACT UNKNOWN. */
  contract: UniverseAssetLike['contract'];
  contractState: 'CATALOGUED' | 'CONTRACT UNKNOWN';
  truthState: 'UNVERIFIED';
  priceState: 'NO_DATA';
  tokenomics: EvidenceRow[];
  treasury: EvidenceRow[];
  mev: EvidenceRow[];
  dependencies: DependencyNode[];
  cascades: CascadePath[];
  note: string;
}

export function perTokenSymbols(universe: UniverseAssetLike[]): string[] {
  return universe.map((a) => a.symbol);
}

/** One token, everything recorded about it and nothing else.
 *  Unknown symbol returns null — never a fabricated record. */
export function perTokenSurface(
  symbol: string, universe: UniverseAssetLike[],
): PerTokenSurface | null {
  const asset = universe.find(
    (a) => a.symbol.toLowerCase() === symbol.trim().toLowerCase(),
  );
  if (!asset) return null;
  const stable = asset.subclass === 'STABLECOIN';
  const wrapped = asset.subclass === 'WRAPPED_ASSET';
  const nodeIds = stable
    ? ['stablecoin', 'network', 'liquidity', 'custody']
    : wrapped
      ? ['bridge', 'network', 'liquidity', 'custody']
      : ['network', 'contract', 'liquidity', 'governance', 'custody'];
  return {
    symbol: asset.symbol,
    subclass: asset.subclass,
    tiers: asset.tiers,
    families: asset.families,
    contract: asset.contract,
    contractState: asset.contract ? 'CATALOGUED' : 'CONTRACT UNKNOWN',
    truthState: 'UNVERIFIED',
    priceState: 'NO_DATA',
    tokenomics: TOKENOMICS_ROWS,
    treasury: TREASURY_ROWS,
    mev: MEV_ROWS,
    dependencies: DEPENDENCY_NODES.filter((n) => nodeIds.includes(n.id)),
    cascades: CASCADE_PATHS.filter((c) =>
      stable
        ? ['depeg-cascade', 'liquidity-cascade', 'custody-cascade'].includes(c.id)
        : wrapped
          ? ['bridge-cascade', 'liquidity-cascade', 'custody-cascade'].includes(c.id)
          : ['contract-cascade', 'governance-cascade', 'liquidity-cascade', 'custody-cascade'].includes(c.id)),
    note: asset.contract
      ? 'Contract is catalogued with its network; the record stays UNVERIFIED until external evidence promotes it. Price is NO_DATA on this surface — live prices read in DEX and CEX World, never copied here.'
      : 'CONTRACT UNKNOWN — no catalogued contract for this symbol; its contract is a discovery task, never a guess from the symbol. Price is NO_DATA on this surface.',
  };
}

/* ---------- honesty guard ---------- */

export function queuedIntelligenceViolations(universe: UniverseAssetLike[]): string[] {
  const bad: string[] = [];
  const nodeIds = new Set(DEPENDENCY_NODES.map((n) => n.id));
  if (nodeIds.size !== DEPENDENCY_NODES.length) bad.push('duplicate-node');
  for (const n of DEPENDENCY_NODES) {
    if (n.state !== 'UNMEASURED') bad.push(`${n.id}:state`);
    for (const d of n.dependsOn) if (!nodeIds.has(d)) bad.push(`${n.id}:dangling:${d}`);
    if (cascadeReach(n.id).includes(n.id)) bad.push(`${n.id}:cycle`);
  }
  for (const c of CASCADE_PATHS) {
    if (c.state !== 'UNMEASURED' || c.steps.length < 2) bad.push(`${c.id}:incomplete`);
  }
  for (const rows of [TOKENOMICS_ROWS, TREASURY_ROWS, MEV_ROWS]) {
    if (rows.some((r) => !['UNKNOWN', 'NOT_CONNECTED', 'NO_DATA'].includes(r.state)))
      bad.push('evidence-state-vocab');
    if (rows.some((r) => !r.evidenceNeeded.trim())) bad.push('evidence-needed-empty');
  }
  const cmp = compareSimulationPaths([]);
  if (cmp.verdict !== 'NOT_RANKABLE_BY_OUTCOME' || cmp.rows.length !== 0)
    bad.push('comparison-empty');
  if (perTokenSurface('NOT-A-REAL-SYMBOL-XYZ', universe) !== null) bad.push('per-token-fabricated');
  const sample = perTokenSurface(perTokenSymbols(universe)[0], universe);
  if (!sample || sample.truthState !== 'UNVERIFIED' || sample.priceState !== 'NO_DATA')
    bad.push('per-token-honesty');
  const text = JSON.stringify({ DEPENDENCY_NODES, CASCADE_PATHS, TOKENOMICS_ROWS, TREASURY_ROWS, MEV_ROWS });
  if (/guaranteed|win ?rate|confidence score|risk score|risk grade|expected return|probability of/i.test(text))
    bad.push('claim-text');
  return bad;
}
