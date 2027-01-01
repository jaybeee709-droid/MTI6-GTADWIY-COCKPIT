/**
 * Research Jan 1, 2027 — clean keyless prepare + catalog/warnings/tap.
 * Licence/probe verified from primary pages 2027-01-01 (Lane B);
 * NO endpoint probed yet: every leg CONFIGURED_UNTESTED, never LIVE.
 * No signup/key/wallet/trade. DISCOVERED != VERIFIED. UNKNOWN never zero.
 * Warnings lead "Not us — only if you hold it" (owner rule).
 */
export const RESEARCH20270101_DATE = '2027-01-01' as const;
export const RESEARCH20270101_CAN_EXECUTE = false as const;
export const RESEARCH20270101_NOT_US_LEAD = 'Not us — only if you hold it' as const;

export interface KeylessLeg20270101 {
  id: string; name: string; state: 'CONFIGURED_UNTESTED';
  baseUrl: string; probeUrl: string; auth: 'NONE';
  licence: string; rateLimit: string; freshness: string;
  attribution: string; risks: string; sourceUrl: string;
  faded: false; inert: false; canExecute: false;
}
const leg = (l: Omit<KeylessLeg20270101, 'state'|'auth'|'faded'|'inert'|'canExecute'>): KeylessLeg20270101 =>
  ({ ...l, state: 'CONFIGURED_UNTESTED', auth: 'NONE', faded: false, inert: false, canExecute: false });

export const RESEARCH20270101_LEGS: readonly KeylessLeg20270101[] = [
  leg({ id: 'coinmarketcap.keyless', name: 'CoinMarketCap Keyless Public API',
    baseUrl: 'https://pro-api.coinmarketcap.com/public-api',
    probeUrl: 'https://pro-api.coinmarketcap.com/public-api/v2/simple/price?symbol=BTC,ETH&convert=USD',
    licence: 'UNKNOWN for keyless/commercial — personal/prototype only until terms verified in full; attribution required by us regardless',
    rateLimit: 'IP-shared pool, ceiling UNKNOWN; 429 = hard stop, wait Retry-After (<=60s)',
    freshness: 'CONFIGURED_UNTESTED — vendor-claimed real-time, not LIVE; label retrieval time after dated probe',
    attribution: 'Market data: CoinMarketCap (keyless public API), retrieved <date>.',
    risks: '37 endpoints listed (20 standard + 17 DEX; marketing counts drift 35-37, recount at probe); shared egress IP may be throttled; never sole provider; resolve IDs via map, never symbol alone; DEX holder POST endpoints excluded',
    sourceUrl: 'https://coinmarketcap.com/api/documentation/pro-api-reference/keyless-public-api' }),
  leg({ id: 'uogw.weather', name: 'UOGW Unified Open Global Weather',
    baseUrl: 'https://raw.githubusercontent.com/Midwest-Stratospheric/Unified-Open-Global-Weather/main/',
    probeUrl: 'https://raw.githubusercontent.com/Midwest-Stratospheric/Unified-Open-Global-Weather/main/data/latest/hub-endpoints.json',
    licence: 'CC BY 4.0 curated layer; upstream observations keep agency terms',
    rateLimit: '<=1 req/s sustained, cache; files change daily, no polling',
    freshness: 'DAILY SNAPSHOT — never LIVE, never warnings; show payload date_utc',
    attribution: 'Weather snapshot: Unified Open Global Weather (UOGW), Aerostratospheric Incorporated, CC BY 4.0, DOI 10.57967/hf/10335; underlying observations (c) original providers.',
    risks: '38 datasets; anomaly flags research-only, not NWS warnings; pin release tag for reproducibility; site catalog has no CORS (server only)',
    sourceUrl: 'https://www.aerostratospheric.com/developers/uogw-api.html' }),
  leg({ id: 'perilscore.hazard', name: 'PerilScore open hazard',
    baseUrl: 'https://api.perilscore.com/v1',
    probeUrl: 'https://api.perilscore.com/v1/lookup?lat=40.015&lon=-105.2705',
    licence: 'CC BY 4.0, commercial with credit; upstream NOAA/FEMA/USGS/USFS notices apply',
    rateLimit: 'lookup ~30/IP/min soft ceiling, stay well under; bulk = file download, never bundle ~1.27GB pack',
    freshness: 'STATIC VERSIONED DATASET — never LIVE; pin version (files v1.0.6 / API v1.0.8)',
    attribution: 'PerilScore open-hazard, U.S. Weather and Catastrophe Hazard Index. PerilScore.com. Licensed under CC BY 4.0. https://perilscore.com/data/',
    risks: 'US only, gaps named; screening only, not insurance/underwriting; nulls stay null, never zero-fill',
    sourceUrl: 'https://perilscore.com/data/' }),
  leg({ id: 'sofia.gtfs', name: 'Sofia GTFS / GTFS-RT (surface only)',
    baseUrl: 'https://gtfs.sofiatraffic.bg/api/v1',
    probeUrl: 'https://gtfs.sofiatraffic.bg/api/v1/vehicle-positions',
    licence: 'CC BY 4.0 secondary-indicated; official reuse terms unread (captcha) — verification owed before redistribution claim',
    rateLimit: 'UNKNOWN, none published; self-cap >=30s per feed, cache static',
    freshness: 'CONFIGURED_UNTESTED realtime surface vehicles only; metro absent from realtime = timetable/NO_DATA, never interpolated live',
    attribution: 'Transit data: Urban Mobility Centre Sofia, CC BY 4.0 secondary-indicated (catalogue CC BY-SA conflict; official terms unread captcha, no redistribution claim), via sofiatraffic.bg. Surface vehicles only.',
    risks: 'Realtime protobuf alerts/trip-updates/vehicle-positions + static zip; no delay field, no calendar.txt (secondary); access tiers may tighten',
    sourceUrl: 'https://www.sofiatraffic.bg/en/info-center/gtfs-danni' }),
  leg({ id: 'orcapot.aibot', name: 'ORCAPOT AI-bot IP feed (alert-only)',
    baseUrl: 'https://orcapot.com/api/v1/public',
    probeUrl: 'https://orcapot.com/api/v1/public/aibot',
    licence: 'UNSTATED/UNKNOWN — alert-only display, no redistribution, no auto-block, no permanent blocklist',
    rateLimit: 'UNKNOWN; self-cap daily fetch, cache, expire with 30-day window',
    freshness: 'ROLLING 30-DAY WINDOW — never LIVE',
    attribution: 'AI-bot IP signal: ORCAPOT public feed, rolling 30-day window, retrieved <date>. Licence unstated — alert only.',
    risks: 'Honeypot-decoy hits, not proven malice; 54% Google cloud egress at launch; probe stores count+hash+date only, not full IP list',
    sourceUrl: 'https://blog.orcapot.com/en/we-opened-our-ai-bot-feed/' }),
];

export interface Catalog20270101 { id: string; name: string; kind: string; truth: string; sourceUrl: string; faded: true; inert: true; canExecute: false }
const cat = (id: string, name: string, kind: string, truth: string, sourceUrl: string): Catalog20270101 =>
  ({ id, name, kind, truth, sourceUrl, faded: true, inert: true, canExecute: false });

export const RESEARCH20270101_CATALOG: readonly Catalog20270101[] = [
  cat('orderly-dex', 'Orderly DEX', 'PERPS_VENUE', '130+ perps crypto/equities/gold/indices/ETFs Dec31/Jan1; US eligibility not established; faded/inert, no wallet', 'https://panews.io/articles/01a2ceb1-1055-724d-948b-98bf115a2925'),
  cat('slipway', 'Slipway', 'SPOT_DEX_WATCH', 'US-registered spot DEX scheduled Jan1 noon CT, ATOM tradeable US, SLIP stake/airdrop OFF in US; operator runs all 4 validators + market maker, ~$1k cap; watch only, no deposit', 'https://slipway.exchange/whitepaper/'),
  cat('ibit-stock-perps', 'IBIT stock perps', 'PERPS', '8 USDT pairs Dec31 incl private SPCX/ANT; US unverified, not ownership; distinct from IBIT spot ETF already catalogued', 'https://support.ibit.global/hc/en-us/articles/57180600591508-IBIT-App-Update-Announcement-2026-12-31'),
  cat('arkh-etf', 'ARK Biotech Innovation ETF (ARKH)', 'ETF', 'Launched Dec31 Cboe BZX 0.75%, ~$1m AUM, 47 stocks, non-diversified, ARKG overlap; catalog-only, no feed', 'https://etf.net/news/ark-biotech-etf-cleared-for-sale-2026-12-29'),
];

/** Ticker aliases: old -> new, faded/inert, NEVER added to wired set. */
export const RESEARCH20270101_TICKER_ALIASES: readonly { from: string; to: string; note: string; faded: true; inert: true }[] = [
  { from: 'LOPP', to: 'PWRG', note: 'Gabelli Jan1, strategy break 0.90% — never splice history', faded: true, inert: true },
  { from: 'VIDI', to: 'AIDI', note: 'Vident to Aligned Pathway Dec31', faded: true, inert: true },
  { from: 'VUSE', to: 'AUSE', note: 'Vident to Aligned Pathway Dec31', faded: true, inert: true },
  { from: 'VBND', to: 'AUSB', note: 'Vident to Aligned Pathway Dec31', faded: true, inert: true },
  { from: 'CYN', to: 'MTRB', note: 'Jan1', faded: true, inert: true },
  { from: 'HESM', to: 'RKST', note: 'Jan4', faded: true, inert: true },
  { from: 'FEGE', to: 'FEGE', note: 'fee 0.50% to 0.79% Jan1, ticker unchanged', faded: true, inert: true },
  { from: 'FEOE', to: 'FEOE', note: 'fee 0.50% to 0.79% Jan1, ticker unchanged', faded: true, inert: true },
];

export interface Warning20270101 { id: string; category: 'WARNING'|'AVOID'; lead: string; truth: string; sourceUrl: string; dated: string; faded: true; inert: true; canExecute: false; flags: readonly string[] }
const warn = (id: string, category: 'WARNING'|'AVOID', truth: string, sourceUrl: string, dated = '2027-01-01'): Warning20270101 =>
  ({ id, category, lead: RESEARCH20270101_NOT_US_LEAD, truth, sourceUrl, dated, faded: true, inert: true, canExecute: false, flags: ['DISCOVERED_NOT_VERIFIED', 'NOT_CONNECTED'] });

export const RESEARCH20270101_WARNINGS: readonly Warning20270101[] = [
  warn('relay-protocol-exploit', 'WARNING', 'or use Relay: suspected ~$10.9M exploit Jan1, all chains paused ~08:02 UTC, Relay says no user funds at risk (unconfirmed); do not send to saved Relay deposit addresses until restored; refund/claim pages = scam; Relay routes paused/NOT_CONNECTED in MTI6', 'https://cryptogazette.com/relay-protocol-pauses-all-chains-suspected-10-9m-exploit-january-1/'),
  warn('zapier-breach', 'WARNING', 'or use Zapier: breach disclosed Dec31, staff account queried Looker Mar-Jul 2026 (names/emails/hashed passwords/tickets/Zap configs); any key/token/password pasted into a Zap step = treat exposed, rotate', 'https://cybersecuritynews.com/zapier-data-breach/', '2026-12-31'),
  warn('fake-wallet-mcp-pypi', 'AVOID', 'or run it: 15 fake crypto-wallet MCP servers on PyPI impersonating MetaMask/OKX/Phantom/Rabby/Coinbase/Trust, steal wallet/SSH/cloud/.env; never install wallet MCP from PyPI', 'UNKNOWN'),
  warn('fake-vpn-apk', 'AVOID', 'or run it: fake Android VPN APK stealing wallet keys via CVE-2026-43284, sideloaded only; Play Store known publisher only, check Galaxy patch >=2026-11-05; X-VPN not named', 'UNKNOWN'),
  warn('recovery-impersonators-jan1', 'AVOID', 'Relay/Zapier/Crypto.com/Foxit/Country Garden recovery-claim impersonators; fresh drainer domains rippledesk.net, xrpldesk.io, onlinebep.live, atomicwallet.st, accesrewards.web.app, alto-swap.sbs, checkerc.com, quipchain.xyz', 'UNKNOWN'),
];

export const RESEARCH20270101_TAP_QUEUE: readonly { id: string; provider: string; truth: string; faded: true; inert: true; canExecute: false }[] = [
  { id: 'evstationdata', provider: 'EVStationData', truth: 'Email-only free key 500 req/mo, attribution; US live-status <0.1% = Status unknown, never LIVE; owner tap only, no signup started', faded: true, inert: true, canExecute: false },
  { id: 'qingchuan-meteo', provider: 'Qingchuan Meteo', truth: 'China weather/warnings key, licence audit owed, low priority; owner tap only, no signup started', faded: true, inert: true, canExecute: false },
];

export function validateResearch20270101(): string[] {
  const e: string[] = [];
  if (RESEARCH20270101_LEGS.length !== 5) e.push('legs!=5');
  if (RESEARCH20270101_CATALOG.length !== 4) e.push('catalog!=4');
  if (RESEARCH20270101_WARNINGS.length !== 5) e.push('warnings!=5');
  if (RESEARCH20270101_TAP_QUEUE.length !== 2) e.push('tap!=2');
  for (const l of RESEARCH20270101_LEGS) {
    if (l.state !== 'CONFIGURED_UNTESTED' || l.canExecute) e.push(`leg ${l.id}`);
    if (!l.probeUrl.startsWith('https://')) e.push(`probe ${l.id}`);
    if (/^LIVE/.test(l.freshness)) e.push(`live-claim ${l.id}`);
  }
  for (const w of RESEARCH20270101_WARNINGS) if (!w.lead.startsWith(RESEARCH20270101_NOT_US_LEAD)) e.push(`lead ${w.id}`);
  const ids = [...RESEARCH20270101_LEGS, ...RESEARCH20270101_CATALOG, ...RESEARCH20270101_WARNINGS, ...RESEARCH20270101_TAP_QUEUE].map((x) => x.id);
  if (new Set(ids).size !== ids.length) e.push('duplicate ids');
  return e;
}
export const RESEARCH20270101_COUNTS = {
  legs: RESEARCH20270101_LEGS.length, catalog: RESEARCH20270101_CATALOG.length,
  aliases: RESEARCH20270101_TICKER_ALIASES.length, warnings: RESEARCH20270101_WARNINGS.length,
  tapQueue: RESEARCH20270101_TAP_QUEUE.length,
} as const;
