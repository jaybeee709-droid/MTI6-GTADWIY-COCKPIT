/* money-radar-types.ts — radar vocabulary, signal/baseline
 * records, storage keys and pure helpers (poolKeyOf, slug,
 * primaryTypeFor). The module documentation comment from the
 * original file heads this file. Storage, signal minting and
 * the scan live in money-radar-signals.ts /
 * money-radar-scan.ts; read-side views in
 * money-radar-candidates.ts. The public API is re-exported
 * by the money-radar.ts barrel.
 */
/**
 * Money Radar — the Opportunity Intelligence layer (owner spec,
 * 2026-11-24; goal files/MONEY-RADAR-SPEC-2026-11-24.md).
 *
 * The permanent separation:
 *   World Engine answers "What exists?"
 *   Money Radar answers "What's happening?"
 *   STAR answers "What should Daniel look at next?"
 *   Daniel decides what becomes action.
 *
 * Money Radar observes, detects, ranks, explains, and surfaces.
 * It never executes trades, moves funds, or makes decisions, and
 * it never writes canonical truth: its outputs are SIGNALS
 * (evidence-bearing observations), opportunity CANDIDATES in the
 * owner's opportunity store (born DISCOVERED / UNVERIFIED, no
 * return figures — the platform rule), and role-routed WORK
 * ORDERS in the Bot Work Queue for the Tribe principals and
 * their workers.
 *
 * Signals are computed only from governed observations the
 * platform actually makes. First source: DefiLlama Yields
 * watched pools, compared scan-over-scan against the stored
 * baseline snapshot — a change is claimed only when two real
 * observations differ. Radar categories without a connected
 * source read NO_DATA. Scoring uses evidence dimensions only
 * (freshness, evidenceCount, sourceCount, support status) —
 * never a confidence percentage.
 */
export const RADAR_TYPES = [
  'Yield',
  'Liquidity',
  'Staking',
  'Restaking',
  'Lending',
  'Borrowing',
  'Governance',
  'Bribe',
  'Points',
  'Campaign',
  'Airdrop',
  'DePIN',
  'AI',
  'Mining',
  'Validator',
  'Bridge',
  'Arbitrage Candidate',
  'Treasury',
  'RWA',
] as const;
export type RadarType = (typeof RADAR_TYPES)[number];

export type RadarBoardState = 'NEW' | 'HOT' | 'GROWING' | 'DECLINING' | 'STALE' | 'EXPIRED';
export const RADAR_BOARD_STATES: RadarBoardState[] = ['NEW', 'HOT', 'GROWING', 'DECLINING', 'STALE', 'EXPIRED'];

export interface MoneySignal {
  id: string;
  signalType: string;
  source: string;
  entity: string;
  asset: string | null;
  protocol: string | null;
  network: string | null;
  poolKey: string | null;
  /** An opportunity type from the owner's 19-type vocabulary, or
   * 'Market' (price movement) / 'Discovery' (new protocol) for
   * signals that feed the radar without naming an opportunity
   * type of their own. */
  radarType: RadarType | 'Market' | 'Discovery';
  boardState: RadarBoardState;
  observedAt: number;
  evidence: string[];
  evidenceCount: number;
  sourceCount: number;
  supportStatus: 'OBSERVED' | 'SUPPORTED' | 'STRONGLY SUPPORTED';
  freshness: 'CURRENT' | 'STALE' | 'UNKNOWN';
}

/* Radar category coverage — honest source state per category.
 * ACTIVE means a governed source feeds it today; NO_DATA means
 * no connected source yet, so the radar reports nothing rather
 * than inventing activity. */
export const RADAR_CATEGORY_STATES: { name: string; state: 'ACTIVE' | 'NO_DATA'; note: string }[] = [
  { name: 'Market Prices', state: 'ACTIVE', note: 'BTC/ETH/SOL governed price chains — source-reported 24h move signals' },
  { name: 'DEX Volume', state: 'ACTIVE', note: 'DefiLlama DEX overview — 24h volume vs the prior day for DEXes ≥ $1M, baseline-guarded' },
  { name: 'Protocol Fees', state: 'ACTIVE', note: 'DefiLlama fees overview — protocol 24h fees vs the prior day for protocols ≥ $100K, baseline-guarded; protocol revenue, never platform earnings' },
  { name: 'Protocol Discovery', state: 'ACTIVE', note: 'DefiLlama protocol index diffed scan-over-scan — new protocols surface as signals' },
  { name: 'Yield', state: 'ACTIVE', note: 'DefiLlama Yields watched pools' },
  { name: 'Liquidity', state: 'ACTIVE', note: 'Curve / Uniswap watched pools in the yields feed' },
  { name: 'Lending', state: 'ACTIVE', note: 'Aave / Compound / Kamino watched pools' },
  { name: 'Staking', state: 'ACTIVE', note: 'Lido watched pools' },
  { name: 'Restaking', state: 'NO_DATA', note: 'EigenLayer and Babylon are absent from the yields source' },
  { name: 'Governance', state: 'ACTIVE', note: 'Snapshot GraphQL — new proposals across 8 API-verified watched spaces' },
  { name: 'Airdrop / Points / Campaign', state: 'NO_DATA', note: 'no incentive source connected' },
  { name: 'DePIN / AI / RWA', state: 'NO_DATA', note: 'no category source connected' },
  { name: 'Bridge / Arbitrage / Treasury', state: 'NO_DATA', note: 'no flow source connected — the Swap Desk shows a live Across bridge fee for the $50 USDC Ethereum → Base leg' },
  { name: 'Stablecoins', state: 'ACTIVE', note: 'DefiLlama Stablecoins — peg drift ≥ 0.5% mints a signal (v221)' },
  { name: 'Derivatives / Perp Funding', state: 'ACTIVE', note: 'Hyperliquid — funding ≥ 0.05% per 8h mints a signal (v221)' },
  { name: 'Fixed Yield', state: 'ACTIVE', note: 'Pendle — implied APY ≥ 10% on Base + Ethereum mints a signal (v221)' },
];

export const BASELINE_KEY = 'mti6_money_radar_baseline_v1';
export const SIGNALS_KEY = 'mti6_money_radar_signals_v1';
/* Scan lifecycle history (Dec 4, 2026 build) — see
 * RadarScanHistoryEntry in money-radar-types.ts. */
export const SCAN_HISTORY_KEY = 'mti6_money_radar_scan_history_v1';
export const MAX_SCAN_HISTORY = 20;
export const OPP_KEY = 'mti6_opportunities_v1';
export const MAX_SIGNALS = 300;
export const MAX_DISPATCH_PER_SCAN = 6;

export interface PoolObs {
  key: string;
  project: string;
  symbol: string;
  chain: string;
  tvlUsd: number;
  apy: number;
  /** Source-reported 24h volume (v199); optional because
   * baselines written before v199 do not carry it. */
  volumeUsd1d?: number | null;
}

export interface RadarBaseline {
  observedAt: number;
  source: string | null;
  status: string;
  pools: PoolObs[];
  /** Last price observation per symbol (v194) — a price signal
   * mints only when the source-reported 24h change itself moved
   * by a full point since the baseline, so re-scans stay quiet. */
  prices?: Record<string, { price: number; change24h: number | null }>;
  /** Protocol index slug set (v194). The first scan records it
   * silently — a baseline, not thousands of false discoveries;
   * later scans diff against it. */
  protocolSlugs?: string[];
  /** Seen Snapshot proposal ids (v195) — same baseline law:
   * the first scan records them silently; later scans diff. */
  governanceIds?: string[];
  /** Last recorded DEX-volume change per slug (v207) — the
   * baseline guard for the DEX overview: a signal mints only
   * when the reported day-over-day move itself shifted by 5+
   * points since the baseline, so re-scans stay quiet. */
  dexVolumes?: Record<string, number>;
  /** Last recorded protocol-fees change per slug (v208) —
   * the same baseline guard as dexVolumes. */
  protocolFees?: Record<string, number>;
  /** Last recorded stablecoin peg drift per symbol (v221) —
   * a signal mints only when the drift moved 0.25+ points
   * since the baseline, so re-scans stay quiet. */
  stablecoinDrift?: Record<string, number>;
  /** Last recorded perp funding per coin, % per 8h (v221) —
   * same guard: a signal mints only when funding moved
   * 0.02+ points since the baseline. */
  perpFunding?: Record<string, number>;
  /** Last recorded Pendle implied APY per market address,
   * % (v221) — a signal mints only when the APY moved 1+
   * point since the baseline or the market is new. */
  pendleApy?: Record<string, number>;
}

export const poolKeyOf = (p: { project: string; symbol: string; chain: string }): string =>
  `${p.project}|${p.symbol}|${p.chain}`.toLowerCase();

export const slug = (s: string): string =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 56) || 'signal';

export function primaryTypeFor(project: string): RadarType {
  switch (project) {
    case 'aave-v3':
    case 'aave-v2':
    case 'compound-v3':
    case 'kamino':
      return 'Lending';
    case 'lido':
      return 'Staking';
    case 'curve-dex':
    case 'uniswap-v3':
      return 'Liquidity';
    default:
      return 'Yield';
  }
}

export interface RadarDispatch {
  title: string;
  role: string;
  principalName: string;
}

export interface RadarScanResult {
  status: string;
  source: string | null;
  fetchedAt: number | null;
  poolsObserved: number;
  baselineWasEmpty: boolean;
  signals: MoneySignal[];
  candidatesCreated: number;
  candidatesExisting: number;
  dispatched: RadarDispatch[];
}

/* One recorded scan (Money Radar + Opportunity dashboard build,
 * Dec 4, 2026): scan lifecycle history, not logs. Appended by
 * runMoneyRadarScan for every scan that runs — including a scan
 * whose feed answers NO DATA (recorded with outcome NO DATA and
 * the reason, never carrying forward the previous scan's numbers).
 * REBASELINE entries record an owner re-baseline with its reason.
 * History ≠ logs: diagnostics stay in Operations. */
export interface RadarScanHistoryEntry {
  kind: 'SCAN' | 'REBASELINE';
  at: number;
  status: string;
  source: string | null;
  poolsObserved: number;
  newSignals: number;
  totalSignals: number;
  candidatesCreated: number;
  candidatesExisting: number;
  dispatched: number;
  reason: string | null;
  by: string;
}

export interface RadarSummary {
  totalSignals: number;
  byBoard: Record<RadarBoardState, number>;
  latest: MoneySignal[];
  lastScanAt: number | null;
  poolsTracked: number;
  radarCandidates: number;
  dispatchedOpen: number;
  assetRadar: { asset: string; protocols: string[]; networks: string[]; pools: number; opportunities: number }[];
  protocolRadar: { protocol: string; pools: number; watchedTvlUsd: number; signals: number }[];
}

/* Radar candidates for the D6 dry-run executor (v219): the
 * opportunity-store records carrying a radar object, newest
 * evidence first. The executor evaluates these and only these
 * — a candidate is a record with provenance, never a trade. */
export interface RadarCandidate {
  id: string;
  asset: string;
  boardState: string;
  signalIds: string[];
  evidenceCount: number;
  freshness: string;
}

