// Master Connection Encyclopedia — 140 categories (14 domains x 10).
// Generated from domain rows x category list (identical entries to
// the explicit table; compact so bundle ceiling holds).
// Providers/fallback/STAR commands. Honest status, free/no-card first, CAN_EXECUTE=false.
export const ENCYCLOPEDIA_CAN_EXECUTE=false as const;
export interface ConnectionCategory{id:string;domain:string;category:string;provider:string;fallback:string;starCommand:string;status:'KEYLESS_LIVE'|'OWNER_GATED'|'NOT_CONNECTED'|'LOCAL'}
const CATS=['live feed','historical','search','alerts','websocket','REST API','webhook','cache','health check','fallback route'];
/* [domain, provider, fallback, kind] kind: K keyless-live cats, O owner-gated, N not-connected */
const DOMAINS:[string,string,string,string][]=[
 ['Crypto prices','CoinGecko/DexScreener','CoinPaprika -> Kraken WS -> NO_DATA','K'],
 ['DEX pools','DexScreener/GeckoTerminal','DefiLlama -> NO_DATA','K'],
 ['Blockchain RPC','Public RPCs','Fallback RPC -> Blockscout -> NO_DATA','K'],
 ['Wallets read-only','Block explorers','RPC balance read -> NO_DATA (owner connects)','O'],
 ['Yield','DefiLlama Yields','Protocol docs -> NO_DATA','K'],
 ['News','Hacker News/RSS','Spaceflight News -> NO_DATA','K'],
 ['Weather','Open-Meteo/NWS','NOAA -> NO_DATA','K'],
 ['Maps geo','OpenStreetMap','Overpass -> cached -> NO_DATA','K'],
 ['Transport','CityBikes/GTFS','OSM -> NO_DATA','K'],
 ['Finance markets','Frankfurter FX','Treasury Fiscal -> NO_DATA','K'],
 ['Sports','Public feeds','RSS -> NO_DATA','K'],
 ['Cloud hosting','Cloudflare/Netlify','Railway -> Render BLOCKED -> local','N'],
 ['AI models','Owner-key seams','Local brain labelled -> NO_DATA','O'],
 ['Earning','Honeygain queue','Swagbucks -> NO_DATA never $0','O'],
];
export const CONNECTION_ENCYCLOPEDIA: ConnectionCategory[] = DOMAINS.flatMap(([domain,provider,fallback,kind],di) =>
  CATS.map((category,ci) => ({
    id: `CE-${String(di*10+ci+1).padStart(3,'0')}`, domain, category, provider, fallback,
    starCommand: `STAR, show ${domain.toLowerCase()} ${category}`,
    status: ci===7 ? 'LOCAL' as const
      : kind==='O' ? 'OWNER_GATED' as const
      : kind==='K' && [0,2,5].includes(ci) ? 'KEYLESS_LIVE' as const
      : 'NOT_CONNECTED' as const,
  })));
export const ENCYCLOPEDIA_DOMAINS=[...new Set(CONNECTION_ENCYCLOPEDIA.map(c=>c.domain))];
export function searchEncyclopedia(q:string){const s=q.toLowerCase();return CONNECTION_ENCYCLOPEDIA.filter(c=>(c.domain+' '+c.category+' '+c.provider).toLowerCase().includes(s));}
export function parseStarConnectionCommand(text:string){const s=text.toLowerCase().replace(/^star[, ]*/, '');const hit=CONNECTION_ENCYCLOPEDIA.find(c=>s.includes(c.domain.toLowerCase())&&s.includes(c.category));return hit?{action:'OPEN_CATEGORY',id:hit.id,fallback:hit.fallback}:{action:'NO_MATCH',id:null,fallback:'NO_DATA — ask STAR to list domains'};}
export function validateEncyclopedia(){const e:string[]=[];if(CONNECTION_ENCYCLOPEDIA.length!==140)e.push('140');if(new Set(CONNECTION_ENCYCLOPEDIA.map(c=>c.id)).size!==140)e.push('unique');if(CONNECTION_ENCYCLOPEDIA.some(c=>!c.fallback||!c.starCommand))e.push('fallback+command');return e;}
