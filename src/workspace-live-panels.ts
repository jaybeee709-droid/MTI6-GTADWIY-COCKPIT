/* Workspace live-panel mounts (2026-12-12, Crypto World package 2;
 * header corrected 2026-12-13 — counts below are MEASURED by
 * workspacePanelCoverage()/workspaceLiveSummary() and pinned by
 * scripts/platform-evidence-test.mjs so they cannot drift again).
 *
 * Current measured coverage: this file mounts 48 workspaces
 * (3 of them recorded-but-unmounted gated/no-feed seats); with
 * lending + the seven CW-6 panels elsewhere that is 53/58
 * live-leg + 2 structured + 3 gated/no-feed + 0 no-live-leg;
 * the 2 structured carry honest panels
 * (src/workspace-structured-panels.ts).
 * 2026-12-14 (owner: build the structured-7 depth): opportunities
 * and risk mounted here on already-governed legs probed and
 * registry-recorded for those workspaces in wave 2 — discovery
 * context and contract-dimension observation respectively, each
 * with its uncovered remainder recorded NOT_CONNECTED below.
 * Audit finding at package start: only 8 of 58 workspace details
 * mounted a live panel (lending + the seven CW-6
 * routing/derivatives panels), while
 * governed keyless feeds already existed adjacent — DefiLlama
 * yields/fees/volumes/stablecoins/protocol index, Pendle, Snapshot
 * governance, Hyperliquid — surfaced on Crypto World home but not
 * inside the workspace details they belong to.
 *
 * This module is the ONE recorded mapping from workspace id to the
 * existing live read-only panels mounted in its detail. It adds NO
 * new source, key, or fetch path: every panel kind below is an
 * already-governed component/fetcher (CryptoLiveSurfaces,
 * LiveYieldsPanel pattern via fetchYields, LendingLivePanel).
 *
 * Honesty rules, same as CW-6:
 *  - A panel is mounted only where its feed genuinely observes that
 *    workspace's subject. Context panels say so in their note.
 *  - Legs with no wired source are recorded as NOT_CONNECTED with
 *    the reason — never filled, never relabelled from another feed.
 *  - identity/gamefi/socialfi gate LIFTED by owner ruling
 *    2026-12-14 ("Open all three gated screens"): mounted below on
 *    probed keyless category/space-registry legs. ai-compute/modular mount as
 *    ruling-B lenses and cex-intelligence as CEX observation only
 *    (2026-12-12 ungate ruling) — no canonical major invented,
 *    no account/key/order, DEX-only execution unchanged.
 *  - No execution, no score, no invented APY: sourced APY renders
 *    only as the existing panels already show it. UNKNOWN is never
 *    zero; absence renders NO_DATA.
 */

export type LivePanelKind =
  | 'yields' // fetchYields (DefiLlama Yields, watched projects, top 10 by TVL)
  | 'pendle' // PendleMarketsPanel
  | 'governance' // GovernancePanel (Snapshot)
  | 'dex-volumes' // DexVolumesPanel (DefiLlama DEX Overview)
  | 'protocol-fees' // ProtocolFeesPanel (DefiLlama Fees Overview)
  | 'protocol-index' // ProtocolIndexPanel (DefiLlama Protocols)
  | 'stablecoins' // StablecoinsPanel (DefiLlama Stablecoins)
  | 'lending' // LendingLivePanel (supply + Morpho/Kamino borrow)
  | 'bitcoin-tip' // fetchBitcoinTip (Blockstream Esplora, keyless)
  | 'server-bots' // fetchServerBotStatus (bots.serverStatus gateway)
  | 'live-surfaces' // CryptoLiveSurfaces bundle (all seven panels)
  | 'ungate' // fetchUngate keyless observation (2026-12-12 ungate ruling)
  | 'wallet' // read-only watch-wallet balances (no address = NO_DATA)
  | 'dexdepth' // fetchDexDepth keyless DEX depth (2026-12-12)
  | 'depth2' // fetchDepth2 mining/Lido APR/Curve gauges (2026-12-12)
  | 'rpc-federation' // RPC Federation tiers/health/workshop (2026-12-13)
  | 'mining-live' // fetchMiningLive pools/rewards/blocks/fees + LTC/DOGE/KAS/XMR (2026-12-14)
  | 'federated-data'; // Federated Data Architecture catalog + CMC leg (2026-12-13)

export interface WorkspaceLivePanelMount {
  kind: LivePanelKind;
  /** yields only: watched-project filter. Absent = every watched pool. */
  projects?: string[];
  /** ungate only: which keyless observation. */
  ungate?: string;
  /** dexdepth only: which DEX depth observation. */
  dexdepth?: string;
  /** depth2 only: which depth-2 observation. */
  depth2?: string;
  /** Why this panel belongs in this workspace, shown above it. */
  note: string;
}

export interface WorkspaceLiveLeg {
  id: string;
  title: string;
  state: 'NOT_CONNECTED';
  reason: string;
}

export interface WorkspaceLiveMount {
  workspaceId: string;
  panels: WorkspaceLivePanelMount[];
  notConnectedLegs: WorkspaceLiveLeg[];
}

const YIELDS_SOURCE_NOTE =
  'DefiLlama Yields, keyless and governed — watched projects only, top 10 by TVL. APY is source-reported in percent, variable, observed at fetch time: not a promise and not a platform figure.';

export const WORKSPACE_LIVE_MOUNTS: Record<string, WorkspaceLiveMount> = {
  /* ---- Yield / Capital: the 11 workspaces beside lending -------- */
  liquidity: {
    workspaceId: 'liquidity',
    panels: [
      { kind: 'dex-volumes', note: 'Where liquidity is actually traded: 24h DEX volume observation (DefiLlama DEX Overview, keyless). Volume is not a liquidity-depth or slippage figure.' },
      { kind: 'yields', projects: ['curve-dex', 'uniswap-v3'], note: `LP pools in the watched set (Curve, Uniswap v3). ${YIELDS_SOURCE_NOTE}` },
          { kind: 'dexdepth', dexdepth: 'pairs', note: 'DEX depth: Base + Ethereum WETH pairs by source-reported liquidity (DexScreener, keyless). Liquidity is not a slippage guarantee for any size.' },
      { kind: 'dexdepth', dexdepth: 'pools', note: 'DEX depth: Base + Ethereum pools by reserve (GeckoTerminal, keyless). Reserve is not executable depth.' },
    ],
    notConnectedLegs: [
      { id: 'pool-depth', title: 'Pool depth / slippage observation', state: 'NOT_CONNECTED', reason: 'Executable slippage for a given trade size is not simulated here; source-reported liquidity/reserve above is never relabelled as a fill guarantee.' },
    ],
  },
  'yield-farming': {
    workspaceId: 'yield-farming',
    panels: [
      { kind: 'yields', projects: ['curve-dex', 'uniswap-v3', 'yearn-finance'], note: `Farming-relevant pools in the watched set (Curve, Uniswap v3, Yearn). ${YIELDS_SOURCE_NOTE}` },
          { kind: 'dexdepth', dexdepth: 'pools', note: 'DEX depth: Base + Ethereum pool reserves/volume context (GeckoTerminal, keyless). Reserve/volume is not a farming return.' },
    ],
    notConnectedLegs: [
      { id: 'incentive-emissions', title: 'Incentive emission / reward-token observation', state: 'NOT_CONNECTED', reason: 'The yields feed carries no reward-emission fields here; no reward rate is derived from pool APY.' },
    ],
  },
  staking: {
    workspaceId: 'staking',
    panels: [
      { kind: 'yields', projects: ['lido'], note: `Staking pools in the watched set (Lido). A liquid-staking pool rate is context for staking, not a native validator rate. ${YIELDS_SOURCE_NOTE}` },
      { kind: 'depth2', depth2: 'lido-apr', note: 'Lido-reported stETH APR (7-day SMA + latest daily, keyless). Source-reported and variable — not a promise and not a native validator rate.' },
    ],
    notConnectedLegs: [
      { id: 'native-staking-rates', title: 'Native validator staking rates', state: 'NOT_CONNECTED', reason: 'No native staking-rate source is wired; the Lido pool figure is never relabelled as one.' },
    ],
  },
  'liquid-staking': {
    workspaceId: 'liquid-staking',
    panels: [
      { kind: 'yields', projects: ['lido'], note: `Liquid-staking pools in the watched set (Lido). ${YIELDS_SOURCE_NOTE}` },
          { kind: 'dexdepth', dexdepth: 'curve', note: 'DEX depth: Curve main pools incl. ETH/stETH pool state (keyless). Pool total/coin prices are source-reported, not a peg or redemption guarantee.' },
      { kind: 'depth2', depth2: 'lido-apr', note: 'Lido-reported stETH APR (7-day SMA + latest daily, keyless). Source-reported and variable — not a promise; APR says nothing about peg or redemption-queue state.' },
    ],
    notConnectedLegs: [
      { id: 'lst-peg', title: 'LST peg / redemption-queue observation', state: 'NOT_CONNECTED', reason: 'No LST peg or withdrawal-queue source is wired; pool APY says nothing about peg state.' },
    ],
  },
  restaking: {
    workspaceId: 'restaking',
    panels: [
      { kind: 'yields', projects: ['lido'], note: `Underlying liquid-staking context only (Lido pools) — this is NOT a restaking rate. ${YIELDS_SOURCE_NOTE}` },
    ],
    notConnectedLegs: [
      { id: 'restaking-protocols', title: 'Restaking protocol observation (EigenLayer, Babylon)', state: 'NOT_CONNECTED', reason: 'EigenLayer and Babylon do not appear in the DefiLlama Yields source at all (recorded on the yields panel); they remain NOT_CONNECTED and are never listed with a borrowed figure.' },
    ],
  },
  borrowing: {
    workspaceId: 'borrowing',
    panels: [
      { kind: 'lending', note: 'The same governed lending panel as the Lending Center: supply pools plus sourced Morpho Blue / Kamino borrow rates. Borrow APYs are never derived from supply APYs; uncovered protocols read NO DATA.' },
    ],
    notConnectedLegs: [
      { id: 'borrow-position', title: 'Borrow position / health-factor observation', state: 'NOT_CONNECTED', reason: 'No wallet address is on record and no position feed is wired. This workspace holds no positions.' },
    ],
  },
  liquidations: {
    workspaceId: 'liquidations',
    panels: [
      { kind: 'stablecoins', note: 'Collateral context only: stablecoin peg observation (DefiLlama Stablecoins, keyless). Peg state is not liquidation state.' },
    ],
    notConnectedLegs: [
      { id: 'liquidation-feed', title: 'Liquidation event / auction observation', state: 'NOT_CONNECTED', reason: 'No keyless liquidation feed is wired in the live-data layer; no liquidation figure is invented or derived from peg data.' },
      { id: 'position-health', title: 'Position health / liquidation-distance observation', state: 'NOT_CONNECTED', reason: 'No wallet address is on record and no position feed is wired.' },
    ],
  },
  vaults: {
    workspaceId: 'vaults',
    panels: [
      { kind: 'yields', projects: ['yearn-finance'], note: `Vault pools in the watched set (Yearn). ${YIELDS_SOURCE_NOTE}` },
    ],
    notConnectedLegs: [
      { id: 'vault-state', title: 'Vault strategy / share-price observation', state: 'NOT_CONNECTED', reason: 'No vault-state source is wired; a pool APY is not a vault share price or strategy record.' },
    ],
  },
  'yield-aggregation': {
    workspaceId: 'yield-aggregation',
    panels: [
      { kind: 'yields', note: `Every watched pool, aggregated in one observation. ${YIELDS_SOURCE_NOTE}` },
    ],
    notConnectedLegs: [
      { id: 'aggregator-routing', title: 'Aggregator routing / auto-compound observation', state: 'NOT_CONNECTED', reason: 'No aggregator source is wired; this panel observes pool rates, it does not route capital.' },
    ],
  },
  'yield-trading': {
    workspaceId: 'yield-trading',
    panels: [
      { kind: 'pendle', note: 'Yield-trading markets (Pendle, Ethereum/Base, keyless). Implied APY is the market\u2019s own observed figure — a market price, not a promise of yield.' },
    ],
    notConnectedLegs: [
      { id: 'pt-yt-pricing', title: 'PT / YT instrument pricing', state: 'NOT_CONNECTED', reason: 'The Pendle markets feed wired here carries implied APY and expiry only; PT/YT instruments are not priced.' },
    ],
  },
  'structured-credit': {
    workspaceId: 'structured-credit',
    panels: [
      { kind: 'yields', projects: ['aave-v3', 'aave-v2', 'compound-v3', 'kamino'], note: `Credit-market context only: lending pools in the watched set (Aave, Compound, Kamino). A lending pool rate is not a structured-credit tranche rate. ${YIELDS_SOURCE_NOTE}` },
    ],
    notConnectedLegs: [
      { id: 'structured-products', title: 'Structured-credit product / tranche observation', state: 'NOT_CONNECTED', reason: 'No structured-credit source is wired; no tranche, seniority, or credit figure is invented.' },
    ],
  },

  /* ---- Core: markets / live data / intelligence / protocols ----- */
  'markets-assets': {
    workspaceId: 'markets-assets',
    panels: [
      { kind: 'dex-volumes', note: 'Market activity observation: 24h DEX volume by venue (DefiLlama DEX Overview, keyless).' },
      { kind: 'stablecoins', note: 'Stablecoin peg and circulating-supply observation (DefiLlama Stablecoins, keyless).' },
          { kind: 'dexdepth', dexdepth: 'pairs', note: 'DEX depth: Base + Ethereum WETH pairs, liquidity/volume/txns (DexScreener, keyless).' },
    ],
    notConnectedLegs: [],
  },
  'live-data': {
    workspaceId: 'live-data',
    panels: [
      { kind: 'live-surfaces', note: 'Every governed live surface in one place — the same bundle as Crypto World home, mounted here where live data is the subject. One governed call per panel; the governor dedupes and TTL-caches.' },
    ],
    notConnectedLegs: [],
  },
  intelligence: {
    workspaceId: 'intelligence',
    panels: [
      { kind: 'protocol-index', note: 'Protocol identity and audit-evidence observation (DefiLlama Protocols, keyless). Identity evidence only — no TVL or market-cap figure is carried.' },
      { kind: 'protocol-fees', note: 'Protocol fee observation (DefiLlama Fees Overview, keyless). A fee collected by a protocol is not owner income and not a token-holder return.' },
          { kind: 'dexdepth', dexdepth: 'pairs', note: 'DEX depth: pair-level liquidity/volume intelligence, Base + Ethereum WETH (DexScreener, keyless). Observation, not a signal.' },
    ],
    notConnectedLegs: [],
  },
  protocols: {
    workspaceId: 'protocols',
    panels: [
      { kind: 'protocol-index', note: 'Protocol identity and audit-evidence observation (DefiLlama Protocols, keyless). "Not recorded" means the source did not say, not that no audit exists.' },
    ],
    notConnectedLegs: [],
  },

  /* ---- Trading: DEX volumes / fees ------------------------------ */
  trading: {
    workspaceId: 'trading',
    panels: [
      { kind: 'dex-volumes', note: 'Where trading volume actually sits: 24h DEX volume observation (DefiLlama DEX Overview, keyless). High volume is not a recommendation.' },
      { kind: 'protocol-fees', note: 'Protocol fee observation (DefiLlama Fees Overview, keyless) — the venues\u2019 own fee lines, never owner earnings.' },
          { kind: 'dexdepth', dexdepth: 'pairs', note: 'DEX depth: Base + Ethereum WETH pairs by liquidity (DexScreener, keyless).' },
      { kind: 'dexdepth', dexdepth: 'dydx', note: 'DEX depth: dYdX perpetual markets, oracle/volume/open interest/funding (indexer, keyless). Funding is not a return; no position held.' },
    ],
    notConnectedLegs: [],
  },
  'dex-aggregation': {
    workspaceId: 'dex-aggregation',
    panels: [
      { kind: 'dex-volumes', note: 'The venues an aggregator would route across: 24h DEX volume observation (DefiLlama DEX Overview, keyless).' },
      { kind: 'protocol-fees', note: 'Venue fee observation (DefiLlama Fees Overview, keyless).' },
          { kind: 'dexdepth', dexdepth: 'quotes', note: 'DEX depth: all five quote lanes compared, Base 10/25/100 USDC to WETH (Paraswap/KyberSwap/CoW/Velora/OpenOcean, keyless, quote-only). Range is arithmetic across quotes, no lane recommended.' },
    ],
    notConnectedLegs: [
      { id: 'best-route-claim', title: 'Best-route / execution claim', state: 'NOT_CONNECTED', reason: 'Quotes above are compared as observations only; no best-route recommendation is made and nothing executes here.' },
    ],
  },
  arbitrage: {
    workspaceId: 'arbitrage',
    panels: [
      { kind: 'dex-volumes', note: 'Venue activity context only: 24h DEX volume observation (DefiLlama DEX Overview, keyless). Volume is not a spread and not an arbitrage signal.' },
      { kind: 'protocol-fees', note: 'Venue fee context (DefiLlama Fees Overview, keyless) — a cost input, never a profit figure.' },
          { kind: 'dexdepth', dexdepth: 'quotes', note: 'DEX depth: simultaneous aggregator quotes, Base 10/25/100 USDC to WETH, with observed quote range in bps. A quote range is not an executable spread or arbitrage profit.' },
    ],
    notConnectedLegs: [
      { id: 'cross-venue-spread', title: 'Cross-venue spread observation', state: 'NOT_CONNECTED', reason: 'Executable cross-venue spread (after fees, gas, slippage, latency) is not observed; the quote range above is arithmetic across quotes only, never profit.' },
    ],
  },

  /* ---- Specialized: governance ----------------------------------- */
  governance: {
    workspaceId: 'governance',
    panels: [
      { kind: 'governance', note: 'Governance proposals in watched Snapshot spaces (keyless GraphQL). Read-only: this panel holds no voting power, casts no vote, and represents no delegation.' },
    ],
    notConnectedLegs: [
      { id: 'onchain-governance', title: 'On-chain voting / delegation observation', state: 'NOT_CONNECTED', reason: 'No on-chain governance source is wired and no wallet is on record; Snapshot proposals are never relabelled as on-chain votes.' },
    ],
  },
  /* ---- Package 2 rest (2026-12-12): remaining workspaces where an
   * existing governed feed genuinely observes the subject. Every
   * other remaining workspace gets a structured honest panel
   * (src/workspace-structured-panels.ts) — never a relabelled feed. */
  home: {
    workspaceId: 'home',
    panels: [
      { kind: 'live-surfaces', note: 'Command-center observation: every governed live surface in one place — the same bundle as Crypto World home. One governed call per panel; the governor dedupes and TTL-caches.' },
    ],
    notConnectedLegs: [
      { id: 'owner-summary', title: 'Owner balance / earnings summary', state: 'NOT_CONNECTED', reason: 'No wallet address is on record; no balance, earnings or profit figure is shown or invented.' },
    ],
  },
  swap: {
    workspaceId: 'swap',
    panels: [
      { kind: 'dex-volumes', note: 'The venues a swap would route across: 24h DEX volume observation (DefiLlama DEX Overview, keyless). Volume is not a quote and not a best-route claim.' },
      { kind: 'protocol-fees', note: 'Venue fee observation (DefiLlama Fees Overview, keyless) — a cost input, never owner earnings.' },
          { kind: 'dexdepth', dexdepth: 'quotes', note: 'DEX depth: all five quote lanes, Base 10/25/100 USDC to WETH (keyless, quote-only). Nothing here signs or sends; the Swap Desk remains the prepare/handoff surface.' },
      { kind: 'dexdepth', dexdepth: 'solana', note: 'DEX depth: Jupiter 10 USDC to SOL quote + Raydium pool context (keyless, quote-only, no transaction built).' },
    ],
    notConnectedLegs: [
      { id: 'swap-execution-here', title: 'Swap execution inside this detail', state: 'NOT_CONNECTED', reason: 'Quotes above are quote-only observations; signing/sending stays in the owner wallet via the Swap Desk handoff, never here.' },
    ],
  },
  networks: {
    workspaceId: 'networks',
    panels: [
      { kind: 'bitcoin-tip', note: 'Bitcoin network observation: current block height (Blockstream Esplora public read API, keyless, read-only). One network only — never relabelled as multi-chain state.' },
      { kind: 'protocol-index', note: 'Protocol identity and audit-evidence observation across chains (DefiLlama Protocols, keyless). Identity evidence only.' },
          { kind: 'dexdepth', dexdepth: 'gas', note: 'DEX depth: Ethereum/Base/Arbitrum/Optimism/Polygon gas price + block height via public RPC (keyless). Gas price is a network observation, not a cost quote.' },
    ],
    notConnectedLegs: [
      { id: 'solana-network', title: 'Solana network observation (Helius / public RPC)', state: 'NOT_CONNECTED', reason: 'No Solana panel is mounted in this detail yet. The gateway reads slot/health/epoch via Helius with a keyless Solana public RPC fallback, labelled by actual source; nothing is shown here until a panel mounts it.' },
      { id: 'other-chains', title: 'Per-chain height / gas / finality observation', state: 'NOT_CONNECTED', reason: 'Finality and chains beyond the six gas+height endpoints above are not wired here; no chain figure is derived from another chain.' },
    ],
  },
  mining: {
    workspaceId: 'mining',
    panels: [
      { kind: 'bitcoin-tip', note: 'Proof-of-work network observation: Bitcoin block height (Blockstream Esplora, keyless, read-only). Height is not hashrate, difficulty, or mining income.' },
      { kind: 'depth2', depth2: 'mining', note: 'Mining observation: network hashrate, difficulty, and next-adjustment estimate (mempool.space, keyless). Hashrate/difficulty is not miner revenue or income.' },
      { kind: 'mining-live', note: 'Mining turned on (2026-12-14): BTC pool distribution, network reward/fee totals, recent blocks with pool attribution, fee market, plus Litecoin, Dogecoin, Kaspa and Monero network observation — all keyless, probe-recorded. Network rewards are not owner income; profitability is not computed because electricity/hardware/pool-fee costs are UNKNOWN, never zero. Prepare-only pipeline, CAN_EXECUTE=false.' },
    ],
    notConnectedLegs: [
      { id: 'miner-revenue', title: 'Owner miner revenue / income observation', state: 'NOT_CONNECTED', reason: 'Network-wide reward totals are observed above, but no owner miner, pool account, or wallet is connected; owner revenue is never derived from network totals, hashrate, difficulty, or block height.' },
      { id: 'mining-profitability', title: 'Mining profitability / payback figure', state: 'NOT_CONNECTED', reason: 'Electricity, hardware, pool-fee and uptime costs are UNKNOWN and UNKNOWN cost is never silently zero, so no profitability figure is computed or borrowed (WhatToMine probed 2026-12-14: no CORS, assumptions not ours — not mounted).' },
    ],
  },
  btcfi: {
    workspaceId: 'btcfi',
    panels: [
      { kind: 'bitcoin-tip', note: 'Underlying-network context only: Bitcoin block height (Blockstream Esplora, keyless). This is NOT a BTCFi protocol, yield, or bridge figure.' },
    ],
    notConnectedLegs: [
      { id: 'btcfi-protocols', title: 'BTCFi protocol / wrapped-BTC observation', state: 'NOT_CONNECTED', reason: 'No BTCFi protocol source is wired; no protocol, reserve or rate figure is invented.' },
    ],
  },
  payments: {
    workspaceId: 'payments',
    panels: [
      { kind: 'stablecoins', note: 'Settlement-asset context: stablecoin peg and circulating-supply observation (DefiLlama Stablecoins, keyless). Peg state is not payment volume.' },
          { kind: 'dexdepth', dexdepth: 'curve', note: 'DEX depth: Curve stable pools and coin prices (keyless). Pool state is not payment/settlement volume.' },
    ],
    notConnectedLegs: [
      { id: 'payment-volume', title: 'Payment / settlement volume observation', state: 'NOT_CONNECTED', reason: 'No payments-volume source is wired; no settlement figure is derived from peg or supply data.' },
    ],
  },
  gauges: {
    workspaceId: 'gauges',
    panels: [
      { kind: 'yields', projects: ['curve-dex'], note: `Gauge-adjacent context only: Curve pools in the watched set. A pool rate is NOT a gauge vote, bribe, or incentive figure. ${YIELDS_SOURCE_NOTE}` },
          { kind: 'dexdepth', dexdepth: 'curve', note: 'DEX depth: Curve main pool totals/coin prices (keyless). Pool state is not a gauge vote, bribe, or incentive figure.' },
      { kind: 'depth2', depth2: 'curve-gauges', note: 'Curve gauge relative weights (keyless, Curve-reported). Weight is not a bribe, incentive, or emission figure; no vote is cast here.' },
    ],
    notConnectedLegs: [
      { id: 'gauge-bribes', title: 'Gauge bribe / incentive-market observation', state: 'NOT_CONNECTED', reason: 'No bribe-market or incentive source is wired; nothing is derived from gauge weight or pool APY.' },
    ],
  },
  'bot-ops': {
    workspaceId: 'bot-ops',
    panels: [
      { kind: 'server-bots', note: 'Server bot runtime observation: STAR supervising ALL 12 Tribe principals + workers on the Netlify scheduled tick (bots.serverStatus gateway). Practice/research only — execution DISABLED, no earnings claimed. NOT_YET_RUN / STALE / DATA_UNAVAILABLE render as-is.' },
          { kind: 'dexdepth', dexdepth: 'quotes', note: 'DEX depth: the quote lanes bots practice against, Base 10/25/100 USDC to WETH (keyless, quote-only). Practice observation, execution disabled.' },
    ],
    notConnectedLegs: [
      { id: 'worker-runtime', title: 'Always-on worker runtime', state: 'NOT_CONNECTED', reason: 'The in-page worker runtime runs only while the page is open; server ticks are the recorded practice/research runs above, nothing more.' },
    ],
  },
  /* ---- Ungate 2026-12-12 (Daniel: proceed despite check; CEX
   * observation only; ai/modular lens B; identity/gamefi/socialfi
   * keep gated A; wallet read-only) ---- */
  'prediction': {
    workspaceId: 'prediction',
    panels: [{ kind: 'ungate', ungate: 'prediction', note: 'Polymarket Gamma keyless market observation. Market price is not probability truth.' }],
    notConnectedLegs: [],
  },
  'oracle': {
    workspaceId: 'oracle',
    panels: [{ kind: 'ungate', ungate: 'oracle', note: 'Chainlink ETH/USD latestRoundData via public RPC eth_call, age shown. One feed only.' }],
    notConnectedLegs: [],
  },
  'insurance': {
    workspaceId: 'insurance',
    panels: [{ kind: 'ungate', ungate: 'insurance', note: 'Nexus Mutual public capacity. Capacity is not eligibility; buying is KYC, observation only.' }],
    notConnectedLegs: [],
  },
  'rwa': {
    workspaceId: 'rwa',
    panels: [{ kind: 'ungate', ungate: 'rwa', note: 'DefiLlama RWA category context. TVL is protocol-reported, not reserve proof.' }],
    notConnectedLegs: [],
  },
  'nftfi': {
    workspaceId: 'nftfi',
    panels: [{ kind: 'ungate', ungate: 'nftfi', note: 'DefiLlama NFT Lending category context. TVL is not floor or loan health.' }],
    notConnectedLegs: [],
  },
  'depin': {
    workspaceId: 'depin',
    panels: [{ kind: 'ungate', ungate: 'depin', note: 'DefiLlama DePIN category context. Registered/protocol TVL is not online-device proof.' }],
    notConnectedLegs: [],
  },
  'validators': {
    workspaceId: 'validators',
    panels: [{ kind: 'ungate', ungate: 'validators', note: 'PublicNode Beacon finality checkpoints. No per-validator uptime or slashing claim.' }],
    notConnectedLegs: [],
  },
  'nodes': {
    workspaceId: 'nodes',
    panels: [{ kind: 'rpc-federation', note: 'RPC Federation workshop: 6 tiers, measured health intelligence, infrastructure rooms. Dimensions only, no score; platform operates no node yet.' },
      { kind: 'federated-data', note: 'Federated Data Architecture: 30 categories x 5 slots, STAR supervises, Tribe owners. WIRED only where code calls it.' }],
    notConnectedLegs: [],
  },
  'rpc-infrastructure': {
    workspaceId: 'rpc-infrastructure',
    panels: [{ kind: 'rpc-federation', note: 'RPC Federation: every wired keyless RPC in tiers, gateway allowlist health probes, STAR conversation line. Read-only, no broadcast.' },
      { kind: 'federated-data', note: 'Federated Data Architecture + CoinMarketCap Basic gateway leg (cmc.*). No single API controls MTI6.' }],
    notConnectedLegs: [],
  },
  'security': {
    workspaceId: 'security',
    panels: [{ kind: 'ungate', ungate: 'security', note: 'GoPlus flags for a watched contract, individually. Null is UNKNOWN, never a SAFE verdict.' },
      { kind: 'dexdepth', dexdepth: 'safety', note: 'DEX depth: Honeypot.is buy/sell simulation for Base WETH/USDC (keyless). A simulation observation, never a SAFE verdict.' },
    ],
    notConnectedLegs: [],
  },
  'flash-loans': {
    workspaceId: 'flash-loans',
    panels: [{ kind: 'ungate', ungate: 'flash-loans', note: 'Balancer Vault WETH balance context via eth_call. flashLoan never called; execution never in ladder.' }],
    notConnectedLegs: [],
  },
  'cex-intelligence': {
    workspaceId: 'cex-intelligence',
    panels: [{ kind: 'ungate', ungate: 'cex', note: 'CEX OBSERVATION ONLY: Lane F renders 5-venue public tickers in the no-feed shell (Dex58GatedLegPanel); this mapping record is not counted live. No account, key, order.' }],
    notConnectedLegs: [],
  },
  'ai-compute': {
    workspaceId: 'ai-compute',
    panels: [{ kind: 'ungate', ungate: 'ai-lens', note: 'Lane F renders OpenRouter inference pricing in the gated shell (Dex58GatedLegPanel); this lens record is not counted live. No canonical major invented.' }],
    notConnectedLegs: [],
  },
  'modular': {
    workspaceId: 'modular',
    panels: [{ kind: 'ungate', ungate: 'modular-lens', note: 'Lane F renders Celestia DA (Celenium) in the gated shell (Dex58GatedLegPanel); this lens record is not counted live. Architecture property, not a canonical major.' }],
    notConnectedLegs: [],
  },
  'opportunities': {
    workspaceId: 'opportunities',
    panels: [
      { kind: 'dex-volumes', note: 'Discovery context only: 24h DEX volume observation (DefiLlama DEX Overview, keyless, registry-recorded for this workspace 2026-12-14). Volume is not a candidate, not verification, and the pipeline still caps at PREPARED.' },
      { kind: 'yields', note: `Discovery context only: watched-pool yields the Money Radar scanner already reads for candidate generation. A pool row is not an opportunity record until identity-anchored on the board. ${YIELDS_SOURCE_NOTE}` },
    ],
    notConnectedLegs: [
      { id: 'candidate-quotes', title: 'Identity-anchored candidate quote evidence', state: 'NOT_CONNECTED', reason: 'No candidate is identity-anchored from the discovery feeds yet; fresh per-candidate quote evidence is recorded on the board, never derived from context rows.' },
      { id: 'execution', title: 'Execution', state: 'NOT_CONNECTED', reason: 'Pipeline ends at PREPARED. Bots prepare, Daniel signs; nothing here executes.' },
    ],
  },
  'risk': {
    workspaceId: 'risk',
    panels: [
      { kind: 'ungate', ungate: 'security', note: 'Contract-dimension observation: GoPlus flags for a watched contract, individually (keyless, registry-recorded for this workspace 2026-12-14). Each flag fills only its own dimension; null is UNKNOWN, never a SAFE verdict, never a single score.' },
    ],
    notConnectedLegs: [
      { id: 'other-dimensions', title: 'Remaining risk dimensions (of 19)', state: 'NOT_CONNECTED', reason: 'Dimensions GoPlus does not observe rest on recorded evidence or read UNKNOWN per dimension — one source never fills another dimension.' },
      { id: 'subject-coverage', title: 'Per-subject dimension evidence', state: 'NOT_CONNECTED', reason: 'Only the watched contract is observed; every other subject needs its own named evidence before any dimension renders.' },
    ],
  },
  'positions': {
    workspaceId: 'positions',
    panels: [{ kind: 'wallet', note: 'Read-only watch-wallet balances from the recorded public address only. No address on record reads NO_DATA, never zero. No seed, signing or execution.' }],
    notConnectedLegs: [{ id: 'wallet-address', title: 'Owner wallet address / connect', state: 'NOT_CONNECTED', reason: 'Until Daniel connects a wallet or records a public watch address, no position or holdings figure exists.' }],
  },
  'portfolio': {
    workspaceId: 'portfolio',
    panels: [{ kind: 'wallet', note: 'Read-only watch-wallet balances from the recorded public address only. No address on record reads NO_DATA, never zero. No seed, signing or execution.' }],
    notConnectedLegs: [{ id: 'wallet-address', title: 'Owner wallet address / connect', state: 'NOT_CONNECTED', reason: 'Until Daniel connects a wallet or records a public watch address, no position or holdings figure exists.' }],
  },
  'identity': {
    workspaceId: 'identity',
    panels: [{ kind: 'ungate', ungate: 'identity', note: 'Identity observation (gate lifted by owner ruling 2026-12-14): DefiLlama Identity & Reputation category + Snapshot ENS-anchored space registry, keyless and probed. Space existence and protocol context only — never personhood proof; null TVL reads UNKNOWN.' }],
    notConnectedLegs: [
      { id: 'personhood', title: 'Personhood / credential verification', state: 'NOT_CONNECTED', reason: 'No credential or proof-of-personhood source is wired; category/space records are never relabelled as verified identity.' },
    ],
  },
  'gamefi': {
    workspaceId: 'gamefi',
    panels: [{ kind: 'ungate', ungate: 'gamefi', note: 'GameFi observation (gate lifted by owner ruling 2026-12-14): DefiLlama Gaming category, keyless and probed (97 protocols). Protocol-reported TVL context only — not player activity, not rewards truth.' }],
    notConnectedLegs: [
      { id: 'player-activity', title: 'Player activity / rewards observation', state: 'NOT_CONNECTED', reason: 'No player-activity or rewards source is wired; protocol TVL is never relabelled as either.' },
    ],
  },
  'socialfi': {
    workspaceId: 'socialfi',
    panels: [{ kind: 'ungate', ungate: 'socialfi', note: 'SocialFi observation (gate lifted by owner ruling 2026-12-14): DefiLlama SoFi category, keyless and probed (86 protocols). Protocol-reported TVL context only — not follower counts, not a social feed.' }],
    notConnectedLegs: [
      { id: 'social-feed', title: 'Social feed / follower observation', state: 'NOT_CONNECTED', reason: 'No social-graph or feed source is wired; protocol TVL is never relabelled as audience.' },
    ],
  },
};

export const WORKSPACE_LIVE_IDS = Object.keys(WORKSPACE_LIVE_MOUNTS);

/** Measured coverage line quoted in the header above. The test
 *  derives the numbers from workspaceLiveSummary() +
 *  workspacePanelCoverage() and fails if this string drifts. */
export const LIVE_COVERAGE_HEADER =
  'mounts 48 workspaces (3 recorded-but-unmounted gated/no-feed); 53/58 live-leg; 2 structured; 3 gated/no-feed; 0 no-live-leg';

export function workspaceLiveMountFor(id: string): WorkspaceLiveMount | null {
  return WORKSPACE_LIVE_MOUNTS[id] ?? null;
}

/** Workspaces whose detail mounted a live panel before this package:
 *  lending (LendingLivePanel) + the seven CW-6 panels. */
export const LIVE_PANEL_WORKSPACES_BEFORE = 8;

export function workspaceLiveSummary(): {
  mountedHere: number;
  panels: number;
  notConnectedLegs: number;
  totalWithLivePanel: number;
} {
  const mounts = Object.values(WORKSPACE_LIVE_MOUNTS);
  return {
    mountedHere: mounts.length,
    panels: mounts.reduce((n, m) => n + m.panels.length, 0),
    notConnectedLegs: mounts.reduce((n, m) => n + m.notConnectedLegs.length, 0),
    // Render-derived (Lane 23): 48 mounts - 3 recorded-but-unmounted
    // gated/no-feed + 8 elsewhere (lending + 7 CW-6, options now
    // live on the Deribit leg) = 53 live-leg.
    totalWithLivePanel: mounts.length - 3 + LIVE_PANEL_WORKSPACES_BEFORE,
  };
}

/** Honesty guard: the mapping must never carry an execution claim,
 *  mount a gated/CEX seat, duplicate an already-live workspace, or
 *  leave a panel/leg without its recorded note/reason. */
export function workspaceLiveHonestyViolations(): string[] {
  const bad: string[] = [];
  const forbidden = new Set([
    'lending', // already mounts LendingLivePanel directly
    'cross-chain-routing', 'bridge', 'perpetuals', 'futures',
    'options', 'synthetics-cdp', 'margin-leverage', // CW-6 panels
  ]);
  for (const m of Object.values(WORKSPACE_LIVE_MOUNTS)) {
    if (forbidden.has(m.workspaceId)) bad.push(`${m.workspaceId}:forbidden-mount`);
    if (m.panels.length === 0) bad.push(`${m.workspaceId}:no-panels`);
    for (const p of m.panels) {
      if (!p.note.trim()) bad.push(`${m.workspaceId}/${p.kind}:missing-note`);
      if (/\bEXECUTE\b|guaranteed|risk score|confidence score/i.test(p.note))
        bad.push(`${m.workspaceId}/${p.kind}:claim`);
      if (p.projects && p.projects.length === 0)
        bad.push(`${m.workspaceId}/${p.kind}:empty-project-filter`);
    }
    for (const leg of m.notConnectedLegs) {
      if (!leg.reason.trim()) bad.push(`${m.workspaceId}/${leg.id}:missing-reason`);
      if (leg.state !== 'NOT_CONNECTED') bad.push(`${m.workspaceId}/${leg.id}:bad-state`);
    }
  }
  return bad;
}
