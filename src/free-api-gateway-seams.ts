/* Free API gateway seams — Groq / OpenWeather / DexPaprika /
 * Alpha Vantage / Finnhub / SerpApi / LI.FI / OpenAQ.
 *
 * Wave-2 measured truth 2026-12-18 (truth refresh, wave 3):
 * Groq, OpenWeather and Finnhub LIVE via gateway
 * (LIVE_VERIFIED / MEASURED_OK, measuredDate 2026-12-18).
 * LI.FI UNMEASURED: key presence true, quote answered 502
 * twice (CONFIGURED_UNTESTED / MEASURED_FAILED — configured,
 * not live). Alpha Vantage re-verified through gateway
 * 2026-12-26; DexPaprika/OpenAQ keys stored Dec 24, not
 * connected, probe owed; SerpApi phone-blocked (
 * not claimed fixed).
 * This module is a catalog/contract only — it performs no fetch,
 * reads no env value, stores no key, and routes nothing (Groq
 * STAR routing would need its own authorization even now that
 * it is live: KEY STORED != CONNECTED != ROUTING AUTHORIZED).
 *
 * Canonical env NAMES use the MTI6_<PROVIDER>_API_KEY form.
 * Where the free-signup queue recorded a shorter alias
 * (MTI6_OPENWEATHER_KEY etc.) it is kept in queueAliasEnvName.
 * Reconciled 2026-12-16 (Lane 2): the gateway reads the
 * canonical _API_KEY name first and accepts the _KEY alias as
 * a fallback; new key placements use the canonical name,
 * dashboard-to-Netlify only (never chat/code). This module
 * itself still reads no env value.
 *
 * Gateway actions are WIRED server-side for all 8 seams
 * (groq.chat, openweather.current, dexpaprika.token,
 * alphavantage.quote, finnhub.quote, serpapi.search in
 * mti6-proxy-newapis.mjs; lifi.quote + openaq.locations in
 * mti6-proxy-freequeue.mjs). Wired is NOT connected: a seam
 * is LIVE_VERIFIED only after a dated measured gateway ok
 * (2026-12-18 for Groq/OpenWeather/Finnhub); the rest stay
 * NOT_CONNECTED or CONFIGURED_UNTESTED as labelled.
 *
 * Quote/read only. Execution DISABLED for every seam; a quote
 * is an observation, never an instruction to transact, sign,
 * bridge, or move money. Free limits/licences are as evaluated
 * in src/free-signup-queue.ts (2026-12-16) and must be
 * re-verified on the provider's own terms at signup/connect
 * time — free is not commercial rights.
 *
 * Duplicate accounts stay separate (Daniel ruling 2026-12-16):
 * the same provider under a different email is a different
 * account with its own seam id and account-suffixed env name;
 * quotas/keys never merge. See duplicateAccountSeam().
 * The revoked/excluded provider named in project rulings is
 * absent from this catalog by design. */

export type GatewayAccessMode = 'QUOTE_ONLY' | 'READ_ONLY';
export type GatewayFamily =
  | 'ai-inference' | 'weather' | 'dex-observation' | 'markets'
  | 'search' | 'crypto-routing-quote' | 'air-quality';
export type GatewayKeyState =
  | 'KEY_NOT_YET'            // no key obtained/placed yet
  | 'VERIFICATION_PENDING'   // account exists, verification open
  | 'KEY_STORED';            // key placed (presence; live is `state`)

export type GatewaySeamState =
  | 'NOT_CONNECTED'          // measured/recorded not connected
  | 'CONFIGURED_UNTESTED'    // key present, no measured ok (LI.FI 502)
  | 'LIVE_VERIFIED';         // dated measured gateway ok on record
export type GatewayHealthState =
  | 'UNMEASURED' | 'MEASURED_OK' | 'MEASURED_FAILED';
export type GatewayVerificationState = 'UNVERIFIED' | 'VERIFIED';

export interface FreeApiGatewaySeam {
  id: string;
  provider: string;
  family: GatewayFamily;
  /** Primary account scope for this seam. A second email gets a
   *  separate seam via duplicateAccountSeam(), never a merge. */
  accountEmail: 'jaybeee709@gmail.com';
  /** Gateway method name (server proxy only). Nothing here
   *  calls it; the browser must never hold the key. */
  gatewayMethod: string;
  /** True when the gateway action exists server-side and
   *  answers NOT_CONFIGURED without a key. Wired is NOT
   *  connected — LIVE_VERIFIED needs a dated measured ok.
   *  Duplicate-account seams are false: their suffixed env
   *  name is not read by the gateway. */
  gatewayWired: boolean;
  capability: string;
  accessMode: GatewayAccessMode;
  /** Canonical Netlify secret NAME only, never a value. */
  envName: string;
  /** Shorter alias recorded in the free-signup queue, or null
   *  when the queue already used the canonical name. */
  queueAliasEnvName: string | null;
  keyState: GatewayKeyState;
  freeLimit: string;
  licence: string;
  /** Ordered fallback provider names if this seam is down or
   *  unconfigured; the chain always ends in honest NO_DATA,
   *  never a fabricated value. Fallbacks are candidates, not
   *  claims they are connected. */
  fallback: string[];
  state: GatewaySeamState;
  healthState: GatewayHealthState;
  verificationState: GatewayVerificationState;
  /** Date of the wave-2 measurement behind `state`
   *  (YYYY-MM-DD); null = never measured. */
  measuredDate: string | null;
  execution: 'DISABLED';
  ownerStep: string;
}

const place = (env: string) =>
  `key dashboard-to-Netlify secret ${env} only (never chat/code), then gateway read test + preview verify`;

type Row = [
  id: string, provider: string, family: GatewayFamily,
  gatewayMethod: string, capability: string,
  accessMode: GatewayAccessMode, envName: string,
  queueAliasEnvName: string | null, keyState: GatewayKeyState,
  freeLimit: string, licence: string, fallback: string[],
  ownerStep: string,
  /** Measured-truth overrides (2026-12-18); defaults are the
   *  honest NOT_CONNECTED/UNMEASURED/UNVERIFIED labels. */
  measured?: Partial<Pick<FreeApiGatewaySeam,
    'state' | 'healthState' | 'verificationState' | 'measuredDate'>>,
];

const LIVE_2026_12_18 = {
  state: 'LIVE_VERIFIED', healthState: 'MEASURED_OK',
  verificationState: 'VERIFIED', measuredDate: '2026-12-18',
} as const;
const NOT_CONNECTED_2026_12_18 = { measuredDate: '2026-12-18' } as const;
const LIVE_2026_12_26 = {
  state: 'LIVE_VERIFIED', healthState: 'MEASURED_OK',
  verificationState: 'VERIFIED', measuredDate: '2026-12-26',
} as const;
const KEY_STORED_2026_12_24 = {
  state: 'CONFIGURED_UNTESTED', healthState: 'UNMEASURED',
  verificationState: 'UNVERIFIED', measuredDate: '2026-12-24',
} as const;

const S = (r: Row): FreeApiGatewaySeam => ({
  id: r[0], provider: r[1], family: r[2],
  accountEmail: 'jaybeee709@gmail.com',
  gatewayMethod: r[3], gatewayWired: true,
  capability: r[4], accessMode: r[5],
  envName: r[6], queueAliasEnvName: r[7], keyState: r[8],
  freeLimit: r[9], licence: r[10], fallback: r[11],
  state: 'NOT_CONNECTED', healthState: 'UNMEASURED',
  verificationState: 'UNVERIFIED', measuredDate: null,
  execution: 'DISABLED',
  ownerStep: r[12],
  ...r[13],
});

export const FREE_API_GATEWAY_SEAMS: FreeApiGatewaySeam[] = [
  S(['gateway.groq', 'Groq', 'ai-inference', 'groq.chat',
    'Fast open-model text inference (STAR candidate) + Whisper transcription; inference/read only, no autonomous action, STAR routing needs separate authorization',
    'READ_ONLY', 'MTI6_GROQ_API_KEY', null, 'KEY_STORED',
    'Free plan no card; main models 30 req/min, 1000/day, 200k tokens/day; Whisper included (per-model limits, re-verify on console Limits page at signup)',
    'Stay inside free limits; Developer plan is paid, never auto-upgrade; do not send sensitive data until provider data terms are verified',
    ['Gemini (existing STAR leg)', 'OpenRouter free models (existing STAR leg)', 'NO_DATA'],
    'Measured LIVE via gateway 2026-12-18; re-probe after env/deploy changes. STAR routing still needs its own ruling',
    LIVE_2026_12_18]),
  S(['gateway.openweather', 'OpenWeather', 'weather', 'openweather.current',
    'Current weather, forecast, air pollution and geocoding reads',
    'READ_ONLY', 'MTI6_OPENWEATHER_API_KEY', 'MTI6_OPENWEATHER_KEY', 'KEY_STORED',
    'Free plan 60 calls/min, 1M/month current+forecast+air+geocoding; do NOT enable One Call (needs card, pay-per-call past 1000/day)',
    'ODbL; attribution required',
    ['Windy (measured LIVE 2026-12-18)', 'Open-Meteo (noncommercial licence label)', 'NOAA', 'NO_DATA'],
    'Measured LIVE via gateway 2026-12-18; never enable One Call/card. Re-probe after env/deploy changes',
    LIVE_2026_12_18]),
  S(['gateway.dexpaprika', 'DexPaprika', 'dex-observation', 'dexpaprika.token',
    'DEX pool/token price and OHLCV observation; quote/read only, never swap or sign',
    'QUOTE_ONLY', 'MTI6_DEXPAPRIKA_API_KEY', 'MTI6_DEXPAPRIKA_KEY', 'KEY_STORED',
    'Keyless 10k credits/30d 15/min; free key 100k/30d 30/min, no card, free data up to 60s old, 7-day OHLCV',
    'Free tiers non-commercial per terms; observation/personal only',
    ['DexScreener', 'GeckoTerminal', 'NO_DATA'],
    'Key stored in Netlify 2026-12-24, not connected; dated dexpaprika.token probe after redeploy',
    KEY_STORED_2026_12_24]),
  S(['gateway.alphavantage', 'Alpha Vantage', 'markets', 'alphavantage.quote',
    'Stock/FX/crypto quote, time-series and indicator reads; observation only, never trade',
    'QUOTE_ONLY', 'MTI6_ALPHAVANTAGE_API_KEY', 'MTI6_ALPHAVANTAGE_KEY', 'KEY_STORED',
    'Free key 25 requests/day most datasets, no card (scarce: cache and budget calls, never poll)',
    'Personal non-commercial by default',
    ['Finnhub (measured LIVE 2026-12-18)', 'NO_DATA'],
    'Re-verified through gateway 2026-12-26 with stored key; re-probe sparingly, 25/day quota',
    LIVE_2026_12_26]),
  S(['gateway.finnhub', 'Finnhub', 'markets', 'finnhub.quote',
    'US stock quote, company news and fundamentals subset reads; observation only, never trade',
    'QUOTE_ONLY', 'MTI6_FINNHUB_API_KEY', 'MTI6_FINNHUB_KEY', 'KEY_STORED',
    'Free 60 calls/min, US quotes/news/fundamentals subset, websocket 50 symbols',
    'Personal use only on listed plans',
    ['Alpha Vantage (re-verified 2026-12-26)', 'NO_DATA'],
    'Measured LIVE via gateway 2026-12-18; re-probe after env/deploy changes',
    LIVE_2026_12_18]),
  S(['gateway.serpapi', 'SerpApi', 'search', 'serpapi.search',
    'Search-engine results page reads (structured SERP data); read only, governed search rules apply',
    'READ_ONLY', 'MTI6_SERPAPI_API_KEY', 'MTI6_SERPAPI_KEY', 'KEY_NOT_YET',
    'Free 250 searches/month, 50/hour, successful searches only (scarce: cache, quota is a hard stop)',
    'No Legal Shield on free; quota hard stop, never auto-upgrade',
    ['Governed browser/search seam if separately authorized', 'NO_DATA'],
    'Signed in free; phone verification blocks key — Daniel owner step or skip, budget parked',
    NOT_CONNECTED_2026_12_18]),
  S(['gateway.lifi', 'LI.FI', 'crypto-routing-quote', 'lifi.quote',
    'Cross-chain route quote observation only; gateway must drop any transactionRequest/calldata, never execute or bridge',
    'QUOTE_ONLY', 'MTI6_LIFI_API_KEY', null, 'KEY_STORED',
    'Keyless quote 75/2h; free Partner Portal key default 100/min; key presence true 2026-12-18 but quote answered 502 twice (UNMEASURED)',
    'Quote observation only; never execute routes',
    ['Relay quote (keyless candidate)', 'Jupiter/Across observed quotes', 'NO_DATA'],
    'UNMEASURED 2026-12-18: key present, lifi.quote 502 twice. Investigate upstream/quote params, then one dated re-probe; quote-only, never execute',
    { state: 'CONFIGURED_UNTESTED', healthState: 'MEASURED_FAILED',
      verificationState: 'UNVERIFIED', measuredDate: '2026-12-18' }]),
  S(['gateway.openaq', 'OpenAQ', 'air-quality', 'openaq.locations',
    'Air-quality monitoring station locations and measurements reads, with upstream source attribution',
    'READ_ONLY', 'MTI6_OPENAQ_API_KEY', 'MTI6_OPENAQ_KEY', 'KEY_STORED',
    'Free key 60/min, 2000/hour; key stored in Netlify Dec 24, not connected',
    'Attribution + upstream source licences',
    ['NO_DATA'],
    'Key stored in Netlify 2026-12-24, not connected; dated openaq.locations probe after redeploy, no second app-box copy',
    KEY_STORED_2026_12_24]),
];

export const FREE_API_GATEWAY_COUNT = FREE_API_GATEWAY_SEAMS.length;

export function gatewaySeamById(
  id: string,
  seams: FreeApiGatewaySeam[] = FREE_API_GATEWAY_SEAMS,
): FreeApiGatewaySeam | null {
  return seams.find((s) => s.id === id) ?? null;
}

/** Honest read outcome: LIVE only for a LIVE_VERIFIED seam
 *  (dated measured ok); every other seam is NO_DATA — never 0,
 *  never a fabricated quote/price/measurement. */
export function gatewayReadState(
  seam: FreeApiGatewaySeam,
): 'NO_DATA' | 'LIVE' {
  return seam.state === 'LIVE_VERIFIED' ? 'LIVE' : 'NO_DATA';
}

/** Execution is disabled by design for every gateway seam. */
export function canExecuteGatewaySeam(seam: FreeApiGatewaySeam): false {
  void seam;
  return false;
}

/**
 * Same provider under a different email = a separate account:
 * derive a distinct seam id and account-suffixed env name.
 * The derived seam starts NOT_CONNECTED/KEY_NOT_YET regardless
 * of the primary seam; quotas and keys never merge.
 * `accountTag` is a short uppercase-safe tag, e.g. RICH169.
 */
export function duplicateAccountSeam(
  seam: FreeApiGatewaySeam,
  accountEmail: string,
  accountTag: string,
): FreeApiGatewaySeam {
  const tag = accountTag.toUpperCase().replace(/[^A-Z0-9]/g, '');
  return {
    ...seam,
    id: `${seam.id}.${tag.toLowerCase()}`,
    accountEmail: accountEmail as FreeApiGatewaySeam['accountEmail'],
    envName: `${seam.envName}_${tag}`,
    queueAliasEnvName: null,
    gatewayWired: false,
    keyState: 'KEY_NOT_YET',
    state: 'NOT_CONNECTED',
    healthState: 'UNMEASURED',
    verificationState: 'UNVERIFIED',
    measuredDate: null,
    execution: 'DISABLED',
    fallback: [...seam.fallback],
    ownerStep: `Separate account ${accountEmail}: its own signup/key, then ${place(`${seam.envName}_${tag}`)}`,
  };
}

const EXPECTED_PROVIDERS = [
  'Groq', 'OpenWeather', 'DexPaprika', 'Alpha Vantage',
  'Finnhub', 'SerpApi', 'LI.FI', 'OpenAQ',
];

export function freeApiGatewayProblems(
  seams: FreeApiGatewaySeam[] = FREE_API_GATEWAY_SEAMS,
): string[] {
  const p: string[] = [];
  const ids = new Set<string>();
  const envs = new Set<string>();
  const methods = new Set<string>();
  for (const s of seams) {
    if (ids.has(s.id)) p.push(`duplicate id: ${s.id}`);
    ids.add(s.id);
    if (envs.has(s.envName)) p.push(`duplicate env name: ${s.envName}`);
    envs.add(s.envName);
    // Same method under a different account is a separate seam,
    // not a duplicate; same method + same account is.
    const methodKey = `${s.gatewayMethod}:${s.accountEmail}`;
    if (methods.has(methodKey)) p.push(`duplicate gateway method for account: ${methodKey}`);
    methods.add(methodKey);
    if (!/^MTI6_[A-Z0-9_]+_API_KEY(_[A-Z0-9]+)?$/.test(s.envName)) {
      p.push(`env name must be MTI6_<PROVIDER>_API_KEY form: ${s.id}`);
    }
    if (s.queueAliasEnvName !== null
      && !/^MTI6_[A-Z0-9_]+$/.test(s.queueAliasEnvName)) {
      p.push(`queue alias env form: ${s.id}`);
    }
    if (s.execution !== 'DISABLED') {
      p.push(`execution must stay DISABLED: ${s.id}`);
    }
    if (!['NOT_CONNECTED', 'CONFIGURED_UNTESTED', 'LIVE_VERIFIED'].includes(s.state)) {
      p.push(`unknown seam state (never plain CONNECTED): ${s.id}`);
    }
    if (s.state === 'LIVE_VERIFIED'
      && (s.healthState !== 'MEASURED_OK'
        || s.verificationState !== 'VERIFIED'
        || !s.measuredDate
        || !/^\d{4}-\d{2}-\d{2}$/.test(s.measuredDate))) {
      p.push(`LIVE_VERIFIED needs MEASURED_OK + VERIFIED + dated measurement: ${s.id}`);
    }
    if (s.state !== 'LIVE_VERIFIED' && s.verificationState === 'VERIFIED') {
      p.push(`only LIVE_VERIFIED may be VERIFIED: ${s.id}`);
    }
    if (s.healthState === 'MEASURED_OK' && s.state !== 'LIVE_VERIFIED') {
      p.push(`MEASURED_OK without LIVE_VERIFIED: ${s.id}`);
    }
    if (typeof s.gatewayWired !== 'boolean') {
      p.push(`gatewayWired must be boolean: ${s.id}`);
    }
    if (s.accessMode !== 'QUOTE_ONLY' && s.accessMode !== 'READ_ONLY') {
      p.push(`access mode must be quote/read only: ${s.id}`);
    }
    if (!s.capability || !s.freeLimit || !s.licence || !s.ownerStep) {
      p.push(`missing capability/freeLimit/licence/ownerStep: ${s.id}`);
    }
    if (!s.fallback.length || s.fallback[s.fallback.length - 1] !== 'NO_DATA') {
      p.push(`fallback chain must end in NO_DATA: ${s.id}`);
    }
    if (canExecuteGatewaySeam(s) !== false) p.push(`execution must be disabled: ${s.id}`);
    if ((s.state === 'LIVE_VERIFIED') !== (gatewayReadState(s) === 'LIVE')) {
      p.push(`read state must be LIVE exactly when LIVE_VERIFIED: ${s.id}`);
    }
  }
  if (seams === FREE_API_GATEWAY_SEAMS) {
    for (const provider of EXPECTED_PROVIDERS) {
      if (!seams.some((s) => s.provider === provider)) {
        p.push(`expected provider missing: ${provider}`);
      }
    }
    if (seams.length !== EXPECTED_PROVIDERS.length) {
      p.push(`expected ${EXPECTED_PROVIDERS.length} seams, got ${seams.length}`);
    }
  }
  return p;
}
