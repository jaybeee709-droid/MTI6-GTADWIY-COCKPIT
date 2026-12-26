/* Coin catalog (owner Dec 25 21:16 EST: is we missing coins?).
 * Audit vs market Dec 25 2026: structured coverage was 94 symbols
 * scattered, but watch/search only 11, fixed-time + price maps only
 * 7 — top-50 names (USDT, BNB, TRX, HYPE, ZEC, XMR, SHIB, PEPE…)
 * missing from tradable surfaces. This catalog is the one list:
 * primary category + tags, counts per category never summed.
 * DISCOVERED != VERIFIED != SUPPORTED. Price = keyless chain
 * (templated venue legs + mapped aggregators) or NO_DATA, never $0,
 * never a same-ticker scam price. Paper/watchlist only here;
 * CAN_EXECUTE=false, email-only-or-nothing, DEX no-signup. */
export type CoinCategory = 'stablecoin'|'l1'|'l2'|'defi'|'memecoin'|'rwa'|'ai'|'gaming'|'privacy'|'exchange';
export interface Coin {
  symbol: string; name: string; cat: CoinCategory; tags: string[];
  status: 'CATALOGUED'|'DISCOVERED_UNVERIFIED'|'DISTRESSED'|'AVOID_SCAM';
  priceLeg: 'keyless-chain'|'NO_DATA';
  flags: string;
}
const C = (symbol: string, name: string, cat: CoinCategory, flags = '', tags: string[] = [],
  status: Coin['status'] = 'CATALOGUED', priceLeg: Coin['priceLeg'] = 'keyless-chain'): Coin =>
  ({ symbol, name, cat, tags, status, priceLeg, flags });

export const COIN_CATALOG: Coin[] = [
  // stablecoins — cash-backed vs crypto-backed labelled, depeg risk never zero
  C('USDT','Tether','stablecoin','cash-backed claim; issuer/reserve risk, depeg never zero'),
  C('USDC','USD Coin','stablecoin','cash-backed, regulated issuer; depeg risk never zero'),
  C('USDS','Sky Dollar','stablecoin','crypto-backed (ex-DAI system), not cash-backed',['defi']),
  C('USDe','Ethena USDe','stablecoin','synthetic/crypto-backed, funding-rate risk',['defi']),
  C('DAI','Dai','stablecoin','crypto-backed, not cash-backed',['defi']),
  C('RLUSD','Ripple USD','stablecoin','new entrant, verify reserves/redemption',[],'DISCOVERED_UNVERIFIED'),
  C('USDG','Global Dollar','stablecoin','new entrant, verify reserves',[],'DISCOVERED_UNVERIFIED'),
  C('PYUSD','PayPal USD','stablecoin','PayPal issuer, cash-backed claim'),
  C('USD1','World Liberty USD','stablecoin','politically-linked new entrant, verify reserves',[],'DISCOVERED_UNVERIFIED'),
  C('U','United Stables','stablecoin','new, thin history, verify reserves',[],'DISCOVERED_UNVERIFIED','NO_DATA'),
  C('USDD','USDD','stablecoin','crypto-backed, depeg history risk'),
  C('FDUSD','First Digital USD','stablecoin','issuer risk flagged'),
  C('TUSD','TrueUSD','stablecoin','reserve transparency flagged'),
  C('EURC','Euro Coin','stablecoin','euro stablecoin'),
  C('FRAX','Frax','stablecoin','crypto-backed',['defi']),
  C('GHO','GHO','stablecoin','Aave-issued, crypto-backed',['defi']),
  // layer 1
  C('BTC','Bitcoin','l1',''), C('ETH','Ethereum','l1',''),
  C('BNB','BNB','l1','single-venue ecosystem risk',['exchange']),
  C('XRP','XRP','l1',''), C('SOL','Solana','l1',''),
  C('TRX','TRON','l1','stablecoin float heavy'),
  C('ADA','Cardano','l1','cap vs usage gap flagged'),
  C('XLM','Stellar','l1','cap vs usage gap flagged'),
  C('BCH','Bitcoin Cash','l1',''), C('LTC','Litecoin','l1',''),
  C('NEAR','NEAR Protocol','l1','',['ai']), C('AVAX','Avalanche','l1',''),
  C('SUI','Sui','l1',''), C('GRAM','Gram (ex-TON)','l1','renamed ticker, alias check'),
  C('HBAR','Hedera','l1','cap vs usage gap flagged'),
  C('DOT','Polkadot','l1',''), C('ALGO','Algorand','l1','cap vs usage gap flagged'),
  C('ICP','Internet Computer','l1','',['ai']), C('ETC','Ethereum Classic','l1',''),
  C('KAS','Kaspa','l1',''), C('ATOM','Cosmos','l1',''),
  C('APT','Aptos','l1',''), C('SEI','Sei','l1',''), C('TIA','Celestia','l1',''),
  C('XTZ','Tezos','l1',''), C('VET','VeChain','l1',''), C('FIL','Filecoin','l1','',['storage']),
  C('INJ','Injective','l1','',['defi']), C('CC','Canton','l1','institutional chain, illiquid cap flagged',[],'DISCOVERED_UNVERIFIED','NO_DATA'),
  // layer 2 — sector collapsed, cap is not value secured
  C('ARB','Arbitrum','l2','L2 token, cap != value secured'),
  C('MNT','Mantle','l2','L2 token'), C('POL','Polygon','l2','ex-MATIC, migrated ticker'),
  C('STRK','Starknet','l2','L2 token'), C('STX','Stacks','l2','Bitcoin L2'),
  C('OP','Optimism','l2','L2 token'), C('ZK','zkSync','l2','L2 token'),
  C('LINEA','Linea','l2','verify before trusting cap',[],'DISCOVERED_UNVERIFIED'),
  // DeFi
  C('HYPE','Hyperliquid','defi','perp DEX token, also exchange/L1',['exchange','l1']),
  C('LINK','Chainlink','defi','oracle/RWA infra',['rwa']),
  C('UNI','Uniswap','defi',''), C('ENA','Ethena','defi',''),
  C('AAVE','Aave','defi',''), C('MORPHO','Morpho','defi',''),
  C('SKY','Sky','defi','ex-MKR system'), C('JUP','Jupiter','defi',''),
  C('CAKE','PancakeSwap','defi',''), C('AERO','Aerodrome','defi',''),
  C('RAY','Raydium','defi',''), C('ASTER','Aster','defi','perp venue token, new',[],'DISCOVERED_UNVERIFIED'),
  C('LIT','Lighter','defi','perp venue token, new',[],'DISCOVERED_UNVERIFIED'),
  C('JST','JUST','defi','TRON ecosystem'), C('ETHFI','ether.fi','defi','restaking'),
  C('PYTH','Pyth Network','defi','oracle'), C('PENDLE','Pendle','defi','yield'),
  C('CRV','Curve','defi',''), C('COMP','Compound','defi',''),
  C('LDO','Lido DAO','defi','liquid staking'), C('SNX','Synthetix','defi','derivatives'),
  C('SUSHI','SushiSwap','defi',''), C('BAL','Balancer','defi',''),
  C('EIGEN','EigenLayer','defi','restaking'),
  // memecoins — presumed dead until proven liquid over time
  C('DOGE','Dogecoin','memecoin','largest meme, still volatile'),
  C('SHIB','Shiba Inu','memecoin',''), C('PEPE','Pepe','memecoin',''),
  C('PUMP','Pump.fun','memecoin','launchpad; 98.6% of launched tokens <$1k liquidity (Solidus)'),
  C('TRUMP','Official Trump','memecoin','politically-linked, insider concentration risk'),
  C('SPX','SPX6900','memecoin',''), C('FLOKI','Floki','memecoin','',['gaming']),
  C('M','MemeCore','memecoin','illiquid cap, manipulation-prone',[],'DISCOVERED_UNVERIFIED','NO_DATA'),
  C('BONK','Bonk','memecoin',''), C('WIF','dogwifhat','memecoin',''),
  // RWA / tokenized — permissioned funds are NOT tradable coins
  C('XAUT','Tether Gold','rwa','gold token, issuer custody risk'),
  C('PAXG','PAX Gold','rwa','gold token, issuer custody risk'),
  C('ONDO','Ondo','rwa',''), C('QNT','Quant','rwa',''),
  C('BUIDL','BlackRock BUIDL','rwa','permissioned fund, NOT freely tradable',[],'DISCOVERED_UNVERIFIED','NO_DATA'),
  C('USDY','Ondo USDY','rwa','permissioned yield note, US restrictions',[],'DISCOVERED_UNVERIFIED','NO_DATA'),
  // AI
  C('TAO','Bittensor','ai',''), C('WLD','Worldcoin','ai','identity/biometric flags'),
  C('RENDER','Render','ai',''), C('FET','Artificial Superintelligence','ai','ASI alliance, ticker collision checked'),
  C('AKT','Akash','ai','compute'), C('VIRTUAL','Virtuals Protocol','ai','agent launchpad risk'),
  C('VVV','Venice','ai','new top-50 entrant, thin history',[],'DISCOVERED_UNVERIFIED'),
  C('PIEVERSE','Pieverse','ai','new, thin history',[],'DISCOVERED_UNVERIFIED','NO_DATA'),
  C('IO','io.net','ai','compute'), C('GRASS','Grass','ai','bandwidth/DePIN'),
  // gaming — sector distressed, labelled legacy not growth
  C('BEAM','Beam','gaming','sector -98% from peak',[],'DISTRESSED'),
  C('AXS','Axie Infinity','gaming','-99% from ATH',[],'DISTRESSED'),
  C('MANA','Decentraland','gaming','-99% from ATH',[],'DISTRESSED'),
  C('SAND','The Sandbox','gaming','-99% from ATH',[],'DISTRESSED'),
  C('IMX','Immutable','gaming','-99% from ATH, supply counting varies',[],'DISTRESSED'),
  C('GALA','Gala','gaming','-99% from ATH',[],'DISTRESSED'),
  C('SUPER','SuperVerse','gaming','distressed sector',[],'DISTRESSED'),
  // privacy — delisting/regulatory risk is the key flag
  C('ZEC','Zcash','privacy','CEX delisting/regulatory risk'),
  C('XMR','Monero','privacy','CEX delisting/regulatory risk, thin venue list'),
  C('DASH','Dash','privacy',''), C('NIGHT','Midnight','privacy','new entrant',[],'DISCOVERED_UNVERIFIED'),
  C('DCR','Decred','privacy','thin liquidity'),
  // exchange tokens — cap is not exit liquidity, single-venue risk
  C('LEO','LEO Token','exchange','illiquid: big cap, tiny volume',[],'DISCOVERED_UNVERIFIED'),
  C('CRO','Cronos','exchange','illiquid cap flagged'),
  C('OKB','OKB','exchange','single-venue risk'), C('BGB','Bitget Token','exchange','single-venue risk'),
  C('GT','GateToken','exchange','single-venue risk'), C('KCS','KuCoin Token','exchange','single-venue risk'),
  C('NEXO','Nexo','exchange','lending platform risk'),
  // avoid — proven/disputed scams, never routed, shown as warnings
  C('LIBRA','Libra','memecoin','collapsed >94% in hours, insider concentration, disputed',[],'AVOID_SCAM','NO_DATA'),
  C('OM','MANTRA','rwa','-94% in a day, characterization disputed',[],'AVOID_SCAM','NO_DATA'),
  C('SAFEMOON','SafeMoon','memecoin','CEO sentenced 100 months Feb 2026, proven fraud, dead',[],'AVOID_SCAM','NO_DATA'),
  C('LUNA','Terra (old)','l1','collapsed 2022, dead — do not confuse with new listings',[],'AVOID_SCAM','NO_DATA'),
  C('FTT','FTX Token','exchange','FTX collapse, dead',[],'AVOID_SCAM','NO_DATA'),
];

export const COIN_CATEGORIES: { id: CoinCategory; label: string }[] = [
  { id: 'stablecoin', label: 'Stablecoins' }, { id: 'l1', label: 'Layer 1' },
  { id: 'l2', label: 'Layer 2' }, { id: 'defi', label: 'DeFi' },
  { id: 'memecoin', label: 'Memecoins' }, { id: 'rwa', label: 'RWA / Tokenized' },
  { id: 'ai', label: 'AI' }, { id: 'gaming', label: 'Gaming' },
  { id: 'privacy', label: 'Privacy' }, { id: 'exchange', label: 'Exchange Tokens' },
];
export const coinCounts = (): Record<CoinCategory, number> => {
  const out = {} as Record<CoinCategory, number>;
  for (const c of COIN_CATEGORIES) out[c.id] = COIN_CATALOG.filter((x) => x.cat === c.id).length;
  return out;
};
/* Liquid majors for paper fixed-time + default watch expansion.
 * Stablecoins excluded from fixed-time (peg = no direction game);
 * AVOID_SCAM / NO_DATA never paper-traded. */
export const PAPER_COIN_SYMBOLS = COIN_CATALOG
  .filter((c) => c.priceLeg === 'keyless-chain' && c.status !== 'AVOID_SCAM' && c.cat !== 'stablecoin')
  .map((c) => c.symbol);
export function coinProblems(): string[] {
  const p: string[] = []; const seen = new Set<string>();
  for (const c of COIN_CATALOG) {
    if (seen.has(c.symbol)) p.push(`dup ${c.symbol}`); seen.add(c.symbol);
    if (c.status === 'AVOID_SCAM' && c.priceLeg !== 'NO_DATA') p.push(`${c.symbol} scam must be NO_DATA`);
  }
  for (const must of ['BTC','ETH','USDT','USDC','BNB','XRP','SOL','TRX','HYPE','ZEC','DOGE','XMR','LINK','SHIB','PEPE'])
    if (!seen.has(must)) p.push(`missing top coin ${must}`);
  return p;
}
