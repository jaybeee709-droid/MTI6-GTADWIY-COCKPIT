/* API Rotation — every function gets at least 3 providers, rotated
 * by calculated limit headroom (owner Dec 20, 2026).
 *
 * Budget math, per provider:
 *   month cap -> remaining this month -> spread over days left in
 *   month (today included) -> today's allowance -> split day/night
 *   (DAY 06:00-18:00 local gets DAY_SHARE, NIGHT gets the rest)
 *   -> period allowance. The chooser picks the provider with the
 *   most period headroom left; ties break by priority, then by
 *   least used. A 429 puts a provider in cooldown; exhausted or
 *   cooling providers are skipped, never hammered.
 *
 * Honesty: a cap we do not know is null = UNKNOWN, never invented
 * and never shown as unlimited. Unknown-cap providers rotate by
 * least-used + health. Signup-queue providers are listed for the
 * rotation plan but never chosen until the owner connects them
 * (free/no-card, his tap, keys his hands). CAN_EXECUTE=false. */

export type ProviderStatus = 'KEYLESS_LIVE' | 'SIGNUP_QUEUE' | 'REFERENCE';
export interface RotationProvider {
  id: string; name: string; status: ProviderStatus;
  perMinute: number | null; perDay: number | null; perMonth: number | null;
}
export interface RotationFunction { id: string; label: string; providers: RotationProvider[] }

/* Compact rows: 'id|K/S/R|perMinute,perDay,perMonth' (name from id;
 * K=keyless live, S=signup queue, R=reference; blank cap=UNKNOWN). */
const STATUS: Record<string, ProviderStatus> = { K: 'KEYLESS_LIVE', S: 'SIGNUP_QUEUE', R: 'REFERENCE' };
const F = (id: string, label: string, rows: string[]): RotationFunction => ({
  id, label,
  providers: rows.map(r => {
    const [pid, st, caps = ''] = r.split('|');
    const name = pid.replace(/-/g, ' ');
    const [a, b, c] = caps.split(',').map(v => (v ? Number(v) : null));
    return { id: pid, name, status: STATUS[st], perMinute: a ?? null, perDay: b ?? null, perMonth: c ?? null };
  }),
});

export const ROTATION_FUNCTIONS: RotationFunction[] = [
  F('crypto-spot','Crypto spot',['coinbase|K','kraken|K','binance-us|K','coinpaprika|K','coingecko-demo|S|50,,10000']),
  F('dex-price','DEX price',['dexscreener|K','geckoterminal|K','jupiter|K','raydium|K']),
  F('defi-tvl-yield','DeFi TVL',['defillama|K','geckoterminal|K','dexscreener|K']),
  F('btc-network','BTC network',['mempool|K','blockstream|K','blockchain-info|R']),
  F('weather','Weather',['open-meteo|K','nws|K','openweathermap|S|60,1000']),
  F('fx-rates','FX rates',['frankfurter|K','er-api|K','exchangerate-host|R']),
  F('rpc-head','EVM RPC head',['publicnode|K','drpc|K','llamarpc|K','alchemy|S','infura|S','ankr|S','quicknode|S']),
  F('token-safety','Token safety',['goplus|K','honeypot|K','sourcify|R']),
  F('explorer','Explorer',['blockscout|K','etherscan|S|120,100000','helius|S']),
  F('hosting-api','Hosting API',['cloudflare|S','netlify|R','github-api|R']),
  F('prediction','Prediction',['polymarket|K','manifold|R','kalshi|R']),
  F('earth-space','Earth/space',['usgs|K','nasa-eonet|K','noaa-swpc|K','celestrak|K']),
  F('news','News',['hacker-news|K','spaceflight-news|K','gdelt|R']),
  F('geodata','Geo/places',['osm-overpass|K','nominatim|K|60','citybikes|K']),
  F('stocks','Stocks',['finnhub|S|60','alpha-vantage|S|,25','twelve-data|S|8,800']),
  F('price-sockets','Price sockets',['kraken-ws|K','coinbase-ws|K','binance-us-ws|K','bitstamp-ws|K','hyperliquid-ws|K']),
  F('sports','Sports',['thesportsdb|K|30','nhl|K','openf1|K|30','jolpica-f1|K','api-sports|S|,100']),
  F('media','Media',['tvmaze|K','musicbrainz|K','itunes|K','pokeapi|K','rick-morty|K']),
  F('space-aviation','Space/aviation',['opensky|K|,400','met-norway|K','usgs-water|K','nasa|S','spacenexus|S|,100']),
  F('monitoring','Monitoring',['uptimerobot|S','posthog|S','better-stack|S','sentry|S','checkly|S']),
  F('qr-security','QR/security',['goqr|K','quickchart|K','nvd-cve|K','pwned-passwords|K','brevo|S|,300']),
];

export const DAY_SHARE = 0.7; // day period gets 70% of today's allowance
export type Period = 'DAY' | 'NIGHT';
export const periodAt = (d: Date): Period => (d.getHours() >= 6 && d.getHours() < 18 ? 'DAY' : 'NIGHT');

export interface ProviderUsage {
  monthKey: string; usedMonth: number;
  dayKey: string; usedDay: number; usedNight: number;
  minuteKey: string; usedMinute: number;
  cooldownUntil: number; ok: number; failed: number;
}
export type RotationState = Record<string, ProviderUsage>;
const emptyUsage = (): ProviderUsage => ({
  monthKey: '', usedMonth: 0, dayKey: '', usedDay: 0, usedNight: 0,
  minuteKey: '', usedMinute: 0, cooldownUntil: 0, ok: 0, failed: 0,
});
const monthKey = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}`;
const dayKey = (d: Date) => `${monthKey(d)}-${d.getDate()}`;
const minuteKey = (d: Date) => `${dayKey(d)} ${d.getHours()}:${d.getMinutes()}`;

/* Roll counters into the current windows; stale windows reset. */
export function rollUsage(u: ProviderUsage, now: Date): ProviderUsage {
  const out = { ...u };
  if (out.monthKey !== monthKey(now)) { out.monthKey = monthKey(now); out.usedMonth = 0; }
  if (out.dayKey !== dayKey(now)) { out.dayKey = dayKey(now); out.usedDay = 0; out.usedNight = 0; }
  if (out.minuteKey !== minuteKey(now)) { out.minuteKey = minuteKey(now); out.usedMinute = 0; }
  return out;
}

export interface ProviderBudget {
  provider: RotationProvider;
  eligible: boolean; reason: string;
  usedMonth: number; usedPeriod: number;
  monthRemaining: number | null; // null = cap UNKNOWN
  todayAllowance: number | null; periodAllowance: number | null;
  periodRemaining: number | null; headroomRatio: number | null;
  daysLeftInMonth: number; period: Period;
}

export function providerBudget(p: RotationProvider, raw: ProviderUsage | undefined, now: Date): ProviderBudget {
  const u = rollUsage(raw ?? emptyUsage(), now);
  const period = periodAt(now);
  const usedPeriod = period === 'DAY' ? u.usedDay : u.usedNight;
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const daysLeftInMonth = daysInMonth - now.getDate() + 1;
  // Tightest known cap drives the allowance: month spread over days
  // left, else the day cap; period split applies to either.
  let monthRemaining: number | null = null;
  let todayAllowance: number | null = null;
  if (p.perMonth != null) {
    monthRemaining = Math.max(0, p.perMonth * 0.8 - u.usedMonth); // 20% reserve never spent
    todayAllowance = monthRemaining / daysLeftInMonth;
  }
  if (p.perDay != null) {
    const dayLeft = Math.max(0, p.perDay - u.usedDay - u.usedNight);
    todayAllowance = todayAllowance == null ? dayLeft : Math.min(todayAllowance, dayLeft);
  }
  const periodAllowance = todayAllowance == null ? null
    : todayAllowance * (period === 'DAY' ? DAY_SHARE : 1 - DAY_SHARE);
  const periodRemaining = periodAllowance == null ? null
    : Math.max(0, periodAllowance - usedPeriod);
  const headroomRatio = periodAllowance == null || periodAllowance === 0 ? null
    : (periodRemaining ?? 0) / periodAllowance;

  let eligible = true; let reason = 'ready';
  if (p.status !== 'KEYLESS_LIVE') { eligible = false; reason = p.status === 'SIGNUP_QUEUE' ? 'queued' : 'reference'; }
  else if (u.cooldownUntil > now.getTime()) { eligible = false; reason = 'cooldown'; }
  else if (p.perMinute != null && u.usedMinute >= p.perMinute) { eligible = false; reason = 'min cap'; }
  else if (periodRemaining != null && periodRemaining <= 0) { eligible = false; reason = 'allowance used'; }

  return { provider: p, eligible, reason, usedMonth: u.usedMonth, usedPeriod,
    monthRemaining, todayAllowance, periodAllowance, periodRemaining,
    headroomRatio, daysLeftInMonth, period };
}

export interface RotationChoice {
  fn: RotationFunction; period: Period;
  chosen: ProviderBudget | null; // null = none eligible, honest NO_DATA
  budgets: ProviderBudget[];
}

/* Choose: eligible first; known-cap by headroom ratio, unknown-cap
 * by least used this period; known-cap ahead of unknown only when
 * it still has headroom. Deterministic, no randomness. */
export function chooseProvider(fn: RotationFunction, state: RotationState, now: Date): RotationChoice {
  const budgets = fn.providers.map(p => providerBudget(p, state[p.id], now));
  const eligible = budgets.filter(b => b.eligible);
  const score = (b: ProviderBudget) =>
    b.headroomRatio != null ? 1 + b.headroomRatio : 1 / (1 + b.usedPeriod);
  eligible.sort((a, b) => score(b) - score(a) || a.usedPeriod - b.usedPeriod);
  return { fn, period: periodAt(now), chosen: eligible[0] ?? null, budgets };
}

const bump=(state:RotationState,id:string,now:Date,fn:(u:ProviderUsage)=>void):RotationState=>{
  const u=rollUsage(state[id]??emptyUsage(),now); fn(u); return {...state,[id]:u};};
export const recordUse=(state:RotationState,id:string,now:Date,ok=true)=>bump(state,id,now,u=>{
  u.usedMonth++; u.usedMinute++;
  if(periodAt(now)==='DAY')u.usedDay++; else u.usedNight++;
  if(ok)u.ok++; else u.failed++;});
/* 429: cooldown (retry-after capped, never shortened), rotate next. */
export const recordLimitHit=(state:RotationState,id:string,now:Date,retryAfterMs?:number)=>bump(state,id,now,u=>{
  u.cooldownUntil=Math.max(u.cooldownUntil,now.getTime()+Math.min(retryAfterMs??900000,86400000)); u.failed++;});

export const ROTATION_KEY = 'mti6_api_rotation_v1';
export function loadRotation(): RotationState {
  try {
    const raw = localStorage.getItem(ROTATION_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, Partial<ProviderUsage>>;
    const out: RotationState = {};
    for (const [k, v] of Object.entries(parsed ?? {})) {
      if (v && typeof v === 'object') {
        const u = { ...emptyUsage(), ...v };
        for (const f of Object.keys(u) as (keyof ProviderUsage)[])
          if (typeof emptyUsage()[f] === 'number' && !(Number(u[f]) >= 0)) (u[f] as number) = 0;
        out[k] = u;
      }
    }
    return out;
  } catch { return {}; }
}
export function saveRotation(state: RotationState): void {
  try { localStorage.setItem(ROTATION_KEY, JSON.stringify(state)); } catch { /* in-session only */ }
}


/* Master quota governor: thresholds on period-allowance used ratio
 * (day/night allowance axis — early rotation is the point; distinct
 * from quota-config monthly-budget warn .75/critical .9/block 1.0,
 * which still governs monthly spend with its reserve).
 * WATCH >=70% used, ROTATE >=85% (fail over to next API early,
 * before the hard cap), CRITICAL >=95% (slow down / queue),
 * EXHAUSTED = none eligible. Unknown cap = UNKNOWN level, governed
 * by least-used rotation + cooldown, never claimed safe. */
export const GOVERNOR_THRESHOLDS = { watch: 0.7, rotate: 0.85, critical: 0.95 } as const;
export type GovernorLevel = 'NORMAL' | 'WATCH' | 'ROTATE' | 'CRITICAL' | 'EXHAUSTED' | 'UNKNOWN';
export function governorLevel(b: ProviderBudget | null): GovernorLevel {
  if (!b || !b.eligible) return 'EXHAUSTED';
  if (b.headroomRatio == null) return 'UNKNOWN';
  const used = 1 - b.headroomRatio;
  return used >= GOVERNOR_THRESHOLDS.critical ? 'CRITICAL'
    : used >= GOVERNOR_THRESHOLDS.rotate ? 'ROTATE'
    : used >= GOVERNOR_THRESHOLDS.watch ? 'WATCH' : 'NORMAL';
}
export interface GovernorDecision {
  choice: RotationChoice; level: GovernorLevel;
  action: 'USE' | 'USE_WATCH' | 'FAILOVER_EARLY' | 'SLOW_QUEUE' | 'NO_PROVIDER';
  eligibleCount: number; nextReset: string;
}
export function governorDecision(fn: RotationFunction, state: RotationState, now: Date): GovernorDecision {
  const choice = chooseProvider(fn, state, now);
  const level = governorLevel(choice.chosen);
  const eligibleCount = choice.budgets.filter(b => b.eligible).length;
  const nextHour = new Date(now); nextHour.setMinutes(60, 0, 0);
  return {
    choice, level, eligibleCount,
    action: !choice.chosen ? 'NO_PROVIDER'
      : level === 'CRITICAL' ? 'SLOW_QUEUE'
      : level === 'ROTATE' ? 'FAILOVER_EARLY'
      : level === 'WATCH' ? 'USE_WATCH' : 'USE',
    nextReset: nextHour.toISOString(),
  };
}
/* Registry: governor state of every function at once. */
export function governorRegistry(state: RotationState, now: Date) {
  const rows = ROTATION_FUNCTIONS.map(fn => {
    const d = governorDecision(fn, state, now);
    return { functionId: fn.id, label: fn.label, level: d.level, action: d.action,
      chosen: d.choice.chosen?.provider.name ?? null, eligibleCount: d.eligibleCount,
      providers: fn.providers.length };
  });
  const byLevel = (l: GovernorLevel) => rows.filter(r => r.level === l).length;
  return { rows, period: periodAt(now),
    normal: byLevel('NORMAL'), watch: byLevel('WATCH'), rotate: byLevel('ROTATE'),
    critical: byLevel('CRITICAL'), exhausted: byLevel('EXHAUSTED'), unknown: byLevel('UNKNOWN') };
}
/* Free API catalog (35 + 30 batch Dec 20, merged unique=64;
 * publicnode/blockscout already present). Rows id|fn|K/S|host.
 * K=keyless wired/probe, S=owner-tap key queue, keys never in code.
 * Server-only keys (never frontend): api-sports spacenexus quicknode
 * helius uptimerobot better-stack checkly brevo. QuickNode free is a
 * 1-month trial (defer tap); Ankr now requires a free key (probed);
 * Helius dashboard signup only; Better Stack/Checkly free=personal. */
const AROWS='coinbase|spot|K|api.exchange.coinbase.com,kraken|spot|K|api.kraken.com,binance-us|spot|K|api.binance.us,dexscreener|dex|K|api.dexscreener.com,geckoterminal|dex|K|api.geckoterminal.com,jupiter|dex|K|quote-api.jup.ag,defillama|defi|K|api.llama.fi,mempool|btc|K|mempool.space/api,blockstream|btc|K|blockstream.info/api,open-meteo|weather|K|api.open-meteo.com,nws|weather|K|api.weather.gov,frankfurter|fx|K|api.frankfurter.app,publicnode|rpc|K|ethereum-rpc.publicnode.com,drpc|rpc|K|eth.drpc.org,goplus|safety|K|api.gopluslabs.io,honeypot|safety|K|api.honeypot.is,blockscout|explorer|K|eth.blockscout.com/api,polymarket|prediction|K|gamma-api.polymarket.com,usgs|earth|K|earthquake.usgs.gov/fdsnws,nasa-eonet|earth|K|eonet.gsfc.nasa.gov/api,noaa|earth|K|api.weather.gov,celestrak|space|K|celestrak.org,hacker-news|news|K|hacker-news.firebaseio.com,gdelt|news|K|api.gdeltproject.org,overpass|geo|K|overpass-api.de/api,nominatim|geo|K|nominatim.openstreetmap.org,photon|geo|K|photon.komoot.io,valhalla|routing|K|valhalla1.openstreetmap.de,panoramax|street|K|api.panoramax.xyz,nowcoast|weather|K|nowcoast.noaa.gov,openfreemap|maps|K|tiles.openfreemap.org,eox|maps|K|tiles.maps.eox.at,gibs|satellite|K|gibs.earthdata.nasa.gov,coingecko|spot|S|api.coingecko.com,etherscan|explorer|S|api.etherscan.io,thesportsdb|sports|K|www.thesportsdb.com,nhl|sports|K|api-web.nhle.com,openf1|sports|K|api.openf1.org,jolpica-f1|sports|K|api.jolpi.ca,api-sports|sports|S|v3.football.api-sports.io,tvmaze|media|K|api.tvmaze.com,musicbrainz|media|K|musicbrainz.org,itunes|media|K|itunes.apple.com,pokeapi|media|K|pokeapi.co,rick-morty|media|K|rickandmortyapi.com,nasa|space|S|api.nasa.gov,spacenexus|space|S|spacenexus.us,opensky|space|K|opensky-network.org,met-norway|space|K|api.met.no,usgs-water|space|K|waterservices.usgs.gov,quicknode|rpc|S|www.quicknode.com,ankr|rpc|S|rpc.ankr.com,routescan|explorer|K|api.routescan.io,helius|rpc|S|dashboard.helius.dev,uptimerobot|monitor|S|api.uptimerobot.com,posthog|monitor|S|us.posthog.com,better-stack|monitor|S|betterstack.com,sentry|monitor|S|sentry.io,checkly|monitor|S|api.checklyhq.com,goqr|qr-sec|K|api.qrserver.com,quickchart|qr-sec|K|quickchart.io,nvd-cve|qr-sec|K|services.nvd.nist.gov,pwned-passwords|qr-sec|K|api.pwnedpasswords.com,brevo|qr-sec|S|api.brevo.com';
export const FREE_API_CATALOG=AROWS.split(',').map(r=>{const[id,fn,st,host]=r.split('|');return{id,fn,host,status:STATUS[st],keyless:st==='K',ownerTap:st==='S'};});
/* Dec 20 batch of 30 (6 categories x5), incl. 2 already catalogued. */
export const FREE_API_BATCH30=[...FREE_API_CATALOG.slice(35),FREE_API_CATALOG[12]];
/* Keyless probe rotation + exponential backoff; probe on tap only,
 * 429/5xx backs off, never hammer. Batch probes = its keyless set. */
export const KEYLESS_PROBES=FREE_API_CATALOG.filter(a=>a.keyless).slice(0,25);
export const BATCH30_PROBES=FREE_API_BATCH30.filter(a=>a.keyless);
export const backoffMs=(fails:number)=>Math.min(60000,1000*2**Math.max(0,fails));
export const nextProbe=(id:string)=>{const i=KEYLESS_PROBES.findIndex(a=>a.id===id);return KEYLESS_PROBES[(i+1)%KEYLESS_PROBES.length];};
export async function probeKeyless(url:string,ms=8000):Promise<'LIVE'|'ERROR'|'NO_DATA'>{
 try{const c=new AbortController();const t=setTimeout(()=>c.abort(),ms);
 const r=await fetch(url,{signal:c.signal});clearTimeout(t);
 return r.ok?'LIVE':r.status===429?'ERROR':'NO_DATA';}catch{return 'ERROR';}}
/* Structured JSON registry for every catalog API; rateLimit
 * null=UNKNOWN, server keys flagged, never shipped to frontend. */
const SERVER_KEYS=new Set('api-sports spacenexus quicknode helius brevo uptimerobot better-stack checkly'.split(' '));
/* Social/camera/traffic/wireless: public/infrastructure/aggregate
 * only. No identity, face, plate, precise home, or tracking people/
 * vehicles. Road511 trial=REFERENCE, never counted free. */
const TID='bluesky,mastodon,youtube,lemmy,pixelfed,socialapi,zernio,road511,511ny,nyc-dot,sf511,socrata-311,nyc-open-data,openaq,airnow,guardian,nyt,newsdata,gnews,adsb-lol,aishub,rtl-sdr,httpbin,activepieces'.split(',');
const TCAT='social,social,social,social,social,social,social,camera,camera,camera,transit,city,city,air,air,news,news,news,news,wireless,wireless,wireless,glue,glue'.split(',');
const TST='KK SKRRRRSRSKKSSSSSSKRRKS'.replace(/ /g,'');
export const LIVE_TOWN_APIS=TID.map((id,i)=>({id,category:TCAT[i],status:STATUS[TST[i]],privacy:'NO_TRACKING'}));
const TB='public.api.bsky.app,mastodon.social/api/v1,googleapis.com/youtube/v3,lemmy.world/api/v3,pixelfed.social,socialapi.ai,zernio.com,api.road511.com,511ny.org,webcams.nyctmc.org,api.511.org,data.cityofnewyork.us,data.cityofnewyork.us,api.openaq.org/v3,airnowapi.org,content.guardianapis.com,api.nytimes.com,newsdata.io,gnews.io,api.adsb.lol,data.aishub.net,rtl-sdr.com,httpbin.org,activepieces.com'.split(',');
const LIVE_TOWN_JSON=LIVE_TOWN_APIS.map((a,i)=>({id:a.id,category:a.category,baseUrl:'https://'+TB[i],authType:a.status==='KEYLESS_LIVE'?'none':a.status==='SIGNUP_QUEUE'?'api-key-owner-tap':'reference',rateLimit:null as number|null,fallbackOrder:i+1}));
export const API_REGISTRY_JSON=[...FREE_API_CATALOG.map((a,i)=>({id:a.id,category:a.fn,baseUrl:'https://'+a.host,authType:a.keyless?'none':SERVER_KEYS.has(a.id)?'api-key-owner-tap-server':'api-key-owner-tap',rateLimit:null as number|null,fallbackOrder:i+1})),...LIVE_TOWN_JSON];
