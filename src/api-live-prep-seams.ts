/* API live-prep seams (lane api-live2, base 3206abf, 2026-12-16).
 *
 * ONE honest registry for every outside source in the
 * OUTSIDE-SOURCES inventory (2026-12-16): what exact Netlify env
 * NAME it needs, whether code already reads that name, and the
 * owner step that unlocks it. Prep only — this module makes NO
 * network call, reads NO env, holds NO key value, creates NO
 * account, and spends NO money. Every seam is pinned
 * NOT_CONNECTED here: a recorded/stored key is KEY_STORED at
 * most, never CONNECTED, and nothing in this file may label a
 * surface LIVE. Promotion runs only through the ordered go-live
 * gate in live-data-honesty.ts (keys -> proxy test -> preview
 * verify -> Daniel's live call).
 *
 * Name discipline (the CoinGecko lesson): envName is either
 * EXACT_READ_BY_CODE (proxy/client reads it today),
 * EXACT_RECORDED (registry/queue records it; no read site yet),
 * PROPOSED_NOT_READ (convention name on paper — placing a key
 * under it today unlocks nothing; a wiring lane must adopt the
 * name in code first), or NONE_KEYLESS. Server secrets are
 * never VITE_-prefixed; VITE_ names are public IDs only.
 * DeepSeek: REVOKED, excluded everywhere. Execution DISABLED
 * on every seam; quote seams stay quote-only.
 */
import { PROVIDER_KEY_SEAMS } from './api-key-seam-inventory';
import { evaluateGoLive, type GoLiveEvidence, type GoLiveVerdict } from './live-data-honesty';

export type LivePrepGroup =
  | 'owner-key-pending'      // wired leg, Daniel places key/ID
  | 'stored-recorded'        // key/ID recorded stored; still NOT_CONNECTED here
  | 'keyless-recorded'       // no key exists; verify in preview, no owner key step
  | 'registry-candidate'     // exact name recorded, no signup evidence
  | 'proposed-candidate'     // inventory candidate, name proposed on paper only
  | 'no-seam-yet';           // inventory gap: no seam existed before this registry

export type EnvNameState =
  | 'EXACT_READ_BY_CODE' | 'EXACT_RECORDED' | 'PROPOSED_NOT_READ' | 'NONE_KEYLESS';

export interface ApiLivePrepSeam {
  id: string;
  provider: string;
  family: string;
  group: LivePrepGroup;
  /** Exact Netlify env NAME, or null for keyless. Never a value. */
  envName: string | null;
  /** Shorter queue alias the gateway also reads as fallback
   *  (free-api-gateway-seams); canonical envName stays the
   *  placement target, alias is never a second account. */
  aliasEnvNames?: readonly string[];
  envNameState: EnvNameState;
  surface: 'server-only' | 'client-public-id' | 'keyless';
  /** Pinned. This registry connects nothing. */
  seamState: 'NOT_CONNECTED';
  /** Honest label until the ordered go-live gate completes. */
  preGoLiveLabel: 'NOT_CONFIGURED' | 'NOT_CONNECTED';
  costClass: 'FREE_KEY_REQUIRED' | 'FREE_KEYLESS' | 'UNKNOWN_FREE_FIRST';
  quoteOnly: boolean;
  /** Daniel-only step (dashboard -> Netlify, never chat), or null. */
  ownerStep: string | null;
  /** Recorded state from the inventory; not a live measurement. */
  recordedState: string;
  execution: 'DISABLED';
}

type SeamInput = Pick<ApiLivePrepSeam,
  'id' | 'provider' | 'family' | 'group' | 'envName' | 'envNameState' | 'recordedState'>
  & Partial<Pick<ApiLivePrepSeam, 'aliasEnvNames'>>
  & Partial<Pick<ApiLivePrepSeam, 'surface' | 'costClass' | 'quoteOnly' | 'ownerStep'>>;

function seam(input: SeamInput): ApiLivePrepSeam {
  const keyless = input.envName === null;
  return {
    ...input,
    surface: input.surface ?? (keyless ? 'keyless'
      : input.envName?.startsWith('VITE_') ? 'client-public-id' : 'server-only'),
    seamState: 'NOT_CONNECTED',
    preGoLiveLabel: input.group === 'owner-key-pending' ? 'NOT_CONFIGURED' : 'NOT_CONNECTED',
    costClass: input.costClass ?? (keyless ? 'FREE_KEYLESS' : 'FREE_KEY_REQUIRED'),
    quoteOnly: input.quoteOnly ?? false,
    ownerStep: input.ownerStep ?? null,
    execution: 'DISABLED',
  };
}

const place = (name: string) =>
  `Daniel copies the key dashboard-to-Netlify as ${name} (secret, Builds + Functions), redeploys preview. Never in chat/code.`;

export const API_LIVE_PREP_SEAMS: ApiLivePrepSeam[] = [
  /* --- owner-key-pending: wired legs awaiting Daniel's key/ID --- */
  seam({ id: 'coingecko', provider: 'CoinGecko', family: 'market', group: 'stored-recorded',
    envName: 'MTI6_COINGECKO_API_KEY', envNameState: 'EXACT_READ_BY_CODE',
    recordedState: 'KEY_STORED verified in Netlify 2026-12-16 (names only): COINGECKO_API_KEY exists secret, MTI6_COINGECKO_API_KEY missing, reveal impossible. Proxy reads MTI6_COINGECKO_API_KEY first and falls back to COINGECKO_API_KEY server-side, so no Daniel copy step; NOT_CONNECTED until proxy test + preview verify; no keyless fallback.' }),
  seam({ id: 'coinmarketcap', provider: 'CoinMarketCap', family: 'market', group: 'stored-recorded',
    envName: 'MTI6_CMC_API_KEY', envNameState: 'EXACT_READ_BY_CODE',
    recordedState: 'KEY_STORED: MTI6_CMC_API_KEY name verified present in Netlify 2026-12-16 (names only, value untested); account free Basic (15,000 credits/mo, 50/min); NOT_CONNECTED until proxy test + preview verify.' }),
  seam({ id: 'nasa-firms', provider: 'NASA FIRMS', family: 'fire', group: 'owner-key-pending',
    envName: 'MTI6_NASA_FIRMS_MAP_KEY', envNameState: 'EXACT_READ_BY_CODE',
    ownerStep: 'Daniel moves the MAP_KEY from its (secret-bearing) email to Netlify secret MTI6_NASA_FIRMS_MAP_KEY, never chat; redeploy preview.',
    recordedState: 'Key issued by email 2026-12-13; gateway nasa.firmsArea wired, NOT_CONFIGURED until placed; key rides upstream URL path server-side, never logged.' }),
  seam({ id: 'locationiq', provider: 'LocationIQ', family: 'geo', group: 'stored-recorded',
    envName: 'MTI6_LOCATIONIQ_KEY', envNameState: 'EXACT_READ_BY_CODE',
    recordedState: 'KEY_STORED by name verified in Netlify 2026-12-16, but token validity UNVERIFIED: earlier tokens were revoked 2026-12-11, so the stored value may be dead; NOT_CONNECTED until a proxy test proves it, fresh token only if test fails. Revoked tokens must never be reused.' }),
  seam({ id: 'reown', provider: 'Reown / WalletConnect', family: 'wallet', group: 'stored-recorded',
    envName: 'VITE_MTI6_REOWN_PROJECT_ID', envNameState: 'EXACT_READ_BY_CODE',
    recordedState: 'KEY_STORED: VITE_MTI6_REOWN_PROJECT_ID name verified present in Netlify 2026-12-16 (public ID, value untested); wallet still UNAVAILABLE/NO_DATA, no address recorded, EXECUTE disabled, NOT_CONNECTED until preview verify.' }),
  seam({ id: 'lifi', provider: 'LI.FI', family: 'dex-quote', group: 'owner-key-pending', quoteOnly: true,
    envName: 'MTI6_LIFI_API_KEY', envNameState: 'EXACT_READ_BY_CODE',
    ownerStep: `Daniel verifies/finishes LI.FI signup if wanted, then ${place('MTI6_LIFI_API_KEY')}`,
    recordedState: 'Gateway lifi.quote wired quote-only (transactionRequest dropped); verification stuck/open; NOT_CONFIGURED until key placed.' }),
  seam({ id: 'relay', provider: 'Relay', family: 'dex-quote', group: 'owner-key-pending', quoteOnly: true,
    envName: 'MTI6_RELAY_API_KEY', envNameState: 'EXACT_READ_BY_CODE',
    ownerStep: `Daniel signs up for Relay if wanted, then ${place('MTI6_RELAY_API_KEY')}`,
    recordedState: 'Gateway relay.quote wired quote-only (steps dropped); signup not done; NOT_CONFIGURED until key placed.' }),
  seam({ id: 'openaq', provider: 'OpenAQ', family: 'air', group: 'owner-key-pending',
    envName: 'MTI6_OPENAQ_API_KEY', aliasEnvNames: ['MTI6_OPENAQ_KEY'],
    envNameState: 'EXACT_READ_BY_CODE',
    ownerStep: `Daniel verifies/finishes OpenAQ if wanted, then ${place('MTI6_OPENAQ_API_KEY')}`,
    recordedState: 'Gateway openaq.locations wired; verification stuck/open; NOT_CONFIGURED until key placed.' }),
  seam({ id: 'helius', provider: 'Helius', family: 'onchain', group: 'stored-recorded',
    envName: 'MTI6_HELIUS_API_KEY', envNameState: 'EXACT_READ_BY_CODE',
    recordedState: 'KEY_STORED: MTI6_HELIUS_API_KEY name verified present in Netlify 2026-12-16 (value untested); Solana read-only legs wired (public address only); NOT_CONNECTED until proxy test + preview verify.' }),

  /* --- stored-recorded: KEY_STORED ceiling, still NOT_CONNECTED --- */
  seam({ id: 'openrouter-star', provider: 'OpenRouter (STAR)', family: 'ai', group: 'stored-recorded',
    envName: 'MTI6_STAR_API_KEY', envNameState: 'EXACT_READ_BY_CODE',
    recordedState: 'KEY_STORED name verified in Netlify 2026-12-16; STAR verified via gateway preview 2026-12-08 per record — this registry re-claims nothing; sensitive data ZDR-only or not sent via OpenRouter.' }),
  seam({ id: 'gemini', provider: 'Google Gemini (STAR)', family: 'ai', group: 'stored-recorded',
    envName: 'GEMINI_API_KEY', envNameState: 'EXACT_READ_BY_CODE',
    recordedState: 'KEY_STORED name verified in Netlify 2026-12-16; not STAR-routed by existence; routing needs separate authorization.' }),
  seam({ id: 'anthropic', provider: 'Anthropic Claude (STAR)', family: 'ai', group: 'stored-recorded',
    envName: 'ANTHROPIC_API_KEY', envNameState: 'EXACT_READ_BY_CODE',
    recordedState: 'Stored; all three keys lapse 2026-12-18 per Daniel ruling — no replacement, do not create/delete/rotate; STAR never routed to Claude.' }),
  seam({ id: 'alchemy', provider: 'Alchemy', family: 'onchain', group: 'stored-recorded',
    envName: 'ALCHEMY_API_KEY', envNameState: 'EXACT_READ_BY_CODE',
    recordedState: 'KEY_STORED name verified in Netlify 2026-12-16, read-only app, uncalled by record; wallet address still owner step if reads wanted.' }),
  seam({ id: 'etherscan', provider: 'Etherscan', family: 'onchain', group: 'stored-recorded',
    envName: 'ETHERSCAN_API_KEY', envNameState: 'EXACT_READ_BY_CODE',
    recordedState: 'KEY_STORED name verified in Netlify 2026-12-16, uncalled by record.' }),
  seam({ id: 'geoapify', provider: 'Geoapify', family: 'geo', group: 'stored-recorded',
    envName: 'MTI6_GEOAPIFY_KEY', envNameState: 'EXACT_READ_BY_CODE',
    recordedState: 'KEY_STORED name verified in Netlify 2026-12-16; connection test separate from storage.' }),
  seam({ id: 'transitland', provider: 'Transitland', family: 'transit', group: 'stored-recorded',
    envName: 'TRANSITLAND_API_KEY', envNameState: 'EXACT_READ_BY_CODE',
    recordedState: 'KEY_STORED name verified in Netlify 2026-12-16; preview READY Not Polled earlier; not a live claim.' }),
  seam({ id: 'windy', provider: 'Windy', family: 'weather', group: 'stored-recorded',
    envName: 'MTI6_WINDY_API_KEY', envNameState: 'EXACT_READ_BY_CODE',
    recordedState: 'KEY_STORED name verified in Netlify 2026-12-16, wired v251; value untested, NOT_CONNECTED here.' }),
  seam({ id: 'twitch-id', provider: 'Twitch (client ID)', family: 'media', group: 'stored-recorded',
    envName: 'MTI6_TWITCH_CLIENT_ID', envNameState: 'EXACT_READ_BY_CODE',
    recordedState: 'KEY_STORED name verified in Netlify 2026-12-16; wired v251; value untested.' }),
  seam({ id: 'twitch-secret', provider: 'Twitch (client secret)', family: 'media', group: 'stored-recorded',
    envName: 'MTI6_TWITCH_CLIENT_SECRET', envNameState: 'EXACT_READ_BY_CODE',
    recordedState: 'KEY_STORED name verified in Netlify 2026-12-16; wired v251; server-only secret, never VITE_; value untested.' }),
  seam({ id: 'google-signin', provider: 'Google sign-in', family: 'auth', group: 'stored-recorded',
    envName: 'VITE_MTI6_GOOGLE_CLIENT_ID', envNameState: 'EXACT_READ_BY_CODE',
    recordedState: 'Recorded set in Netlify, preview sign-in verified per record; public ID, not a secret.' }),

  /* --- keyless-recorded: no key, no owner key step --- */
  ...([
    ['coinpaprika', 'CoinPaprika', 'market'],
    ['dexscreener', 'DexScreener', 'dex-quote'],
    ['defillama', 'DefiLlama', 'market'],
    ['geckoterminal', 'GeckoTerminal', 'dex-quote'],
  ] as const).map(([id, provider, family]) => seam({
    id, provider, family, group: 'keyless-recorded',
    envName: null, envNameState: 'NONE_KEYLESS',
    recordedState: 'Keyless leg wired/recorded elsewhere; this registry makes no live claim — freshness/provenance must be verified in preview before any LIVE label.',
  })),

  /* --- registry-candidate: exact name recorded, no signup --- */
  ...([
    ['census', 'US Census ACS', 'gov-data', 'MTI6_CENSUS_API_KEY'],
    ['eia', 'EIA energy', 'gov-data', 'MTI6_EIA_API_KEY'],
    ['usajobs', 'USAJobs', 'jobs', 'MTI6_USAJOBS_API_KEY'],
    ['fred', 'FRED', 'gov-data', 'MTI6_FRED_API_KEY'],
    ['hud', 'HUD housing', 'gov-data', 'MTI6_HUD_API_KEY'],
    ['ticketmaster', 'Ticketmaster Discovery', 'events', 'MTI6_TICKETMASTER_API_KEY'],
    ['abuseipdb', 'AbuseIPDB', 'security', 'MTI6_ABUSEIPDB_API_KEY'],
    ['virustotal', 'VirusTotal', 'security', 'MTI6_VIRUSTOTAL_API_KEY'],
    ['opensea', 'OpenSea', 'onchain', 'MTI6_OPENSEA_API_KEY'],
    ['brave', 'Brave Search', 'search', 'MTI6_BRAVE_API_KEY'],
    ['youtube', 'YouTube Data', 'media', 'MTI6_YOUTUBE_API_KEY'],
  ] as const).map(([id, provider, family, envName]) => seam({
    id, provider, family, group: 'registry-candidate',
    envName, envNameState: 'EXACT_RECORDED',
    ownerStep: `Only if Daniel picks it (free-first, one at a time): signup, then ${place(envName)} A wiring lane must add the read site first.`,
    recordedState: 'Planned queue/registry row only; no signup evidence, no read site; signup alone unlocks nothing.',
  })),
  seam({ id: 'jupiter', provider: 'Jupiter', family: 'dex-quote', group: 'registry-candidate', quoteOnly: true,
    envName: 'MTI6_JUPITER_API_KEY', envNameState: 'EXACT_RECORDED',
    ownerStep: 'Optional later step only: free Jupiter key dashboard-to-Netlify as MTI6_JUPITER_API_KEY if higher quote rate is wanted.',
    recordedState: 'Keyless quote-only leg wired (no taker sent, no transaction returned); optional free key raises rate; key seam itself NOT_CONNECTED.' }),

  /* --- proposed-candidate: inventory name, paper name only --- */
  ...([
    ['zerox', '0x', 'dex-quote', 'MTI6_0X_API_KEY'],
    ['ankr', 'Ankr', 'onchain', 'MTI6_ANKR_API_KEY'],
    ['birdeye', 'Birdeye', 'market', 'MTI6_BIRDEYE_API_KEY'],
    ['cryptocompare', 'CryptoCompare', 'market', 'MTI6_CRYPTOCOMPARE_API_KEY'],
    ['etsy', 'Etsy', 'commerce', 'MTI6_ETSY_API_KEY'],
    ['guardian', 'Guardian', 'news', 'MTI6_GUARDIAN_API_KEY'],
    ['jooble', 'Jooble', 'jobs', 'MTI6_JOOBLE_API_KEY'],
    ['opensky', 'OpenSky', 'transit', 'MTI6_OPENSKY_API_KEY'],
    ['reed', 'Reed', 'jobs', 'MTI6_REED_API_KEY'],
    ['reliefweb', 'ReliefWeb', 'news', 'MTI6_RELIEFWEB_API_KEY'],
    ['tfl', 'TfL', 'transit', 'MTI6_TFL_API_KEY'],
    ['thegraph', 'The Graph', 'onchain', 'MTI6_THEGRAPH_API_KEY'],
    ['themuse', 'The Muse', 'jobs', 'MTI6_THEMUSE_API_KEY'],
    ['x', 'X', 'media', 'MTI6_X_API_KEY'],
    ['ny511', '511NY', 'transit', 'MTI6_511NY_API_KEY'],
  ] as const).map(([id, provider, family, envName]) => seam({
    id, provider, family, group: 'proposed-candidate',
    envName, envNameState: 'PROPOSED_NOT_READ', costClass: 'UNKNOWN_FREE_FIRST',
    ownerStep: `Do NOT place a key yet: a wiring lane must adopt ${envName} in code and Daniel must pick the signup (free-first) before any placement.`,
    recordedState: 'Registry candidate in inventory, no signup evidence, no read site; env name proposed by convention only.',
  })),

  /* --- no-seam-yet: inventory gaps, seam created here on paper --- */
  ...([
    ['openweather', 'OpenWeather', 'weather', 'MTI6_OPENWEATHER_API_KEY', 'MTI6_OPENWEATHER_KEY'],
    ['newsapi', 'NewsAPI', 'news', 'MTI6_NEWSAPI_API_KEY', null],
    ['serpapi', 'SerpApi', 'search', 'MTI6_SERPAPI_API_KEY', 'MTI6_SERPAPI_KEY'],
    ['dexpaprika', 'DexPaprika', 'dex-quote', 'MTI6_DEXPAPRIKA_API_KEY', 'MTI6_DEXPAPRIKA_KEY'],
    ['groq', 'Groq (STAR candidate)', 'ai', 'MTI6_GROQ_API_KEY', null],
    ['alphavantage', 'Alpha Vantage', 'market', 'MTI6_ALPHAVANTAGE_API_KEY', 'MTI6_ALPHAVANTAGE_KEY'],
    ['finnhub', 'Finnhub', 'market', 'MTI6_FINNHUB_API_KEY', 'MTI6_FINNHUB_KEY'],
  ] as const).map(([id, provider, family, envName, alias]) => seam({
    id, provider, family, group: 'no-seam-yet',
    envName, aliasEnvNames: alias ? [alias] : undefined,
    envNameState: 'PROPOSED_NOT_READ', costClass: 'UNKNOWN_FREE_FIRST',
    ownerStep: `Do NOT place a key yet: verify free/keyless tier first, wiring lane adopts ${envName} in code, then Daniel signs up/places if he picks it.`,
    recordedState: 'No seam existed before this registry; no signup, no read site. Groq is a free-first STAR anchor candidate; STAR routing still needs its own authorization.',
  })),
];

/** The five seams Daniel named first, in his order. */
export const OWNER_FIRST_ENV_NAMES = [
  'MTI6_COINGECKO_API_KEY', 'MTI6_CMC_API_KEY', 'MTI6_NASA_FIRMS_MAP_KEY',
  'VITE_MTI6_REOWN_PROJECT_ID', 'MTI6_LOCATIONIQ_KEY',
] as const;

export function seamByEnvName(envName: string): ApiLivePrepSeam | null {
  return API_LIVE_PREP_SEAMS.find(
    (s) => s.envName === envName || s.aliasEnvNames?.includes(envName)) ?? null;
}

/** Daniel's ordered queue: his five first, then remaining
 *  owner-key-pending, then confirmations. Candidates excluded —
 *  they need his pick + a wiring lane before any key step. */
export function ownerQueue(): ApiLivePrepSeam[] {
  const first = OWNER_FIRST_ENV_NAMES
    .map((n) => seamByEnvName(n)).filter((s): s is ApiLivePrepSeam => s !== null);
  const rest = API_LIVE_PREP_SEAMS.filter(
    (s) => s.group === 'owner-key-pending' && !first.includes(s));
  const confirm = API_LIVE_PREP_SEAMS.filter(
    (s) => s.group === 'stored-recorded' && s.ownerStep !== null);
  return [...first, ...rest, ...confirm];
}

export interface ApiLivePrepSummary {
  total: number;
  byGroup: Record<LivePrepGroup, number>;
  exactReadByCode: number;
  exactRecorded: number;
  proposedNotRead: number;
  keyless: number;
  seamState: 'NOT_CONNECTED';
  execution: 'DISABLED';
}

export function summarizeApiLivePrep(
  seams: ApiLivePrepSeam[] = API_LIVE_PREP_SEAMS,
): ApiLivePrepSummary {
  const byGroup = {
    'owner-key-pending': 0, 'stored-recorded': 0, 'keyless-recorded': 0,
    'registry-candidate': 0, 'proposed-candidate': 0, 'no-seam-yet': 0,
  } as Record<LivePrepGroup, number>;
  for (const s of seams) byGroup[s.group]++;
  return {
    total: seams.length,
    byGroup,
    exactReadByCode: seams.filter((s) => s.envNameState === 'EXACT_READ_BY_CODE').length,
    exactRecorded: seams.filter((s) => s.envNameState === 'EXACT_RECORDED').length,
    proposedNotRead: seams.filter((s) => s.envNameState === 'PROPOSED_NOT_READ').length,
    keyless: seams.filter((s) => s.envNameState === 'NONE_KEYLESS').length,
    seamState: 'NOT_CONNECTED',
    execution: 'DISABLED',
  };
}

/** Readiness for one seam = the ordered go-live gate, verbatim.
 *  No evidence (the state today) can never label anything LIVE;
 *  keyPlaced alone stays NOT_CONNECTED/NOT_CONFIGURED territory. */
export function seamReadiness(
  seamId: string,
  evidence: GoLiveEvidence = {},
): GoLiveVerdict & { seamId: string; known: boolean } {
  const known = API_LIVE_PREP_SEAMS.some((s) => s.id === seamId);
  if (!known) {
    return { seamId, known, completedSteps: 0, nextStep: 'key-placed',
      mayLabelLive: false, label: 'NOT_CONNECTED',
      reason: 'Unknown seam id — NOT_CONNECTED; nothing is promoted for a seam that does not exist.' };
  }
  return { seamId, known, ...evaluateGoLive(evidence) };
}

const ENV_NAME_PATTERN = /^[A-Z][A-Z0-9_]*$/;
const VALUE_SHAPED_FIELDS = [
  'value', 'apikey', 'api_key', 'secret', 'token', 'password',
  'credential', 'authorization',
];

/** Structural validation. [] is clean. Catches duplicates,
 *  malformed/near-miss names, DeepSeek, value smuggling, VITE_
 *  secrets, proposed names claimed as read, and any softening
 *  of the NOT_CONNECTED / DISABLED pins. Also cross-checks that
 *  every provider env name the proxy/client already reads
 *  (api-key-seam-inventory) has a live-prep seam here. */
export function validateApiLivePrepSeams(
  seams: ApiLivePrepSeam[] = API_LIVE_PREP_SEAMS,
): string[] {
  const problems: string[] = [];
  const ids = new Set<string>();
  const names = new Set<string>();
  for (const s of seams) {
    if (ids.has(s.id)) problems.push(`duplicate seam id: ${s.id}`);
    ids.add(s.id);
    if (/deepseek/i.test(s.id) || /deepseek/i.test(s.provider)) {
      problems.push(`excluded provider present: ${s.id}`);
    }
    if (s.seamState !== 'NOT_CONNECTED') problems.push(`seam must stay NOT_CONNECTED: ${s.id}`);
    if (s.execution !== 'DISABLED') problems.push(`execution must stay DISABLED: ${s.id}`);
    if (s.envName === null) {
      if (s.envNameState !== 'NONE_KEYLESS') problems.push(`keyless seam must be NONE_KEYLESS: ${s.id}`);
      if (s.surface !== 'keyless') problems.push(`keyless seam surface must be keyless: ${s.id}`);
    } else {
      if (!ENV_NAME_PATTERN.test(s.envName)) problems.push(`malformed env name: ${s.id}:${s.envName}`);
      if (names.has(s.envName)) problems.push(`duplicate env name: ${s.envName}`);
      names.add(s.envName);
      if (s.envNameState === 'NONE_KEYLESS') problems.push(`named seam cannot be NONE_KEYLESS: ${s.id}`);
      const isVite = s.envName.startsWith('VITE_');
      if (isVite && s.surface !== 'client-public-id') {
        problems.push(`VITE_ name must be a public ID, never a secret: ${s.id}`);
      }
      if (!isVite && s.surface === 'client-public-id') {
        problems.push(`client-public-id must use a VITE_ name: ${s.id}`);
      }
      for (const alias of s.aliasEnvNames ?? []) {
        if (!ENV_NAME_PATTERN.test(alias) || alias.startsWith('VITE_')) {
          problems.push(`malformed alias env name: ${s.id}:${alias}`);
        }
        if (names.has(alias)) problems.push(`duplicate env name: ${alias}`);
        names.add(alias);
      }
      if (s.envNameState === 'PROPOSED_NOT_READ' && s.group === 'owner-key-pending') {
        problems.push(`proposed name cannot be owner-key-pending (code does not read it): ${s.id}`);
      }
    }
    if (s.group === 'owner-key-pending' && !s.ownerStep) {
      problems.push(`owner-key-pending seam needs an owner step: ${s.id}`);
    }
    for (const field of Object.keys(s)) {
      const normalized = field.toLowerCase().replace(/[^a-z_]/g, '');
      if (VALUE_SHAPED_FIELDS.includes(normalized)) {
        problems.push(`value-shaped field forbidden (names only): ${s.id}.${field}`);
      }
    }
  }
  for (const name of OWNER_FIRST_ENV_NAMES) {
    if (!names.has(name)) problems.push(`owner-first env name missing: ${name}`);
  }
  // Cross-check vs the read-site inventory (legacy alias excluded:
  // COINGECKO_API_KEY is recorded in the coingecko seam's state,
  // never a placement target).
  for (const read of PROVIDER_KEY_SEAMS) {
    if (read.envName === 'COINGECKO_API_KEY') continue;
    if (!names.has(read.envName)) {
      problems.push(`read-site env name has no live-prep seam: ${read.envName}`);
    }
  }
  return problems;
}
