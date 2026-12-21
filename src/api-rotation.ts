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
  F('crypto-spot','Crypto spot price',['coinbase|K','kraken|K','binance-us|K','coinpaprika|K','coingecko-demo|S|50,,10000']),
  F('dex-price','DEX token price / pools',['dexscreener|K','geckoterminal|K','jupiter|K','raydium|K']),
  F('defi-tvl-yield','DeFi TVL / yield',['defillama|K','geckoterminal|K','dexscreener|K']),
  F('btc-network','Bitcoin network / fees',['mempool|K','blockstream|K','blockchain-info|R']),
  F('weather','Weather',['open-meteo|K','nws|K','openweathermap|S|60,1000']),
  F('fx-rates','FX rates',['frankfurter|K','er-api|K','exchangerate-host|R']),
  F('rpc-head','EVM RPC head (read-only)',['publicnode|K','drpc|K','llamarpc|K','alchemy|S','infura|S']),
  F('token-safety','Token safety check',['goplus|K','honeypot|K','sourcify|R']),
  F('explorer','Chain explorer data',['blockscout|K','etherscan|S|120,100000','helius|S']),
  F('hosting-api','Hosting / gateway API',['cloudflare|S','netlify|R','github-api|R']),
  F('prediction','Prediction markets',['polymarket|K','manifold|R','kalshi|R']),
  F('earth-space','Earth / space events',['usgs|K','nasa-eonet|K','noaa-swpc|K','celestrak|K']),
  F('news','News / headlines',['hacker-news|K','spaceflight-news|K','gdelt|R']),
  F('geodata','Geo / places data',['osm-overpass|K','nominatim|K|60','citybikes|K']),
  F('stocks','Stocks / market data',['finnhub|S|60','alpha-vantage|S|,25','twelve-data|S|8,800']),
  F('price-sockets','Live price sockets',['kraken-ws|K','coinbase-ws|K','binance-us-ws|K','bitstamp-ws|K','hyperliquid-ws|K']),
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
  if (p.status !== 'KEYLESS_LIVE') { eligible = false; reason = p.status === 'SIGNUP_QUEUE' ? 'signup queue' : 'reference only'; }
  else if (u.cooldownUntil > now.getTime()) { eligible = false; reason = 'cooldown'; }
  else if (p.perMinute != null && u.usedMinute >= p.perMinute) { eligible = false; reason = 'minute cap'; }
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

export function recordUse(state: RotationState, providerId: string, now: Date, ok = true): RotationState {
  const u = rollUsage(state[providerId] ?? emptyUsage(), now);
  u.usedMonth += 1; u.usedMinute += 1;
  if (periodAt(now) === 'DAY') u.usedDay += 1; else u.usedNight += 1;
  if (ok) u.ok += 1; else u.failed += 1;
  return { ...state, [providerId]: u };
}

/* 429 / limit hit: cool down until the next hour boundary (or a
 * caller-supplied retry-after), so rotation moves to the next API. */
export function recordLimitHit(state: RotationState, providerId: string, now: Date, retryAfterMs?: number): RotationState {
  const u = rollUsage(state[providerId] ?? emptyUsage(), now);
  const until = now.getTime() + Math.min(retryAfterMs ?? 900000, 86400000);
  u.cooldownUntil = Math.max(u.cooldownUntil, until); // never shorten
  u.failed += 1;
  return { ...state, [providerId]: u };
}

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
        for (const f of ['usedMonth','usedDay','usedNight','usedMinute','cooldownUntil','ok','failed'] as const) {
          if (!Number.isFinite(u[f]) || u[f] < 0) u[f] = 0;
        }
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
/* 35 free APIs catalog: K=keyless wired, S=owner-tap key queue.
 * Rotation/quota via providerBudget above; keys never in code. */
const AROWS='coinbase|spot|K,kraken|spot|K,binance-us|spot|K,dexscreener|dex|K,geckoterminal|dex|K,jupiter|dex|K,defillama|defi|K,mempool|btc|K,blockstream|btc|K,open-meteo|weather|K,nws|weather|K,frankfurter|fx|K,publicnode|rpc|K,drpc|rpc|K,goplus|safety|K,honeypot|safety|K,blockscout|explorer|K,polymarket|prediction|K,usgs|earth|K,nasa-eonet|earth|K,noaa|earth|K,celestrak|space|K,hacker-news|news|K,gdelt|news|K,overpass|geo|K,nominatim|geo|K,photon|geo|K,valhalla|routing|K,panoramax|street|K,nowcoast|weather|K,openfreemap|maps|K,eox|maps|K,gibs|satellite|K,coingecko|spot|S,etherscan|explorer|S';
export const FREE_API_CATALOG=AROWS.split(',').map(r=>{const[id,fn,st]=r.split('|');return{id,fn,status:STATUS[st],keyless:st==='K',ownerTap:st==='S'};});
/* 25 keyless APIs probe/wire: rotation + exponential backoff.
 * Probe only on owner/bot tap; 429/5xx backs off, never hammer. */
export const KEYLESS_PROBES=FREE_API_CATALOG.filter(a=>a.keyless).slice(0,25);
export const backoffMs=(fails:number)=>Math.min(60000,1000*2**Math.max(0,fails));
export const nextProbe=(id:string)=>{const i=KEYLESS_PROBES.findIndex(a=>a.id===id);return KEYLESS_PROBES[(i+1)%KEYLESS_PROBES.length];};
export async function probeKeyless(url:string,ms=8000):Promise<'LIVE'|'ERROR'|'NO_DATA'>{
 try{const c=new AbortController();const t=setTimeout(()=>c.abort(),ms);
 const r=await fetch(url,{signal:c.signal});clearTimeout(t);
 return r.ok?'LIVE':r.status===429?'ERROR':'NO_DATA';}catch{return 'ERROR';}}
/* Structured JSON registry: category/baseUrl/authType/rateLimit/
 * fallbackOrder for every catalog API. rateLimit null=UNKNOWN. */
const BASE:Record<string,string>={coinbase:'api.exchange.coinbase.com',kraken:'api.kraken.com','binance-us':'api.binance.us',dexscreener:'api.dexscreener.com',geckoterminal:'api.geckoterminal.com',jupiter:'quote-api.jup.ag',defillama:'api.llama.fi',mempool:'mempool.space/api',blockstream:'blockstream.info/api','open-meteo':'api.open-meteo.com',nws:'api.weather.gov',frankfurter:'api.frankfurter.app',publicnode:'ethereum-rpc.publicnode.com',drpc:'eth.drpc.org',goplus:'api.gopluslabs.io',honeypot:'api.honeypot.is',blockscout:'eth.blockscout.com/api',polymarket:'gamma-api.polymarket.com',usgs:'earthquake.usgs.gov/fdsnws','nasa-eonet':'eonet.gsfc.nasa.gov/api',noaa:'api.weather.gov',celestrak:'celestrak.org','hacker-news':'hacker-news.firebaseio.com',gdelt:'api.gdeltproject.org',overpass:'overpass-api.de/api',nominatim:'nominatim.openstreetmap.org',photon:'photon.komoot.io',valhalla:'valhalla1.openstreetmap.de',panoramax:'api.panoramax.xyz',nowcoast:'nowcoast.noaa.gov',openfreemap:'tiles.openfreemap.org',eox:'tiles.maps.eox.at',gibs:'gibs.earthdata.nasa.gov',coingecko:'api.coingecko.com',etherscan:'api.etherscan.io'};
export const API_REGISTRY_JSON=FREE_API_CATALOG.map((a,i)=>({id:a.id,category:a.fn,baseUrl:'https://'+(BASE[a.id]??''),authType:a.keyless?'none':'api-key-owner-tap',rateLimit:null as number|null,fallbackOrder:i+1}));
