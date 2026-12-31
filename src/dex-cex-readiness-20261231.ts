/* DEX/CEX readiness — Dec 31 2026 (Daniel: make sure DEX and CEX
 * have everything needed to run; all he has to do is get APIs and
 * wallets). Audit basis: dex-cex-screen-functions.ts census (21
 * functions), dex-cex-operational-areas.ts, swap desk, wallet
 * pipeline ladder MONITOR->ANALYZE->RECOMMEND->PREPARE->OWNER
 * APPROVAL, EXECUTE DISABLED. This module is the checklist:
 * wired vs catalog vs missing, exact API/key/wallet per item
 * (env NAMES only, never values), Daniel-only steps. PREPARED
 * only; no fake live/trades/balances; fallback ends NO_DATA. */

export type ReadinessState =
  | 'WIRED_KEYLESS'        // runs today, no key/wallet needed
  | 'WIRED_KEY_STORED'     // runs when stored key proven by dated probe
  | 'CATALOG'              // provider catalogued, leg not wired yet
  | 'MISSING_LEG'          // function gap, provider named to fill it
  | 'DANIEL_KEY'           // waits only on Daniel getting/pasting a key
  | 'DANIEL_WALLET'        // waits only on Daniel wallet (watch-only)
  | 'DANIEL_RULING'        // waits on Daniel decision
  | 'GATED_DISABLED';      // execution: permanently disabled for bots

export interface ReadinessRow {
  id: string;
  area: 'DEX' | 'CEX' | 'BOTH' | 'WALLET';
  screen: string;
  function: string;
  state: ReadinessState;
  provider: string;
  envNames: string[];        // NAMES only; [] = keyless
  walletNeed: string;        // 'none' | watch-only description
  danielStep: string;        // 'none' or the one step only he can do
  fallback: string;          // chain ending NO_DATA
  truth: string;
}

const ND = ' -> NO_DATA';
export const DEX_CEX_READINESS: ReadinessRow[] = [
  // DEX — runs keyless today
  { id:'dex.pair-price', area:'DEX', screen:'CryptoWorld/Globe58/SwapDesk', function:'Pair/token price', state:'WIRED_KEYLESS', provider:'DexScreener', envNames:[], walletNeed:'none', danielStep:'none', fallback:'GeckoTerminal -> Jupiter quote'+ND, truth:'Venue-specific price, never global.' },
  { id:'dex.liquidity-volume', area:'DEX', screen:'CryptoWorld/SwapDesk', function:'Pool liquidity/volume/pairs', state:'WIRED_KEYLESS', provider:'DexScreener', envNames:[], walletNeed:'none', danielStep:'none', fallback:'GeckoTerminal pools -> DefiLlama'+ND, truth:'Pool depth, not sellable value.' },
  { id:'dex.token-safety', area:'DEX', screen:'CryptoWorld', function:'Token info/honeypot safety', state:'WIRED_KEYLESS', provider:'GoPlus', envNames:[], walletNeed:'none', danielStep:'none', fallback:'Honeypot.is -> Blockscout'+ND, truth:'Signal, never guarantee.' },
  { id:'dex.tvl-yield', area:'DEX', screen:'CryptoWorld', function:'TVL/APY observation', state:'WIRED_KEYLESS', provider:'DefiLlama', envNames:[], walletNeed:'none', danielStep:'none', fallback:'GeckoTerminal'+ND, truth:'APY observed, never promised; ends PREPARED.' },
  { id:'dex.quote-solana', area:'DEX', screen:'SwapDesk', function:'Swap quote observe (Solana)', state:'WIRED_KEYLESS', provider:'Jupiter quote', envNames:['MTI6_JUPITER_API_KEY'], walletNeed:'none to quote; Phantom watch-only to prepare', danielStep:'none for quote; key optional for higher limits', fallback:'Relay quote keyless'+ND, truth:'Quote only; signing GATED, execution DISABLED.' },
  { id:'dex.quote-evm', area:'DEX', screen:'SwapDesk', function:'Swap/bridge quote observe (EVM)', state:'WIRED_KEY_STORED', provider:'LI.FI quote', envNames:['MTI6_LIFI_API_KEY','MTI6_RELAY_API_KEY'], walletNeed:'none to quote; Rabby watch-only to prepare', danielStep:'none if stored key proves on dated probe', fallback:'Relay keyless -> 0x catalog'+ND, truth:'Prepared observation only.' },
  { id:'dex.quote-0x', area:'DEX', screen:'SwapDesk', function:'0x quote leg', state:'DANIEL_KEY', provider:'0x API', envNames:['MTI6_ZEROX_API_KEY'], walletNeed:'none', danielStep:'Get free 0x key, paste into Netlify MTI6_ZEROX_API_KEY', fallback:'LI.FI/Relay quote'+ND, truth:'Catalog fill: named missing provider row.' },
  { id:'dex.dexpaprika', area:'DEX', screen:'CryptoWorld', function:'DexPaprika pools leg', state:'DANIEL_KEY', provider:'DexPaprika', envNames:['MTI6_DEXPAPRIKA_API_KEY'], walletNeed:'none', danielStep:'Confirm key in Netlify (Authorization-header trap); dated probe owed', fallback:'DexScreener/GeckoTerminal'+ND, truth:'KEY_STORED is not connected until probe proves.' },
  { id:'dex.gas-rpc', area:'DEX', screen:'CryptoWorld/Wallet', function:'Chain head/gas/watch balance', state:'WIRED_KEYLESS', provider:'RPC federation read-only', envNames:['MTI6_HELIUS_API_KEY'], walletNeed:'public watch address only', danielStep:'none to run; paste public watch address in app (never seed/key); Helius key re-check (was AUTH_REJECTED)', fallback:'PublicNode -> dRPC'+ND, truth:'No address = NO_DATA balance, never $0.' },
  { id:'dex.venues58', area:'DEX', screen:'CryptoGlobe58', function:'58 DEX venue shells', state:'DANIEL_RULING', provider:'Local registry 58', envNames:[], walletNeed:'none', danielStep:'Rule any venue flip; flips 0 today', fallback:'Shells stay records'+ND, truth:'Records, not live venues.' },
  { id:'dex.paper', area:'DEX', screen:'PaperDexArena/FixedTimeArena', function:'Paper fills on real quote', state:'WIRED_KEYLESS', provider:'Local paper ledger + quote chain', envNames:[], walletNeed:'none (paper)', danielStep:'none', fallback:'PENDING_NO_DATA unpriced', truth:'Simulated, labelled paper.' },
  // CEX
  { id:'cex.ticker', area:'CEX', screen:'CryptoMarket/MarketsWorld', function:'Spot ticker + 24h change', state:'WIRED_KEY_STORED', provider:'CoinGecko gateway governed', envNames:['MTI6_COINGECKO_API_KEY'], walletNeed:'none', danielStep:'none; Demo limits shrink 2027-01-20, watch quota', fallback:'DefiLlama Coins -> Coinbase/Kraken/OKX keyless'+ND, truth:'Null change = NO_DATA, never 0%.' },
  { id:'cex.candles', area:'CEX', screen:'CryptoMarket', function:'Candles 36 timeframes', state:'WIRED_KEYLESS', provider:'Coinbase candles + CoinGecko chart', envNames:['MTI6_COINGECKO_API_KEY'], walletNeed:'none', danielStep:'none', fallback:'Chunked Coinbase 300'+ND, truth:'1s-30s NOT_CONNECTED, no tick feed claimed.' },
  { id:'cex.orderbook', area:'CEX', screen:'CryptoMarket desk', function:'Order book/depth/spread', state:'MISSING_LEG', provider:'Coinbase/Kraken public book (keyless, catalog fill)', envNames:[], walletNeed:'none', danielStep:'none — build leg, no key needed', fallback:'KuCoin level-1 ticker only'+ND, truth:'No fake levels until leg wired + probed.' },
  { id:'cex.trades-tape', area:'CEX', screen:'CryptoMarket desk', function:'Recent trades tape', state:'MISSING_LEG', provider:'Coinbase/Kraken public trades (keyless, catalog fill)', envNames:[], walletNeed:'none', danielStep:'none — build leg, no key needed', fallback:'Manual WS ticker strings'+ND, truth:'Never invented trades.' },
  { id:'cex.listings', area:'CEX', screen:'MarketsWorld', function:'Listings/mcap/search', state:'WIRED_KEYLESS', provider:'CoinPaprika batch', envNames:['MTI6_CMC_API_KEY'], walletNeed:'none', danielStep:'none; CMC key stored, UI consumer owed', fallback:'CoinLore -> CoinGecko markets'+ND, truth:'Unfetched = NO_DATA.' },
  { id:'cex.funding-oi', area:'CEX', screen:'CryptoLiveSurfaces', function:'Perp funding/OI/mark', state:'WIRED_KEYLESS', provider:'Hyperliquid keyless', envNames:[], walletNeed:'none', danielStep:'none', fallback:'Kraken Futures socket manual'+ND, truth:'Hyperliquid is perp venue, not CEX.' },
  { id:'cex.funding-cex', area:'CEX', screen:'CryptoLiveSurfaces', function:'CEX funding/OI/liquidations', state:'MISSING_LEG', provider:'OKX/Bybit public REST (keyless, catalog fill)', envNames:[], walletNeed:'none', danielStep:'none — build leg, no key needed', fallback:'Hyperliquid funding'+ND, truth:'Named gap in census; no liquidation feed claimed.' },
  { id:'cex.stock-quote', area:'CEX', screen:'MarketsWorld/FixedTimeArena', function:'Stock/ETF quote', state:'WIRED_KEY_STORED', provider:'Finnhub gateway', envNames:['MTI6_FINNHUB_API_KEY','MTI6_ALPHA_VANTAGE_API_KEY'], walletNeed:'none', danielStep:'none; Alpha 25/day scarce leg', fallback:'Alpha Vantage'+ND, truth:'Delayed/personal-use labelled.' },
  { id:'cex.news-panel', area:'CEX', screen:'MarketsWorld', function:'Market news panel', state:'CATALOG', provider:'Guardian + news RSS 7 sources', envNames:[], walletNeed:'none', danielStep:'none — mount panel; Reuters licensed-only', fallback:'IBD/CNBC/PYMNTS/MarketWatch/VentureBeat/TechCrunch RSS'+ND, truth:'Headline+link only, no paywall bypass.' },
  { id:'cex.alerts-evaluator', area:'CEX', screen:'CryptoMarket', function:'Watchlist/alerts/journal loop', state:'MISSING_LEG', provider:'Local evaluator on quote chain', envNames:[], walletNeed:'none', danielStep:'none — schedule evaluator', fallback:'Panels render, stats NO_DATA', truth:'Unmeasured never fires an alert.' },
  { id:'cex.indicators', area:'CEX', screen:'CryptoMarket analysis', function:'59 indicators + bot lean', state:'WIRED_KEYLESS', provider:'Local maths on closes/OHLCV', envNames:[], walletNeed:'none', danielStep:'none', fallback:'NO_DATA readings do not vote', truth:'No score invented from missing inputs.' },
  { id:'cex.account-feed', area:'CEX', screen:'Pocket/positions', function:'Balance/positions/payout', state:'DANIEL_RULING', provider:'Coinbase view-only seam fail-closed', envNames:['MTI6_COINBASE_API_KEY_RICH169'], walletNeed:'CEX account is Daniel-only, view-only key', danielStep:'Rule account connection + create VIEW-ONLY key himself; never trade/withdraw key', fallback:'NO_DATA by design, zero upstream calls', truth:'NO_DATA, never $0.00.' },
  { id:'both.streaming', area:'BOTH', screen:'LiveConnections/Pocket', function:'Live price sockets into screens', state:'CATALOG', provider:'Manual public WS Kraken/Coinbase/OKX/Bybit/Gate/Hyperliquid', envNames:['MTI6_WS_RELAY_URL','MTI6_WS_RELAY_TOKEN'], walletNeed:'none', danielStep:'none — wire sockets to screens + STALE label', fallback:'REST quote chain'+ND, truth:'Socket drop = REST + STALE, never silent fake live.' },
  // Wallets — Daniel steps only
  { id:'wallet.rabby', area:'WALLET', screen:'Wallet/SwapDesk', function:'EVM wallet watch + prepare', state:'DANIEL_WALLET', provider:'Rabby (Daniel installs/creates)', envNames:[], walletNeed:'Rabby public address watch-only', danielStep:'Install Rabby, create wallet himself, paste PUBLIC address only', fallback:'Watch NO_DATA until address pasted', truth:'Bots never get seed/private key, never sign.' },
  { id:'wallet.phantom', area:'WALLET', screen:'Wallet/SwapDesk', function:'Solana wallet watch + prepare', state:'DANIEL_WALLET', provider:'Phantom (Daniel installs/creates)', envNames:[], walletNeed:'Phantom public address watch-only', danielStep:'Install Phantom, create wallet himself, paste PUBLIC address only', fallback:'Watch NO_DATA until address pasted', truth:'Daniel tap-signs every transfer himself.' },
  { id:'wallet.reown', area:'WALLET', screen:'SwapDesk', function:'WalletConnect/Reown connect', state:'DANIEL_KEY', provider:'Reown project', envNames:['MTI6_REOWN_PROJECT_ID'], walletNeed:'Daniel wallet connects, read-only accounts/chain', danielStep:'Create Reown project himself (type dashboard address manually, breach notice), paste project ID into Netlify', fallback:'NOT_CONFIGURED, quote-only desk still runs -> NO_DATA', truth:'Signing forbidden in MTI6; Daniel signs in wallet.' },
  { id:'both.execution', area:'BOTH', screen:'every DEX/CEX screen', function:'Place/sign/send/flip', state:'GATED_DISABLED', provider:'DISABLED by design', envNames:[], walletNeed:'Daniel signs in his own wallet only', danielStep:'No step enables bot execution', fallback:'PREPARED drafts/paper/unsigned proposals only -> NO_DATA execution', truth:'canExecute false always; pipeline ends PREPARED.' },
];

export const DANIEL_ONLY_STEPS = DEX_CEX_READINESS
  .filter(r => r.danielStep !== 'none' && !r.danielStep.startsWith('none'))
  .map(r => ({ id: r.id, step: r.danielStep }));

export function dexCexReadinessCounts() {
  const by = (s: ReadinessState) => DEX_CEX_READINESS.filter(r => r.state === s).length;
  return {
    total: DEX_CEX_READINESS.length,
    dex: DEX_CEX_READINESS.filter(r => r.area === 'DEX').length,
    cex: DEX_CEX_READINESS.filter(r => r.area === 'CEX').length,
    wallet: DEX_CEX_READINESS.filter(r => r.area === 'WALLET').length,
    wiredKeyless: by('WIRED_KEYLESS'),
    wiredKeyStored: by('WIRED_KEY_STORED'),
    catalog: by('CATALOG'),
    missingLeg: by('MISSING_LEG'),
    danielKey: by('DANIEL_KEY'),
    danielWallet: by('DANIEL_WALLET'),
    danielRuling: by('DANIEL_RULING'),
    gatedDisabled: by('GATED_DISABLED'),
    runsTodayNoDanielStep: DEX_CEX_READINESS.filter(r =>
      (r.state === 'WIRED_KEYLESS' || r.state === 'WIRED_KEY_STORED')).length,
    danielSteps: DANIEL_ONLY_STEPS.length,
    canExecute: false as const,
    execution: 'DISABLED' as const,
  };
}

export function validateDexCexReadiness(): string[] {
  const bad: string[] = [];
  const ids = new Set<string>();
  for (const r of DEX_CEX_READINESS) {
    if (ids.has(r.id)) bad.push(r.id + ': duplicate');
    ids.add(r.id);
    if (!r.screen || !r.function || !r.provider || !r.truth) bad.push(r.id + ': incomplete');
    if (!r.fallback.includes('NO_DATA')) bad.push(r.id + ': fallback must end NO_DATA');
    for (const e of r.envNames) if (!/^MTI6_[A-Z0-9_]+$/.test(e)) bad.push(r.id + ': env name shape ' + e);
    if (/seed phrase|private key(?!.*never)/i.test(r.danielStep) && !/never|PUBLIC/.test(r.danielStep))
      bad.push(r.id + ': secret step forbidden');
    if (r.state === 'WIRED_KEYLESS' && r.danielStep !== 'none' && !r.danielStep.startsWith('none'))
      bad.push(r.id + ': keyless but needs Daniel');
  }
  const exec = DEX_CEX_READINESS.find(r => r.id === 'both.execution');
  if (!exec || exec.state !== 'GATED_DISABLED') bad.push('execution gate missing');
  if (!DEX_CEX_READINESS.some(r => r.id === 'wallet.rabby')) bad.push('rabby missing');
  if (!DEX_CEX_READINESS.some(r => r.id === 'wallet.phantom')) bad.push('phantom missing');
  return bad;
}
