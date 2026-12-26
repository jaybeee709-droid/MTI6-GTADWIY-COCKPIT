/* DEX venue records seeded (owner Dec 26 03:14 EST). Previously
 * 0 seeded. DISCOVERED catalog — not VERIFIED, not SUPPORTED,
 * never TRANSACTIONALLY_AUTHORIZED. No-signup wallet seam only;
 * bots prepare quotes paper, owner signs in own wallet.
 * CAN_EXECUTE=false. Keyless data legs named; NO_DATA honest. */
export interface DexVenue {
  id: string; name: string; kind: 'AMM' | 'AGGREGATOR' | 'PERPS' | 'LENDING' | 'OPTIONS' | 'PREDICTION';
  chains: string[]; feeNote: string; keylessLeg: string; status: 'DISCOVERED'; risk: string;
}
const V = (id: string, name: string, kind: DexVenue['kind'], chains: string[], feeNote: string, keylessLeg: string, risk: string): DexVenue =>
  ({ id, name, kind, chains, feeNote, keylessLeg, status: 'DISCOVERED', risk });
export const DEX_VENUES: DexVenue[] = [
  V('uniswap', 'Uniswap', 'AMM', ['Ethereum', 'Base', 'Arbitrum', 'Optimism', 'Polygon'], 'pool fee 0.01–1% by tier', 'DefiLlama yields/TVL keyless; subgraph key-gated', 'smart-contract, impermanent loss'),
  V('pancakeswap', 'PancakeSwap', 'AMM', ['BNB', 'Ethereum', 'Base', 'Arbitrum'], 'pool fee ~0.25%', 'DefiLlama keyless', 'contract, IL'),
  V('curve', 'Curve', 'AMM', ['Ethereum', 'Arbitrum', 'Polygon'], 'low stable-pool fees', 'DefiLlama keyless', 'depeg, contract'),
  V('balancer', 'Balancer', 'AMM', ['Ethereum', 'Arbitrum', 'Polygon'], 'pool-set fees', 'DefiLlama keyless', 'contract, IL'),
  V('aerodrome', 'Aerodrome', 'AMM', ['Base'], 'pool fees + emissions', 'DefiLlama keyless', 'emissions dilution, IL'),
  V('jupiter', 'Jupiter', 'AGGREGATOR', ['Solana'], 'route-dependent', 'Jupiter quote API keyless tier', 'route slippage'),
  V('raydium', 'Raydium', 'AMM', ['Solana'], 'pool fees', 'DefiLlama keyless', 'contract, IL'),
  V('orca', 'Orca', 'AMM', ['Solana'], 'pool fees', 'DefiLlama keyless', 'contract, IL'),
  V('paraswap', 'ParaSwap', 'AGGREGATOR', ['Ethereum', 'Base', 'Arbitrum'], 'gas + spread', 'quote API keyless', 'route slippage'),
  V('kyberswap', 'KyberSwap', 'AGGREGATOR', ['Ethereum', 'Base', 'Arbitrum'], 'gas + spread', 'quote API keyless', 'route slippage'),
  V('cowswap', 'CoW Swap', 'AGGREGATOR', ['Ethereum', 'Base', 'Arbitrum'], 'solver surplus share', 'orderbook API keyless', 'solver/MEV protection varies'),
  V('hyperliquid', 'Hyperliquid', 'PERPS', ['Hyperliquid L1'], 'maker/taker fees', 'info API keyless read', 'US access restricted — paper only here'),
  V('gmx', 'GMX', 'PERPS', ['Arbitrum', 'Avalanche'], 'open/close + borrow fees', 'DefiLlama keyless', 'US access restricted — paper only'),
  V('dydx', 'dYdX', 'PERPS', ['dYdX Chain'], 'maker/taker fees', 'indexer API keyless read', 'US access restricted — paper only'),
  V('aave', 'Aave', 'LENDING', ['Ethereum', 'Base', 'Arbitrum', 'Polygon'], 'borrow APY variable', 'DefiLlama yields keyless', 'liquidation, contract'),
  V('compound', 'Compound', 'LENDING', ['Ethereum', 'Base', 'Arbitrum'], 'borrow APY variable', 'DefiLlama yields keyless', 'liquidation, contract'),
  V('morpho', 'Morpho', 'LENDING', ['Ethereum', 'Base'], 'market-set rates', 'DefiLlama yields keyless', 'curator/vault risk'),
  V('lido', 'Lido', 'AMM', ['Ethereum'], '10% of staking rewards', 'DefiLlama yields keyless', 'depeg, slashing'),
  V('rocketpool', 'Rocket Pool', 'AMM', ['Ethereum'], 'commission on rewards', 'DefiLlama yields keyless', 'depeg, node risk'),
  V('eigenlayer', 'EigenLayer', 'LENDING', ['Ethereum'], 'operator fees vary', 'DefiLlama keyless', 'slashing, restaking risk'),
  V('polymarket', 'Polymarket', 'PREDICTION', ['Polygon'], 'no trading fee (most markets)', 'Gamma/CLOB API keyless read', 'US access restricted — paper only'),
  V('derive', 'Derive (Lyra)', 'OPTIONS', ['Derive L2'], 'trading fees', 'API read keyless', 'options illiquidity'),
  V('thorswap', 'THORSwap', 'AGGREGATOR', ['THORChain'], 'network + affiliate fees', 'Midgard API keyless', 'cross-chain settlement risk'),
  V('sushiswap', 'SushiSwap', 'AMM', ['Ethereum', 'Arbitrum', 'Polygon'], 'pool fee 0.3%', 'DefiLlama keyless', 'contract, IL'),
];
export const dexVenueCounts = () => ({
  venues: DEX_VENUES.length,
  amm: DEX_VENUES.filter((v) => v.kind === 'AMM').length,
  aggregators: DEX_VENUES.filter((v) => v.kind === 'AGGREGATOR').length,
  perps: DEX_VENUES.filter((v) => v.kind === 'PERPS').length,
  lending: DEX_VENUES.filter((v) => v.kind === 'LENDING').length,
  options: DEX_VENUES.filter((v) => v.kind === 'OPTIONS').length,
  prediction: DEX_VENUES.filter((v) => v.kind === 'PREDICTION').length,
});
