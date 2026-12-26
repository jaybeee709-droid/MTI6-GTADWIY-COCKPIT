/* Asset universe A-Z (owner Dec 25 21:01 EST: our assets everything,
 * ETFs, NFTs). Every asset class catalogued with lawful data route
 * or NO_DATA, paper arena + unified watchlist/portfolio, email-only-
 * or-nothing, CAN_EXECUTE=false, owner approves/signs real moves. */
export interface AssetClassRow {
  id: string; title: string; examples: string; dataRoute: string;
  status: 'LIVE_KEYLESS'|'GATEWAY'|'CATALOG'|'NO_DATA'|'NOT_CONNECTED';
  paper: boolean; risk: string;
}
export const ASSET_UNIVERSE: AssetClassRow[] = [
  { id:'art-collectibles', title:'Art & Collectibles', examples:'art, watches, cards, wine catalog', dataRoute:'catalog DISCOVERED; appraisal/price NO_DATA', status:'CATALOG', paper:true, risk:'illiquid, authenticity/fraud flags' },
  { id:'bonds', title:'Bonds & Treasuries', examples:'UST bills/notes/bonds, munis, corporate — via AGG/TLT/SGOV/HYG ETFs', dataRoute:'Finnhub ETF quote; FRED curve owner-tap owed', status:'GATEWAY', paper:true, risk:'rate/credit risk labelled' },
  { id:'carbon', title:'Carbon Credits', examples:'voluntary/compliance credits catalog', dataRoute:'catalog; price NO_DATA until lawful leg', status:'CATALOG', paper:true, risk:'quality/additionality flags' },
  { id:'commodities', title:'Commodities', examples:'gold GLD, silver SLV, oil USO, gas UNG, agriculture DBC', dataRoute:'ETF proxies Finnhub; spot NO_DATA', status:'GATEWAY', paper:true, risk:'futures-roll decay flagged' },
  { id:'crypto', title:'Crypto', examples:'BTC ETH SOL DOGE XRP LTC ADA + DEX universe', dataRoute:'keyless chain source+time', status:'LIVE_KEYLESS', paper:true, risk:'volatile, caps/stops' },
  { id:'etfs', title:'ETFs', examples:'SPY QQQ VTI sector/bond/commodity/dividend + IBIT FBTC ETHA FETH crypto spot', dataRoute:'Finnhub quote; holdings/fees/yield NO_DATA until Alpha ETF_PROFILE/SEC sourced', status:'GATEWAY', paper:true, risk:'leveraged/inverse arena-banned' },
  { id:'forex', title:'Forex / Currencies', examples:'EURUSD GBPUSD USDJPY AUDUSD USDCAD + 50 country currencies on globe', dataRoute:'Frankfurter ECB daily reference', status:'LIVE_KEYLESS', paper:true, risk:'daily fixing, not tradable quote' },
  { id:'futures', title:'Futures', examples:'CME equity/commodity/crypto futures catalog', dataRoute:'catalog DISCOVERED; licensed broker KYC fails email-only', status:'CATALOG', paper:true, risk:'leverage/margin, paper only' },
  { id:'indices', title:'Indices', examples:'S&P 500, Nasdaq-100, Dow, Russell — ETF proxies labelled', dataRoute:'direct index NO_DATA; SPY/QQQ/DIA/IWM proxies', status:'NO_DATA', paper:true, risk:'proxy tracking labelled' },
  { id:'insurance', title:'Insurance Products', examples:'life/health/auto/home/annuity catalog compare', dataRoute:'catalog + official links; quotes NO_DATA, email-only-or-nothing', status:'CATALOG', paper:true, risk:'licensed agent/state rules' },
  { id:'mutual-funds', title:'Mutual Funds', examples:'index/active/bond funds catalog', dataRoute:'SEC N-PORT/497K link-out; NAV NO_DATA', status:'CATALOG', paper:true, risk:'fees/minimums NO_DATA until sourced' },
  { id:'nfts', title:'NFTs', examples:'collections catalog, floor/volume where keyless lawful else NO_DATA', dataRoute:'keyless marketplace legs probed or NO_DATA; mint/buy prepare-only owner signs', status:'CATALOG', paper:true, risk:'scam/wash/illiquid flags; gallery Free Roam/home' },
  { id:'options', title:'Options', examples:'listed stock options, Deribit BTC/ETH chain observation', dataRoute:'Deribit keyless DVOL/book; listed chain NO_DATA', status:'LIVE_KEYLESS', paper:true, risk:'expiry/IV crush education' },
  { id:'prediction', title:'Prediction Markets', examples:'Kalshi/Polymarket US regulated; offshore NO_LINK_NO_ROUTE', dataRoute:'Polymarket Gamma observation keyless', status:'LIVE_KEYLESS', paper:true, risk:'event risk, jurisdiction flags' },
  { id:'private-equity', title:'Private Equity & Venture', examples:'PE/VC funds, startups catalog', dataRoute:'catalog DISCOVERED; accredited rules flagged, NO_DATA valuations', status:'CATALOG', paper:true, risk:'illiquid, accredited-only many' },
  { id:'reits', title:'REITs', examples:'VNQ/XLRE + listed REITs', dataRoute:'Finnhub quote for listed tickers', status:'GATEWAY', paper:true, risk:'rate-sensitive' },
  { id:'retirement', title:'Retirement / IRA', examples:'Traditional/Roth IRA, 401k rollover screens', dataRoute:'education/catalog; contribution limits sourced or NO_DATA', status:'CATALOG', paper:true, risk:'tax rules, owner decision' },
  { id:'savings-cd', title:'Savings & CD Rates', examples:'HYSA/CD comparison', dataRoute:'rates NO_DATA until lawful sourced leg; FDIC labelled', status:'NO_DATA', paper:true, risk:'teaser-rate flags' },
  { id:'stocks', title:'Stocks', examples:'AAPL MSFT NVDA + 16 exchanges', dataRoute:'Finnhub gateway personal-use delay labelled', status:'GATEWAY', paper:true, risk:'paper first, owner approves' },
  { id:'tokenized', title:'Tokenized Assets', examples:'tokenized stocks/RWA catalog, US-restricted flagged', dataRoute:'catalog DISCOVERED, no routing', status:'CATALOG', paper:true, risk:'jurisdiction/issuer risk' },
  { id:'tokenized-real-estate', title:'Tokenized Real Estate', examples:'fractional property tokens catalog', dataRoute:'catalog DISCOVERED, US securities flags, no routing', status:'CATALOG', paper:true, risk:'issuer/liquidity/securities law' },
];
export const NFT_COLLECTIONS = [
  { name:'CryptoPunks', chain:'Ethereum', floor:'NO_DATA', volume:'NO_DATA', flags:'blue-chip claim UNVERIFIED in-app; verify contract address' },
  { name:'Bored Ape Yacht Club', chain:'Ethereum', floor:'NO_DATA', volume:'NO_DATA', flags:'verify contract; impersonator scams common' },
  { name:'Pudgy Penguins', chain:'Ethereum', floor:'NO_DATA', volume:'NO_DATA', flags:'verify contract' },
  { name:'Mad Lads', chain:'Solana', floor:'NO_DATA', volume:'NO_DATA', flags:'verify mint authority' },
  { name:'Ordinal collections', chain:'Bitcoin', floor:'NO_DATA', volume:'NO_DATA', flags:'inscription provenance check owed' },
];
export const NFT_RULES = 'Mint/buy prepare-only, owner signs. Never sign blind. Floor/volume NO_DATA until keyless lawful leg probed. Scam flags: fake mint sites, impersonators, wash trading, illiquidity. Paper arena + gallery in Free Roam/home (design inside).';
export function assetUniverseProblems(): string[] {
  const ids = ASSET_UNIVERSE.map((r) => r.id);
  const p: string[] = [];
  if (new Set(ids).size !== ids.length) p.push('dup class');
  const sorted = [...ids].sort();
  if (JSON.stringify(ids) !== JSON.stringify(sorted)) p.push('not A-Z');
  return p;
}

/* In-depth ingredients review (owner Dec 25 21:05 EST): every
 * category checked for data/charts/paper/alerts/bots/tax/risk/
 * plain-words education/accessibility. Missing = named owed,
 * never claimed. */
export const INGREDIENTS = ['data','charts','paper','alerts','bots','tax','risk','education','accessibility'] as const;
export function ingredientsFor(r: AssetClassRow): Record<string,string> {
  const live = r.status === 'LIVE_KEYLESS' || r.status === 'GATEWAY';
  return {
    data: r.dataRoute,
    charts: live ? 'quote/history where feed wired; else NO_DATA' : 'NO_DATA — catalog only',
    paper: r.paper ? 'paper arena/watchlist' : 'NO_DATA',
    alerts: live ? 'price alert on verified quote' : 'NO_DATA until data leg',
    bots: 'STAR+Tribes prepare-only, caps/stops',
    tax: 'tax center lots/export where applicable; else education',
    risk: r.risk,
    education: 'plain-words: what it is, how money made/lost, downside named',
    accessibility: '56px targets, huge text, Eye Comfort, read-aloud friendly',
  };
}
export function ingredientGaps(): { id: string; missing: string[] }[] {
  return ASSET_UNIVERSE.map((r) => {
    const ing = ingredientsFor(r);
    const missing = INGREDIENTS.filter((k) => ing[k].includes('NO_DATA'));
    return { id: r.id, missing: [...missing] };
  }).filter((g) => g.missing.length > 0);
}
