/* MTI6 fallback feeds — Dec 31 2026 relayed sweep finds, verified
 * against each provider's own official docs on 2026-12-31 before
 * cataloguing. Repo grep first: none of the six names existed in
 * src/docs/scripts/netlify, so no duplicates. Daniel direction:
 * sweep everything for the Universal Connector, every provider
 * into its section; API keys and wallets are done WITH Daniel —
 * this file signs up for nothing, holds no key, probes nothing.
 *
 * Honest states only: CATALOG (verified real, listed, inert —
 * promotion needs its own dated probe), NOT_CONNECTED (key leg
 * owed), KEY_TAP_QUEUED (free key exists, Daniel's tap queued).
 * A find that could not be verified would row UNVERIFIED_FIND
 * with the gap named; all six verified this sweep, so none did.
 * Cost class exact vocabulary. Rate limits are the provider's
 * own published numbers or UNKNOWN — never invented, unmeasured
 * is UNKNOWN never zero. Delayed data is labelled delayed.
 * Fallback chains end NO_DATA. Execution DISABLED, canExecute
 * false, no secrets, no network. Erasable TS only. */
import type { AuthClass } from './universal-connector-registry.ts';
import { HOOKUP_RUNTIME_ROWS } from './hookup-categories-runtime.ts';

export const FALLBACK_FEEDS_20261231_EXECUTION = 'DISABLED' as const;
export function fallbackFeeds20261231CanExecute(): false { return false; }

export type FallbackFeedCostClass =
  | 'FREE_KEYLESS' | 'FREE_KEY_REQUIRED' | 'FREE_WITH_LIMITS'
  | 'FREE_WITH_ATTRIBUTION' | 'FREEMIUM' | 'UNKNOWN';
export type FallbackFeedState =
  | 'CATALOG' | 'NOT_CONNECTED' | 'KEY_TAP_QUEUED' | 'UNVERIFIED_FIND';

export interface FallbackFeed20261231 {
  id: string;
  name: string;
  /** Platform section this provider feeds through Universal Connector. */
  section: string;
  category: string;
  hookupMethod: string;
  altHookupMethod: string | null;
  authClass: AuthClass;
  authNote: string;
  costClass: FallbackFeedCostClass;
  /** Provider-published limit text, or UNKNOWN. Never invented. */
  rateLimit: string;
  limitLeft: 'UNKNOWN';
  state: FallbackFeedState;
  docsUrl: string;
  endpointNote: string;
  lawfulUse: string;
  freshnessNote: string;
  /** Ordered fallback chain for this data need, ends NO_DATA. */
  fallbackChain: string[];
  gateNote: string;
  verifiedOn: '2026-12-31';
  canExecute: false;
}

export const FALLBACK_FEEDS_20261231: FallbackFeed20261231[] = [
  {
    id: 'stocks-on-chain',
    name: 'Stocks On Chain',
    section: 'Crypto World — tokenized stocks / RWA',
    category: 'crypto-chain',
    hookupMethod: 'D:rest-https',
    altHookupMethod: 'B:mcp',
    authClass: 'A',
    authNote: 'No key, no account, no OAuth anywhere, MCP included (provider docs).',
    costClass: 'FREE_WITH_ATTRIBUTION',
    rateLimit: 'Provider states no rate limit, CORS open; MTI6 guard still caps and caches — published claim, not measured by us',
    limitLeft: 'UNKNOWN',
    state: 'CATALOG',
    docsUrl: 'https://stocksonchain.io/developers',
    endpointNote: 'Static JSON: /api/tokens.json, /api/tokens/{slug}.json, /api/events.json, /api/pulse.json; read-only MCP at stocksonchain.io/mcp. Plain GET, no headers (header triggers CORS preflight 405).',
    lawfulUse: 'Data CC BY 4.0 — attribution required. Reference publisher: sells nothing, names nowhere to buy. Contract addresses are identity anchors only; identity confirmation never promotes truthState to VERIFIED.',
    freshnessNote: 'DELAYED by design: chain read about daily, every figure carries its read timestamp — quote timestamp with number, never present as live price. Most listings have no price; absent means not read, never zero.',
    fallbackChain: ['stocks-on-chain', 'on-chain RPC read (own anchors)', 'NO_DATA'],
    gateNote: 'Wire keyless via gateway + dated probe before any CONNECTION_TESTED claim. No ranking/preference parameter exists; bots never treat listing as endorsement.',
    verifiedOn: '2026-12-31',
    canExecute: false,
  },
  {
    id: 'cev-os',
    name: 'CEV-OS Data API',
    section: 'Macro / earnings calendar + World Advisories (globe intelligence)',
    category: 'finance-markets',
    hookupMethod: 'D:rest-https',
    altHookupMethod: 'B:mcp',
    authClass: 'A',
    authNote: 'Keyless anonymous; optional free key (x-api-key header, verified-email sign-in) raises limits — key leg is Daniel tap only if ever wanted.',
    costClass: 'FREE_WITH_LIMITS',
    rateLimit: 'Anonymous 60/min + 2,000/day per IP per instance; free key 300/min + 20,000/day per account; REST+MCP share budget; 429 quota_exceeded hard stop',
    limitLeft: 'UNKNOWN',
    state: 'CATALOG',
    docsUrl: 'https://cev-os.com/data-api',
    endpointNote: 'REST base api.cev-os.com/v1, 26 products (macro calendar CPI/FOMC/payrolls, catalysts, earnings, incidents, advisories, ADS-B, cameras, hazards); MCP mcp.cev-os.com/mcp; OpenAPI published.',
    lawfulUse: 'Free, no paywall; per-product licence in envelope — US gov works public domain cite agencies, some cleared_with_attribution (e.g. adsb.lol positions). Heuristic scores (country risk, threat level, sentiment) are NOT official ratings and never a single MTI6 score.',
    freshnessNote: 'Envelope carries source, licence, attribution, ISO-8601 UTC + ET display; release actuals once released. Reference data, not investment advice.',
    fallbackChain: ['cev-os', 'official agency source (BLS/BEA/Fed)', 'NO_DATA'],
    gateNote: 'Wire keyless via gateway + dated probe; quota guard respects 60/min anon. Paid/x402 tiers not_enabled — never assume unlimited.',
    verifiedOn: '2026-12-31',
    canExecute: false,
  },
  {
    id: 'ipsum',
    name: 'IPsum',
    section: 'Security / Angel — threat intelligence',
    category: 'security-identity',
    hookupMethod: 'D:rest-https',
    altHookupMethod: null,
    authClass: 'F',
    authNote: 'Public GitHub feed, no key, no account (stamparm/ipsum).',
    costClass: 'FREE_KEYLESS',
    rateLimit: 'UNKNOWN — no published quota; daily file, fetch at most daily and cache',
    limitLeft: 'UNKNOWN',
    state: 'CATALOG',
    docsUrl: 'https://github.com/stamparm/ipsum',
    endpointNote: 'Plain-text feed raw.githubusercontent.com/stamparm/ipsum/master/ipsum.txt plus levels/{n}.txt split by blacklist occurrence count; rebuilt every 24h from 30+ public lists.',
    lawfulUse: 'Project Unlicense, but the 30+ source lists keep their own terms — respect source terms. Occurrence count is corroboration, not proof; Angel use is detection/enrichment only, never auto-block a person on this alone, red only for confirmed-and-active alerts.',
    freshnessNote: 'Daily snapshot; an IP absent today is not cleared forever, present is not confirmed malicious — qualitative band by occurrence count only.',
    fallbackChain: ['ipsum', 'other public blocklists (DShield/CINS/blocklist.de)', 'NO_DATA'],
    gateNote: 'Catalog only until Angel lane wires a dated fetch + parse test. No people scraping: IPs are infrastructure indicators, never identity.',
    verifiedOn: '2026-12-31',
    canExecute: false,
  },
  {
    id: 'exchangerate-fun',
    name: 'ExchangeRate.fun',
    section: 'FX fallback — Money Box / Earnings conversion',
    category: 'finance-markets',
    hookupMethod: 'D:rest-https',
    altHookupMethod: null,
    authClass: 'A',
    authNote: 'No API key, no registration (provider + open-source repo haxqer/FreeExchangeRateApi).',
    costClass: 'FREE_KEYLESS',
    rateLimit: 'Provider claims no rate limits; MTI6 guard still caps/caches hourly — published claim, not measured by us',
    limitLeft: 'UNKNOWN',
    state: 'CATALOG',
    docsUrl: 'https://github.com/haxqer/FreeExchangeRateApi',
    endpointNote: 'GET api.exchangerate.fun/latest?base=USD — 160+ currencies incl BTC/ETH and gold/silver, JSON timestamp/base/rates, hourly refresh, history from 2026-11-08.',
    lawfulUse: 'Free open-source API, 10-year free commitment claimed by maintainer. Indicative reference rates only — never tradable, never settlement, never a profit figure.',
    freshnessNote: 'Hourly snapshot; quote timestamp, label reference/delayed. Sits BEHIND Frankfurter/ECB in the chain, never replaces official reference.',
    fallbackChain: ['frankfurter-ecb (wired)', 'exchangerate-fun', 'NO_DATA'],
    gateNote: 'Wire as second FX leg via gateway + dated probe; a rate is never invented when both legs fail.',
    verifiedOn: '2026-12-31',
    canExecute: false,
  },
  {
    id: 'goldprice-dev',
    name: 'goldprice.dev',
    section: 'Hard Assets — precious metals spot',
    category: 'finance-markets',
    hookupMethod: 'D:rest-https',
    altHookupMethod: 'B:mcp',
    authClass: 'A',
    authNote: 'Keyless anonymous spot; optional free key (Bearer/X-API-Key, no card) raises quota — key leg is Daniel tap only if ever wanted. Server-side only, no browser CORS.',
    costClass: 'FREEMIUM',
    rateLimit: 'Keyless 10/min + 100/hour per IP, 15-min delayed; free key 5,000/month at 10/min delayed; paid live. 429 hard stop.',
    limitLeft: 'UNKNOWN',
    state: 'CATALOG',
    docsUrl: 'https://goldprice.dev/docs',
    endpointNote: 'GET api.goldprice.dev/v1/prices?symbol=XAU-USD-SPOT — XAU/XAG/HG/XPT/XPD spot+futures, Shanghai gold, 31 currencies, MCP on every plan, staleness flags + delayed_minutes.',
    lawfulUse: 'Free commercial use requires visible link to goldprice.dev near prices; redistribution/reselling data needs separate deal. Indicative reference, not brokerage/settlement/LBMA. Profits rule unchanged: a spot print is never profit.',
    freshnessNote: 'DELAYED 15 minutes keyless/free — label delayed with timestamp, never live. Paid live tier is a Daniel ruling, never auto-subscribe.',
    fallbackChain: ['gold-api spot (recorded)', 'goldprice-dev delayed', 'NO_DATA'],
    gateNote: 'Wire keyless via gateway + dated probe; attribution link wherever prices render.',
    verifiedOn: '2026-12-31',
    canExecute: false,
  },
  {
    id: 'flyitalyadsb',
    name: 'FlyItalyADSB',
    section: 'Transport — live flights (ADS-B)',
    category: 'transport-mobility',
    hookupMethod: 'D:api-keys',
    altHookupMethod: 'B:mcp',
    authClass: 'B',
    authNote: 'Free key required, X-Api-Key header, requests without key rejected at edge. Self-serve: three questions + Google/GitHub sign-in or emailed code, key shown once. NOT signed up — Daniel tap queue.',
    costClass: 'FREE_KEY_REQUIRED',
    rateLimit: 'Free: 30/min per key, 300,000/month, radius to 500 km, 100/min per IP; history 7 days free. Paid raises limits, Daniel ruling only.',
    limitLeft: 'UNKNOWN',
    state: 'KEY_TAP_QUEUED',
    docsUrl: 'https://flyitalyadsb.com/data/api/',
    endpointNote: 'Base api.flyitalyadsb.com/v2 readsb JSON (~3,200 community receivers), /lat/{lat}/lon/{lon}/dist/{km}, history/overflights/emergencies; MCP same key; OpenAPI published.',
    lawfulUse: 'Commercial use allowed every plan within limits; flight data CC BY-SA 4.0 attribution. Privacy: LADD/PIA/military flags honoured, positions are public ADS-B only, never people tracking.',
    freshnessNote: 'Live positions when keyed and probed; until then NOT_CONNECTED in truth — catalog row claims no data. Sits behind adsb.lol keyless leg already wired.',
    fallbackChain: ['adsb-lol (wired keyless)', 'flyitalyadsb (key owed)', 'NO_DATA'],
    gateNote: 'Daniel tap: email-code signup himself, key copied into Netlify env only (name MTI6_FLYITALYADSB_API_KEY proposed), value never in chat/repo. Then dated probe before CONNECTION_TESTED.',
    verifiedOn: '2026-12-31',
    canExecute: false,
  },
];

export function fallbackFeeds20261231Counts() {
  const byState: Record<string, number> = {};
  const byCost: Record<string, number> = {};
  for (const r of FALLBACK_FEEDS_20261231) {
    byState[r.state] = (byState[r.state] ?? 0) + 1;
    byCost[r.costClass] = (byCost[r.costClass] ?? 0) + 1;
  }
  return {
    total: FALLBACK_FEEDS_20261231.length,
    byState, byCost,
    keylessCatalog: FALLBACK_FEEDS_20261231
      .filter(r => r.state === 'CATALOG' && r.authClass === 'A').length,
    keyTapQueued: FALLBACK_FEEDS_20261231
      .filter(r => r.state === 'KEY_TAP_QUEUED').length,
    unverifiedFinds: FALLBACK_FEEDS_20261231
      .filter(r => r.state === 'UNVERIFIED_FIND').length,
    connected: 0, live: 0,
    execution: FALLBACK_FEEDS_20261231_EXECUTION,
  };
}

export function fallbackFeeds20261231Problems(): string[] {
  const problems: string[] = [];
  const rows = FALLBACK_FEEDS_20261231;
  const hookups = new Set(HOOKUP_RUNTIME_ROWS.map(r => r.key));
  if (new Set(rows.map(r => r.id)).size !== rows.length) problems.push('duplicate id');
  if (new Set(rows.map(r => r.name.toLowerCase())).size !== rows.length) problems.push('duplicate name');
  for (const r of rows) {
    if (!hookups.has(r.hookupMethod)) problems.push(`${r.id}: hookup not in 113`);
    if (r.altHookupMethod !== null && !hookups.has(r.altHookupMethod)) problems.push(`${r.id}: alt hookup not in 113`);
    if (!r.docsUrl.startsWith('https://')) problems.push(`${r.id}: docsUrl not https`);
    if (r.fallbackChain[r.fallbackChain.length - 1] !== 'NO_DATA') problems.push(`${r.id}: fallback must end NO_DATA`);
    if (r.limitLeft !== 'UNKNOWN') problems.push(`${r.id}: limitLeft must stay UNKNOWN unmeasured`);
    if (r.state === 'KEY_TAP_QUEUED' && r.authClass !== 'B') problems.push(`${r.id}: key tap queued must be auth B`);
    if (r.state === 'CATALOG' && r.costClass === 'FREE_KEY_REQUIRED') problems.push(`${r.id}: catalog cannot require key`);
    if (/api[_-]?key\s*[:=]\s*[A-Za-z0-9]/.test(JSON.stringify(r))) problems.push(`${r.id}: secret-like value`);
    if (r.canExecute !== false) problems.push(`${r.id}: canExecute must be false`);
  }
  return problems;
}
