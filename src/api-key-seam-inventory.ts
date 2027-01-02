/* API key-seam inventory — NAMES ONLY (Wave 9, lane group D,
 * 2026-12-15).
 *
 * Every env-var NAME the server proxy actually reads at base
 * e2056f6 (grep of netlify/functions/*.mjs `env.<NAME>` /
 * `process.env.<NAME>`), plus the two client-public IDs read in
 * src/. No values anywhere — this file could not hold one if it
 * wanted to: the validator refuses value-shaped fields.
 *
 * Stored state is UNKNOWN for every seam: this lane ran no
 * Netlify dashboard check, so it claims nothing about what is
 * stored. Even where a key is stored, the ceiling claim is
 * KEY_STORED — KEY STORED is not CONNECTED (see
 * provider-connection-truth.ts for the full chain).
 *
 * `registryRecorded` marks whether the name also appears as a
 * `keyName` in packages/knowledge-data/src/api-registry-
 * catalog-*.ts. Seams the proxy reads but the registry does not
 * record are derived into REGISTRY_GAP_SEAMS — a real gap list,
 * computed, not asserted.
 *
 * DeepSeek has no seam here and never will: REVOKED, excluded
 * everywhere. Execution is DISABLED on every seam; an inventory
 * row wires nothing, calls nothing, and spends nothing.
 */

export type KeySeamSurface =
  | 'server-only'
  | 'client-public-id'
  | 'owner-lock-not-a-provider'
  | 'infra-not-a-provider';

export interface ApiKeySeam {
  /** Env variable NAME only. Never a value. */
  envName: string;
  provider: string;
  surface: KeySeamSurface;
  /** Where the name is read (file), at base e2056f6. */
  readSite: string;
  /** Also recorded as keyName in the api-registry catalogs. */
  registryRecorded: boolean;
  /** This lane measured no dashboard state. */
  storedState: 'UNKNOWN';
  /** Highest claim a stored key alone could ever support. */
  claimCeiling: 'KEY_STORED';
  keyStoredCountsAsConnected: false;
  execution: 'DISABLED';
}

const PROXY = 'netlify/functions/mti6-proxy.mjs';

function seam(
  envName: string,
  provider: string,
  surface: KeySeamSurface,
  readSite: string,
  registryRecorded: boolean,
): ApiKeySeam {
  return {
    envName,
    provider,
    surface,
    readSite,
    registryRecorded,
    storedState: 'UNKNOWN',
    claimCeiling: 'KEY_STORED',
    keyStoredCountsAsConnected: false,
    execution: 'DISABLED',
  };
}

export const API_KEY_SEAMS: ApiKeySeam[] = [
  // STAR provider chain (OpenRouter -> Anthropic -> Gemini).
  seam('MTI6_STAR_API_KEY', 'OpenRouter (STAR)', 'server-only', PROXY, true),
  seam('ANTHROPIC_API_KEY', 'Anthropic Claude (STAR)', 'server-only', PROXY, true),
  seam('GEMINI_API_KEY', 'Google Gemini (STAR)', 'server-only', PROXY, true),
  // Prices / geocoding.
  seam('MTI6_COINGECKO_API_KEY', 'CoinGecko', 'server-only', PROXY, true),
  seam('COINGECKO_API_KEY', 'CoinGecko (legacy alias name)', 'server-only', PROXY, false),
  seam('MTI6_GEOAPIFY_KEY', 'Geoapify', 'server-only', PROXY, true),
  seam('MTI6_LOCATIONIQ_KEY', 'LocationIQ', 'server-only', PROXY, true),
  // On-chain / market data.
  seam('ALCHEMY_API_KEY', 'Alchemy', 'server-only', PROXY, true),
  seam('ETHERSCAN_API_KEY', 'Etherscan', 'server-only', PROXY, true),
  seam('MTI6_HELIUS_API_KEY', 'Helius', 'server-only', PROXY, true),
  seam('MTI6_CMC_API_KEY', 'CoinMarketCap', 'server-only', PROXY, true),
  // Free-queue legs read by the proxy, not yet in the registry.
  seam('MTI6_LIFI_API_KEY', 'LI.FI', 'server-only', PROXY, false),
  seam('MTI6_RELAY_API_KEY', 'Relay', 'server-only', PROXY, false),
  seam('MTI6_OPENAQ_API_KEY', 'OpenAQ', 'server-only', PROXY, false),
  seam('MTI6_NASA_FIRMS_MAP_KEY', 'NASA FIRMS', 'server-only', PROXY, false),
  // Adopt-wave gateway legs (canonical + shorter alias names).
  seam('MTI6_GROQ_API_KEY', 'Groq', 'server-only', PROXY, false),
  seam('MTI6_OPENWEATHER_API_KEY', 'OpenWeather', 'server-only', PROXY, false),
  seam('MTI6_OPENWEATHER_KEY', 'OpenWeather (alias name)', 'server-only', PROXY, false),
  seam('MTI6_DEXPAPRIKA_API_KEY', 'DexPaprika', 'server-only', PROXY, false),
  seam('MTI6_DEXPAPRIKA_KEY', 'DexPaprika (alias name)', 'server-only', PROXY, false),
  seam('MTI6_ALPHA_VANTAGE_API_KEY', 'Alpha Vantage (canonical Netlify name, read first)', 'server-only', PROXY, false),
  seam('MTI6_ALPHAVANTAGE_API_KEY', 'Alpha Vantage (alias name)', 'server-only', PROXY, false),
  seam('MTI6_ALPHAVANTAGE_KEY', 'Alpha Vantage (alias name)', 'server-only', PROXY, false),
  seam('MTI6_GUARDIAN_API_KEY', 'Guardian', 'server-only', PROXY, false),
  seam('MTI6_CESIUM_ION_TOKEN', 'Cesium ion (presence only; value never returned)', 'server-only', PROXY, false),
  seam('MTI6_FINNHUB_API_KEY', 'Finnhub', 'server-only', PROXY, false),
  seam('MTI6_WS_RELAY_URL', 'Finnhub WS relay (base URL)', 'server-only', PROXY, false),
  seam('MTI6_WS_RELAY_TOKEN', 'Finnhub WS relay', 'server-only', PROXY, false),
  seam('MTI6_FINNHUB_KEY', 'Finnhub (alias name)', 'server-only', PROXY, false),
  seam('MTI6_SERPAPI_API_KEY', 'SerpApi', 'server-only', PROXY, false),
  seam('MTI6_SERPAPI_KEY', 'SerpApi (alias name)', 'server-only', PROXY, false),
  seam('MTI6_OPENAQ_KEY', 'OpenAQ (alias name)', 'server-only', PROXY, false),
  // Weather / media / transit.
  seam('MTI6_WINDY_API_KEY', 'Windy', 'server-only', PROXY, true),
  seam('MTI6_TWITCH_CLIENT_ID', 'Twitch', 'server-only', PROXY, true),
  seam('MTI6_TWITCH_CLIENT_SECRET', 'Twitch', 'server-only', PROXY, false),
  seam('TRANSITLAND_API_KEY', 'Transitland', 'server-only', PROXY, true),
  // Gateway legs added since base e2056f6 (recount 2027-01-02
  // cycle5 laneB: proxy env names grep vs inventory; names only,
  // stored UNKNOWN, KEY_STORED ceiling, none registry-recorded).
  seam('COINBASE_CDP_API_KEY_NAME', 'Coinbase CDP (key name, alias)', 'server-only', PROXY, false),
  seam('COINBASE_CDP_API_PRIVATE_KEY', 'Coinbase CDP (alias name)', 'server-only', PROXY, false),
  seam('COINBASE_PORTFOLIO_UUID', 'Coinbase (portfolio ID, alias)', 'server-only', PROXY, false),
  seam('COINBASE_VIEW_ONLY', 'Coinbase (view-only flag, alias)', 'server-only', PROXY, false),
  seam('MTI6_ANAM_API_KEY', 'Anam', 'server-only', PROXY, false),
  seam('MTI6_ASSEMBLYAI_API_KEY', 'AssemblyAI', 'server-only', PROXY, false),
  seam('MTI6_CARTESIA_API_KEY', 'Cartesia', 'server-only', PROXY, false),
  seam('MTI6_CENSUS_API_KEY', 'US Census ACS', 'server-only', PROXY, false),
  seam('MTI6_COINBASE_CDP_API_KEY_NAME', 'Coinbase CDP (key name)', 'server-only', PROXY, false),
  seam('MTI6_COINBASE_CDP_API_PRIVATE_KEY', 'Coinbase CDP', 'server-only', PROXY, false),
  seam('MTI6_COINBASE_PORTFOLIO_UUID', 'Coinbase (portfolio ID)', 'server-only', PROXY, false),
  seam('MTI6_COINBASE_VIEW_ONLY', 'Coinbase (view-only flag)', 'server-only', PROXY, false),
  seam('MTI6_CONGRESS_API_KEY', 'Congress.gov', 'server-only', PROXY, false),
  seam('MTI6_COURTLISTENER_API_KEY', 'CourtListener', 'server-only', PROXY, false),
  seam('MTI6_DEEPGRAM_API_KEY', 'Deepgram', 'server-only', PROXY, false),
  seam('MTI6_EDENAI_API_KEY', 'Eden AI', 'server-only', PROXY, false),
  seam('MTI6_EIA_API_KEY', 'EIA energy', 'server-only', PROXY, false),
  seam('MTI6_ELEVENLABS_API_KEY', 'ElevenLabs', 'server-only', PROXY, false),
  seam('MTI6_FRED_API_KEY', 'FRED', 'server-only', PROXY, false),
  seam('MTI6_GNEWS_API_KEY', 'GNews', 'server-only', PROXY, false),
  seam('MTI6_HUGGINGFACE_API_KEY', 'Hugging Face', 'server-only', PROXY, false),
  seam('MTI6_MAPBOX_PUBLIC_TOKEN', 'Mapbox (public token, server-read)', 'server-only', PROXY, false),
  seam('MTI6_NASA_API_KEY', 'NASA api.nasa.gov', 'server-only', PROXY, false),
  seam('MTI6_NPS_API_KEY', 'NPS', 'server-only', PROXY, false),
  seam('MTI6_NREL_API_KEY', 'NREL', 'server-only', PROXY, false),
  seam('MTI6_NSW_API_KEY', 'NSW (Australia)', 'server-only', PROXY, false),
  seam('MTI6_NVIDIA_API_KEY', 'NVIDIA', 'server-only', PROXY, false),
  seam('MTI6_NYT_API_KEY', 'NYT', 'server-only', PROXY, false),
  seam('MTI6_OLLAMA_API_KEY', 'Ollama', 'server-only', PROXY, false),
  seam('MTI6_OPENCHARGEMAP_API_KEY', 'OpenChargeMap', 'server-only', PROXY, false),
  seam('MTI6_OSM_CONTACT', 'OpenStreetMap (contact config, not a key)', 'server-only', PROXY, false),
  seam('MTI6_OSM_REFERER', 'OpenStreetMap (referer config, not a key)', 'server-only', PROXY, false),
  seam('MTI6_RIDB_API_KEY', 'RIDB', 'server-only', PROXY, false),
  seam('MTI6_SIMLI_API_KEY', 'Simli', 'server-only', PROXY, false),
  seam('MTI6_TAVUS_API_KEY', 'Tavus', 'server-only', PROXY, false),
  seam('MTI6_TOMTOM_API_KEY', 'TomTom', 'server-only', PROXY, false),
  seam('MTI6_USDA_API_KEY', 'USDA', 'server-only', PROXY, false),
  seam('MTI6_USDA_QUICKSTATS_API_KEY', 'USDA QuickStats', 'server-only', PROXY, false),
  // Infra names the proxy reads — not provider keys.
  seam('MTI6_BOT_TICK_CRON_SECRET', 'Bot-tick cron secret (infra, not a provider)', 'infra-not-a-provider', PROXY, false),
  seam('MTI6_EDGE_GATE_PASSWORD', 'Edge gate password (infra, not a provider)', 'infra-not-a-provider', PROXY, false),
  seam('MTI6_EDGE_GATE_USER', 'Edge gate user (infra, not a provider)', 'infra-not-a-provider', PROXY, false),
  seam('MTI6_GATEWAY_IP_SALT', 'Gateway IP salt (infra, not a provider)', 'infra-not-a-provider', PROXY, false),
  // Owner lock — read by the proxy, but NOT provider keys and
  // never counted as provider seams.
  seam('MTI6_APP_LOCK_HASH', 'Owner lock (not a provider)', 'owner-lock-not-a-provider', PROXY, false),
  seam('MTI6_APP_LOCK_PASSWORD', 'Owner lock (not a provider)', 'owner-lock-not-a-provider', PROXY, false),
  // Client-public identifiers (IDs, not secrets; still names only).
  seam('VITE_MTI6_REOWN_PROJECT_ID', 'Reown / WalletConnect', 'client-public-id', 'src/', false),
  seam('VITE_MTI6_GOOGLE_CLIENT_ID', 'Google sign-in', 'client-public-id', 'src/', false),
];

/** Provider seams only — owner-lock names excluded. Derived. */
export const PROVIDER_KEY_SEAMS: ApiKeySeam[] = API_KEY_SEAMS.filter(
  (s) => s.surface !== 'owner-lock-not-a-provider'
    && s.surface !== 'infra-not-a-provider',
);

/** Seams the proxy reads that the api-registry catalogs do not
 *  record as a keyName. Derived — the gap closes by recording
 *  them in the registry, never by deleting the seam here. */
export const REGISTRY_GAP_SEAMS: ApiKeySeam[] = PROVIDER_KEY_SEAMS.filter(
  (s) => !s.registryRecorded,
);

export interface ApiKeySeamSummary {
  totalNames: number;
  providerSeams: number;
  serverOnly: number;
  clientPublicIds: number;
  ownerLockNames: number;
  infraNames: number;
  registryRecorded: number;
  registryGaps: number;
  storedState: 'UNKNOWN';
  execution: 'DISABLED';
}

export function summarizeApiKeySeams(
  seams: ApiKeySeam[] = API_KEY_SEAMS,
): ApiKeySeamSummary {
  const provider = seams.filter((s) => s.surface !== 'owner-lock-not-a-provider'
    && s.surface !== 'infra-not-a-provider');
  return {
    totalNames: seams.length,
    providerSeams: provider.length,
    serverOnly: seams.filter((s) => s.surface === 'server-only').length,
    clientPublicIds: seams.filter((s) => s.surface === 'client-public-id').length,
    ownerLockNames: seams.filter((s) => s.surface === 'owner-lock-not-a-provider').length,
    infraNames: seams.filter((s) => s.surface === 'infra-not-a-provider').length,
    registryRecorded: provider.filter((s) => s.registryRecorded).length,
    registryGaps: provider.filter((s) => !s.registryRecorded).length,
    storedState: 'UNKNOWN',
    execution: 'DISABLED',
  };
}

const ENV_NAME_PATTERN = /^[A-Z][A-Z0-9_]*$/;
const VALUE_SHAPED_FIELDS = [
  'value', 'apikey', 'api_key', 'secret', 'token', 'password',
  'credential', 'authorization',
];

/** Structural validation. Returns problem strings; [] is clean.
 *  Catches duplicates, malformed names, DeepSeek, any attempt to
 *  smuggle a value in, and any softening of the truth pins. */
export function validateApiKeySeams(
  seams: ApiKeySeam[] = API_KEY_SEAMS,
): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const s of seams) {
    if (!ENV_NAME_PATTERN.test(s.envName)) {
      problems.push(`malformed env name: ${s.envName}`);
    }
    if (seen.has(s.envName)) problems.push(`duplicate env name: ${s.envName}`);
    seen.add(s.envName);
    if (/deepseek/i.test(s.envName) || /deepseek/i.test(s.provider)) {
      problems.push(`excluded provider present: ${s.envName}`);
    }
    if (s.keyStoredCountsAsConnected !== false) {
      problems.push(`KEY STORED must not count as connected: ${s.envName}`);
    }
    if (s.claimCeiling !== 'KEY_STORED') {
      problems.push(`claim ceiling must stay KEY_STORED: ${s.envName}`);
    }
    if (s.execution !== 'DISABLED') {
      problems.push(`execution must stay DISABLED: ${s.envName}`);
    }
    for (const field of Object.keys(s)) {
      const normalized = field.toLowerCase().replace(/[^a-z_]/g, '');
      if (VALUE_SHAPED_FIELDS.includes(normalized)) {
        problems.push(`value-shaped field forbidden (names only): ${s.envName}.${field}`);
      }
    }
  }
  return problems;
}
