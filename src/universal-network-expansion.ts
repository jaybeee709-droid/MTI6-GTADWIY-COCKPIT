/* Universal Network Expansion + Network Fallback Engine record
 * (Daniel paste 2026-12-16 18:46 EST, reconciled live same day).
 *
 * RECONCILED LIVE STATE (record, 2026-12-16 ~18:45 EST gateway
 * rpc.federation probe): 53 rows — 48 LIVE read-only, Blast +
 * Moonbeam UNREACHABLE, Alchemy/Helius keyed legs + Daniel VPS
 * NOT_CONNECTED. That probe is a dated record, never a standing
 * liveness claim: re-probe before relying on it. NASA FIRMS key
 * is KEY STORED in Netlify (MTI6_NASA_FIRMS_MAP_KEY, name only)
 * live-verified after aca0e91 deploy (see NASA_FIRMS_RECORD).
 *
 * This module is catalog + pure routing logic only. It makes NO
 * network call, holds NO key, activates NO device feature, and
 * executes NOTHING: signing/broadcasting/trading capabilities are
 * refused by construction. New seams are NOT_CONNECTED /
 * UNMEASURED / UNVERIFIED until a measured, owner-authorized,
 * read-only probe is handed in. Free-first with a $0 budget:
 * no free provider guarantees unlimited use, so quota, licence
 * (free != commercial-use rights), and capability are checked
 * before a route is chosen, cache is labelled stale, and the
 * honest end state is UNAVAILABLE — never fabricated data.
 * DeepSeek revoked/excluded, absent. Duplicate accounts under
 * different emails stay separate (account-scoped-seams.ts). */

export type SeamStatus = 'NOT_CONNECTED';
export type HealthState = 'UNMEASURED';
export type VerificationState = 'UNVERIFIED';

/* ---- Reconciled live record (dated, not a liveness claim) ---- */

export const RPC_FEDERATION_RECORD_2026_12_16 = {
  measuredAt: '2026-12-16T18:45-05:00',
  source: 'Deploy Preview gateway rpc.federation probe (read-only)',
  rows: 53,
  liveReadOnly: 48,
  unreachable: ['Blast', 'Moonbeam'],
  notConnected: ['Ethereum/Base (Alchemy)', 'Solana (Helius)', 'Daniel VPS nodes'],
  execution: 'DISABLED',
  note: 'Dated record only. Re-probe live before relying on any row; UNREACHABLE that day is not permanently dead, LIVE that day is not live now.',
} as const;

export const NASA_FIRMS_RECORD_2026_12_16 = {
  state: 'LIVE_VERIFIED_RECORD',
  envName: 'MTI6_NASA_FIRMS_MAP_KEY',
  note: 'Key in Netlify secret MTI6_NASA_FIRMS_MAP_KEY (code env name matches exactly); gateway nasaFirms false pre-deploy, true after aca0e91 deploy; nasa.firmsArea answered live 2026-12-16 19:08 EST, 0 detections in test box.',
} as const;

/* ---- 1. Blockchain expansion seams (missing chains) ---- */

export type ChainFamily =
  | 'PAYMENT' | 'CROSS_CHAIN' | 'L2_EXPANSION' | 'BITCOIN_ECOSYSTEM'
  | 'SPECIALIZED' | 'DEPIN' | 'HISTORICAL_EMERGING' | 'ALT_L1';

export interface ChainExpansionSeam {
  id: string;
  chain: string;
  family: ChainFamily;
  status: SeamStatus;
  healthState: HealthState;
  verificationState: VerificationState;
  execution: 'DISABLED';
  /** Read capabilities a future probe may verify; never signing. */
  readCapabilities: string[];
  /** Fallback ladder to build, in order. Explorer != RPC. */
  fallbackLadder: string[];
  boundary: string;
}

const LADDER = [
  'primary authenticated RPC (key dashboard-to-Netlify, name only here)',
  'secondary independently operated RPC',
  'public read-only RPC where terms permit (rate-limited; not production-grade)',
  'indexer/explorer API for the capabilities it actually supports',
  'cached verified data, labelled stale with age',
  'explicit UNAVAILABLE when no trustworthy route exists',
];
const CHAIN_BOUNDARY = 'Catalog seam only: verify docs/terms/quota/licence, free public read probe first, owner-authorized keyed leg second, preview verify. No signing, broadcasting, bridging, or money movement ever in this layer.';
const C = (id: string, chain: string, family: ChainFamily, caps: string[]): ChainExpansionSeam => ({
  id, chain, family, status: 'NOT_CONNECTED', healthState: 'UNMEASURED',
  verificationState: 'UNVERIFIED', execution: 'DISABLED',
  readCapabilities: caps, fallbackLadder: LADDER, boundary: CHAIN_BOUNDARY,
});

export const CHAIN_EXPANSION_SEAMS: ChainExpansionSeam[] = [
  C('chain.litecoin', 'Litecoin', 'PAYMENT', ['block height', 'address balance (watch-only)', 'tx lookup']),
  C('chain.xrp-ledger', 'XRP Ledger', 'PAYMENT', ['ledger index', 'account info (watch-only)', 'tx lookup']),
  C('chain.cosmos-hub', 'Cosmos Hub', 'CROSS_CHAIN', ['block height', 'account balance (watch-only)', 'validator set']),
  C('chain.osmosis', 'Osmosis', 'CROSS_CHAIN', ['block height', 'pool/quote observation only']),
  C('chain.starknet', 'Starknet', 'L2_EXPANSION', ['block number', 'contract read call']),
  C('chain.lightning', 'Bitcoin Lightning', 'BITCOIN_ECOSYSTEM', ['network graph stats', 'node/channel observation only']),
  C('chain.stacks', 'Stacks', 'BITCOIN_ECOSYSTEM', ['block height', 'contract read call']),
  C('chain.rootstock', 'Rootstock', 'BITCOIN_ECOSYSTEM', ['block number', 'contract read call']),
  C('chain.filecoin', 'Filecoin', 'SPECIALIZED', ['chain head', 'storage deal observation']),
  C('chain.internet-computer', 'Internet Computer', 'SPECIALIZED', ['canister read query', 'subnet status']),
  C('chain.iota', 'IOTA', 'SPECIALIZED', ['ledger info', 'address balance (watch-only)']),
  C('chain.helium', 'Helium', 'DEPIN', ['hotspot/coverage observation', 'network stats']),
  C('chain.render', 'Render', 'DEPIN', ['network/job observation only']),
  C('chain.akash', 'Akash', 'DEPIN', ['block height', 'deployment observation only']),
  C('chain.monero', 'Monero', 'HISTORICAL_EMERGING', ['block height', 'network info only; no view-key collection']),
  C('chain.tezos', 'Tezos', 'HISTORICAL_EMERGING', ['block level', 'contract read call']),
  C('chain.injective', 'Injective', 'ALT_L1', ['block height', 'market observation only']),
];

/* ---- 2. Wireless / device tiers ---- */

export type WirelessTier = 1 | 2 | 3;
export interface WirelessTierSeam {
  id: string;
  label: string;
  tier: WirelessTier;
  status: SeamStatus;
  healthState: HealthState;
  /** Sensitive features are never silently activated by STAR. */
  activation: 'OWNER_ONLY_EXPLICIT' | 'OWNER_CONFIGURED';
  sensitive: boolean;
  hardwareGate: string;
  note: string;
}
const W = (id: string, label: string, tier: WirelessTier,
  activation: WirelessTierSeam['activation'], sensitive: boolean,
  hardwareGate: string, note: string): WirelessTierSeam => ({
  id, label, tier, status: 'NOT_CONNECTED', healthState: 'UNMEASURED',
  activation, sensitive, hardwareGate, note,
});

export const WIRELESS_TIER_SEAMS: WirelessTierSeam[] = [
  /* Tier 1 — first */
  W('wireless.tailscale', 'Tailscale', 1, 'OWNER_ONLY_EXPLICIT', true, 'Galaxy A14 5G + each joined device', 'First private-network priority; Daniel approves each device join. Seam exists in wireless-device-rpc-seams; not connected.'),
  W('wireless.wifi', 'Wi-Fi', 1, 'OWNER_CONFIGURED', false, 'Galaxy A14 5G', 'Phone online does not make an MTI6 seam connected; SSID/password never collected.'),
  W('wireless.ethernet', 'Ethernet / LAN', 1, 'OWNER_CONFIGURED', false, 'Future laptop/built PC (no purchase authorized)', 'Wired path once hardware exists; home LAN discovery only with owner say-so.'),
  W('wireless.gps', 'GPS / GNSS location', 1, 'OWNER_ONLY_EXPLICIT', true, 'Galaxy A14 5G', 'Never silently activated or tracked; position UNKNOWN (null) until Daniel grants permission for a defined use.'),
  W('wireless.bluetooth', 'Bluetooth / BLE', 1, 'OWNER_ONLY_EXPLICIT', true, 'Galaxy A14 5G + accessory', 'No silent scanning/pairing; Daniel pairs each accessory on-device.'),
  W('wireless.usb', 'USB', 1, 'OWNER_CONFIGURED', false, 'Galaxy A14 5G / future laptop', 'Direct device link; no MTI6 session started.'),
  /* Tier 2 */
  W('wireless.cellular', 'Cellular 4G/5G/LTE', 2, 'OWNER_CONFIGURED', false, 'Galaxy A14 5G, carrier plan', 'Fallback data path; heavy traffic costs carrier data, quota-aware routing applies.'),
  W('wireless.hotspot', 'Mobile hotspot', 2, 'OWNER_ONLY_EXPLICIT', true, 'Galaxy A14 5G, plan tethering UNVERIFIED', 'Only when a second device exists; Daniel enables on handset.'),
  W('wireless.lan-discovery', 'LAN / mDNS discovery', 2, 'OWNER_ONLY_EXPLICIT', true, 'Same Wi-Fi network', 'No discovery scan run; scanning is sensitive, owner-initiated only.'),
  W('wireless.wifi-direct', 'Wi-Fi Direct / Quick Share', 2, 'OWNER_ONLY_EXPLICIT', true, 'Two capable devices', 'Receiver accepts each session; needs Bluetooth + location permission for Quick Share.'),
  W('wireless.nfc', 'NFC', 2, 'OWNER_ONLY_EXPLICIT', true, 'UNKNOWN on Daniel handset', 'Optional/lowest; confirm hardware first; wallet/card setup is Daniel alone.'),
  W('wireless.wireguard', 'WireGuard (Tailscale alternative)', 2, 'OWNER_ONLY_EXPLICIT', true, 'Each joined device', 'Alternative overlay; keys owner-generated, never collected here.'),
  W('wireless.ssh-remote', 'SSH / authenticated remote admin', 2, 'OWNER_ONLY_EXPLICIT', true, 'Future laptop/PC host', 'Device-terminal access deferred until better devices; no host reachable today.'),
  W('wireless.offline-sync', 'Offline LAN / local sync', 2, 'OWNER_CONFIGURED', false, 'Local devices', 'Resilience path: local-first data syncs when a route returns; conflicts never silently overwritten.'),
  /* Tier 3 — later, hardware-gated */
  W('wireless.matter-thread', 'Matter / Thread', 3, 'OWNER_ONLY_EXPLICIT', true, 'Compatible hub/devices (none recorded)', 'Smart-home tier; no hardware recorded, no purchase authorized.'),
  W('wireless.zigbee-zwave', 'Zigbee / Z-Wave', 3, 'OWNER_ONLY_EXPLICIT', true, 'Compatible hub/devices (none recorded)', 'IoT tier; hardware-gated.'),
  W('wireless.lora', 'LoRa / LoRaWAN', 3, 'OWNER_ONLY_EXPLICIT', true, 'Compatible radio/gateway (none recorded)', 'Long-range IoT; hardware + regional rules gated.'),
  W('wireless.satellite', 'Satellite location/comms', 3, 'OWNER_ONLY_EXPLICIT', true, 'Supported device/service (UNVERIFIED)', 'Only if handset/service support is verified; never assumed.'),
];

/* ---- 3. Data network families ---- */

export type DataFamilyState =
  | 'LIVE_VERIFIED_RECORD'      // measured live 2026-12-16 (dated record)
  | 'CONFIGURED_UNVERIFIED'     // gateway-configured, not live-tested here
  | 'KEY_STORED_AWAITING_DEPLOY'
  | 'NOT_CONNECTED';            // candidate seam, nothing connected

export interface DataFamilySeam {
  id: string;
  family: string;
  candidates: string[];
  state: DataFamilyState;
  execution: 'DISABLED';
  licenceNote: string;
  nextStep: string;
}
const D = (id: string, family: string, candidates: string[],
  state: DataFamilyState, licenceNote: string, nextStep: string): DataFamilySeam => ({
  id, family, candidates, state, execution: 'DISABLED', licenceNote, nextStep,
});
const LIC = 'Check licence/quota/terms before activation; free access != commercial-use rights (MTI6 earning context needs commercial-clear or private-use-only labelling).';

export const DATA_FAMILY_SEAMS: DataFamilySeam[] = [
  D('data.crypto-prices', 'Cryptocurrency prices', ['CoinGecko', 'CoinMarketCap', 'DefiLlama'], 'LIVE_VERIFIED_RECORD', LIC, 'CoinGecko + CoinMarketCap live-verified 2026-12-16; keep quota-aware fallback between them.'),
  D('data.currency', 'Currency rates', ['Frankfurter (ECB reference)'], 'LIVE_VERIFIED_RECORD', LIC, 'Live-verified 2026-12-16; reference rates, not tradable quotes.'),
  D('data.dns-internet', 'Internet intelligence (DNS/RDAP/CT)', ['Cloudflare DoH', 'RDAP', 'certificate transparency'], 'LIVE_VERIFIED_RECORD', LIC, 'DNS live-verified 2026-12-16; RDAP/CT seams NOT_CONNECTED.'),
  D('data.solana-rpc', 'Solana RPC', ['Solana public RPC', 'Helius (keyed leg)'], 'LIVE_VERIFIED_RECORD', LIC, 'Public RPC live-verified; Helius key stored, leg NOT_CONNECTED until tested.'),
  D('data.earth-observation', 'Earth observation / fire', ['NASA FIRMS'], 'LIVE_VERIFIED_RECORD', LIC, 'Live-verified 2026-12-16 19:08 EST after aca0e91 deploy (gateway nasaFirms true, nasa.firmsArea answered).'),
  D('data.maps-geo', 'Maps / geocoding', ['Geoapify', 'LocationIQ', 'OpenStreetMap', 'Mapbox', 'MapLibre'], 'CONFIGURED_UNVERIFIED', LIC, 'Geoapify/LocationIQ gateway-configured (LocationIQ validity UNVERIFIED, revocation conflict); OSM/Mapbox account seams NOT_CONNECTED; tile licence per provider.'),
  D('data.weather', 'Weather', ['Windy', 'NOAA', 'Open-Meteo', 'OpenWeather'], 'CONFIGURED_UNVERIFIED', 'Open-Meteo free tier is noncommercial-only; Windy configured-unverified.', 'Live-test Windy; add NOAA/Open-Meteo with licence label; OpenWeather needs signup/key.'),
  D('data.transit-traffic', 'Transit / traffic / cameras', ['Transitland', 'GTFS feeds', 'NYC/state DOT cameras'], 'CONFIGURED_UNVERIFIED', LIC, 'Live-test each configured leg; GTFS licence per agency.'),
  D('data.aviation', 'Aviation', ['ADS-B (adsb.lol)', 'OpenSky'], 'CONFIGURED_UNVERIFIED', LIC, 'Live-test ADS-B leg; OpenSky terms check before seam.'),
  D('data.disasters', 'Natural disasters', ['GDACS', 'USGS earthquakes'], 'CONFIGURED_UNVERIFIED', LIC, 'Live-test GDACS; USGS seam candidate.'),
  D('data.streams', 'Live streams', ['Twitch'], 'CONFIGURED_UNVERIFIED', LIC, 'Live-test Twitch leg; observation only.'),
  D('data.dev-infra', 'Development / storage infra', ['GitHub', 'Netlify', 'Cloudflare Worker', 'Google Drive', 'OneDrive', 'Gmail'], 'CONFIGURED_UNVERIFIED', LIC, 'In daily use; each account scope separate per email; no new grants without Daniel.'),
  D('data.ai-inference', 'AI inference', ['OpenRouter/STAR', 'Gemini', 'Ollama', 'NVIDIA', 'Eden AI', 'Groq'], 'CONFIGURED_UNVERIFIED', 'STAR routing needs its own authorization; key stored != routed. DeepSeek excluded.', 'OpenRouter/STAR verified earlier; Groq + NVIDIA gateway seams wired NOT_CONNECTED (keys via secure tap + dated call); Ollama/Eden dashboard-to-Netlify.'),
  D('data.dex-observation', 'DEX observation', ['DexScreener', 'GeckoTerminal', 'Jupiter quote', 'DexPaprika'], 'CONFIGURED_UNVERIFIED', LIC, 'Quote/observation only, execution DISABLED; DexPaprika gateway seam wired NOT_CONNECTED until key paste + dated call.'),
  D('data.cross-chain-quotes', 'Cross-chain routing quotes', ['LI.FI', 'Relay', 'Socket'], 'NOT_CONNECTED', LIC, 'LI.FI/OpenAQ verification pending, Relay signup open; quotes only, never execute/bridge.'),
  D('data.air-quality', 'Air quality', ['OpenAQ'], 'NOT_CONNECTED', LIC, 'Finish verification, key to Netlify, live-test.'),
  D('data.exchange-market-data', 'Exchange market data', ['Exchange public market-data APIs'], 'NOT_CONNECTED', LIC, 'Public ticker observation only; no account/trading keys.'),
  D('data.blockchain-analytics', 'Blockchain analytics / indexers', ['Dune', 'Etherscan-style explorers', 'The Graph'], 'NOT_CONNECTED', LIC, 'Etherscan key stored-unverified; explorer capability != RPC capability in fallback routing.'),
  D('data.financial-markets', 'Financial markets', ['Alpha Vantage', 'Finnhub', 'FRED'], 'NOT_CONNECTED', LIC, 'Signup/key + licence check; observation only.'),
  D('data.maritime', 'Maritime AIS', ['AIS data services'], 'NOT_CONNECTED', LIC, 'Free AIS coverage/licence check first.'),
  D('data.news', 'News', ['NewsAPI', 'RSS', 'GDELT'], 'NOT_CONNECTED', LIC, 'RSS/GDELT free-first; NewsAPI key + licence check.'),
  D('data.government', 'Government data', ['Data.gov', 'Census'], 'NOT_CONNECTED', LIC, 'Public datasets; attribution per dataset.'),
  D('data.research', 'Research', ['OpenAlex', 'Crossref', 'arXiv'], 'NOT_CONNECTED', LIC, 'Polite-pool/rate terms per source.'),
  D('data.security-intel', 'Security intelligence', ['CISA', 'NVD', 'OSV'], 'NOT_CONNECTED', LIC, 'Read-only advisories; never act on them automatically.'),
  D('data.speech', 'Speech', ['AssemblyAI', 'local speech engines'], 'NOT_CONNECTED', LIC, 'AssemblyAI account seam exists (rich169); key dashboard-to-Netlify; local-first preferred.'),
  D('data.oracles-storage', 'Oracles / decentralized storage', ['Chainlink', 'Pyth', 'IPFS', 'Arweave'], 'NOT_CONNECTED', LIC, 'Read-only price/storage observation; no writes/uploads without ruling.'),
  D('data.streaming-alerts', 'Streaming / notifications / email', ['WebSocket feeds', 'push notifications', 'platform email sending'], 'NOT_CONNECTED', LIC, 'Each needs its own ruling + quota design; alerts never fabricate events.'),
];

/* ---- 4. Network Fallback Engine (pure routing logic) ---- */

export const FALLBACK_ENGINE_RULES = {
  budgetUsd: 0,
  execution: 'DISABLED',
  principles: [
    '$0 operating budget enforced: a paid route is never chosen; Daniel specific yes required to change budget.',
    'Capability-aware: a fallback must support the exact requested capability (explorer API != full RPC).',
    'Quota-aware: known-exhausted quota is skipped; unknown quota is labelled UNKNOWN, never assumed unlimited.',
    'Licence-aware: commercial/earning use requires commercial-clear licence; free != commercial rights.',
    'Cache honesty: cached data is served only within max staleness and labelled STALE_CACHE with age, never as live.',
    'Honest unavailable: no trustworthy route => UNAVAILABLE with reasons; data is never fabricated or zero-filled.',
    'No silent sensitive activation: camera/location/Bluetooth scanning/discovery need explicit owner action.',
    'Account separation: duplicate accounts under different emails keep separate quotas/keys; never merged.',
    'Health is measured: UNMEASURED/UNREACHABLE/LIVE come from dated probes, not provider marketing.',
  ],
} as const;

export interface RouteCandidate {
  id: string;
  capabilities: string[];
  /** USD per call; 0 = free route. */
  costUsdPerCall: number;
  /** null = UNKNOWN quota (never treated as unlimited). */
  quotaRemaining: number | null;
  state: 'LIVE' | 'UNMEASURED' | 'UNREACHABLE' | 'NOT_CONNECTED';
  /** null = licence UNVERIFIED. */
  commercialUseAllowed: boolean | null;
  accountScope?: string;
}
export interface RouteRequest {
  capability: string;
  commercialUse: boolean;
  budgetUsd?: number;
  cache?: { ageSeconds: number; maxStaleSeconds: number } | null;
}
export interface RouteDecision {
  outcome: 'ROUTE' | 'STALE_CACHE' | 'UNAVAILABLE' | 'REFUSED_EXECUTION';
  candidateId: string | null;
  quotaUnknown: boolean;
  skipped: { id: string; reason: string }[];
  detail: string;
}

const EXECUTION_CAPABILITY = /(sign|broadcast|send|trade|swap|bridge|withdraw|transfer|execute)/i;

/** Choose a read-only route under $0/quota/licence/capability rules.
 *  Pure: no network, no device activation, no execution. */
export function selectRoute(
  candidates: RouteCandidate[], req: RouteRequest,
): RouteDecision {
  const skipped: { id: string; reason: string }[] = [];
  if (EXECUTION_CAPABILITY.test(req.capability)) {
    return { outcome: 'REFUSED_EXECUTION', candidateId: null, quotaUnknown: false,
      skipped, detail: `Capability "${req.capability}" is execution-class; MTI6 execution is DISABLED by design.` };
  }
  const budget = req.budgetUsd ?? FALLBACK_ENGINE_RULES.budgetUsd;
  for (const c of candidates) {
    if (!c.capabilities.includes(req.capability)) {
      skipped.push({ id: c.id, reason: `capability-mismatch: does not support ${req.capability}` }); continue;
    }
    if (c.state === 'UNREACHABLE' || c.state === 'NOT_CONNECTED') {
      skipped.push({ id: c.id, reason: `state ${c.state} (dated probe/record)` }); continue;
    }
    if (c.costUsdPerCall > budget) {
      skipped.push({ id: c.id, reason: `cost $${c.costUsdPerCall}/call exceeds $${budget} budget` }); continue;
    }
    if (c.quotaRemaining !== null && c.quotaRemaining <= 0) {
      skipped.push({ id: c.id, reason: 'quota exhausted (known)' }); continue;
    }
    if (req.commercialUse && c.commercialUseAllowed !== true) {
      skipped.push({ id: c.id, reason: c.commercialUseAllowed === false
        ? 'licence forbids commercial use' : 'licence UNVERIFIED for commercial use' }); continue;
    }
    return { outcome: 'ROUTE', candidateId: c.id,
      quotaUnknown: c.quotaRemaining === null, skipped,
      detail: `Route via ${c.id} for ${req.capability}; quota ${c.quotaRemaining === null ? 'UNKNOWN (not unlimited)' : `${c.quotaRemaining} remaining`}; state ${c.state}.` };
  }
  if (req.cache && req.cache.ageSeconds <= req.cache.maxStaleSeconds) {
    return { outcome: 'STALE_CACHE', candidateId: null, quotaUnknown: false, skipped,
      detail: `No live route; serving cached data labelled STALE_CACHE, age ${req.cache.ageSeconds}s (max ${req.cache.maxStaleSeconds}s). Never presented as live.` };
  }
  return { outcome: 'UNAVAILABLE', candidateId: null, quotaUnknown: false, skipped,
    detail: `UNAVAILABLE for ${req.capability}: no trustworthy $0 route and no fresh-enough cache. Honest unavailable, never fabricated.` };
}

export function universalNetworkProblems(): string[] {
  const problems: string[] = [];
  const ids = new Set<string>();
  const all = [...CHAIN_EXPANSION_SEAMS, ...WIRELESS_TIER_SEAMS, ...DATA_FAMILY_SEAMS];
  for (const s of all) {
    if (ids.has(s.id)) problems.push(`duplicate id: ${s.id}`);
    ids.add(s.id);
    if (/deepseek/i.test(s.id)) problems.push(`excluded: ${s.id}`);
  }
  for (const s of CHAIN_EXPANSION_SEAMS) {
    if (s.status !== 'NOT_CONNECTED' || s.healthState !== 'UNMEASURED'
      || s.verificationState !== 'UNVERIFIED' || s.execution !== 'DISABLED') {
      problems.push(`chain seam must stay NOT_CONNECTED/UNMEASURED/UNVERIFIED/DISABLED: ${s.id}`);
    }
    if (s.readCapabilities.some((c) => EXECUTION_CAPABILITY.test(c))) {
      problems.push(`execution capability in read list: ${s.id}`);
    }
    if (s.fallbackLadder.length !== 6) problems.push(`fallback ladder incomplete: ${s.id}`);
  }
  for (const s of WIRELESS_TIER_SEAMS) {
    if (s.status !== 'NOT_CONNECTED' || s.healthState !== 'UNMEASURED') {
      problems.push(`wireless seam must stay NOT_CONNECTED/UNMEASURED: ${s.id}`);
    }
    if (s.sensitive && s.activation !== 'OWNER_ONLY_EXPLICIT') {
      problems.push(`sensitive wireless must be owner-only explicit: ${s.id}`);
    }
  }
  for (const s of DATA_FAMILY_SEAMS) {
    if (s.execution !== 'DISABLED' || !s.licenceNote || !s.nextStep) {
      problems.push(`data seam incomplete/disabled: ${s.id}`);
    }
  }
  if (RPC_FEDERATION_RECORD_2026_12_16.liveReadOnly
    + RPC_FEDERATION_RECORD_2026_12_16.unreachable.length
    + RPC_FEDERATION_RECORD_2026_12_16.notConnected.length
    !== RPC_FEDERATION_RECORD_2026_12_16.rows) {
    problems.push('rpc record rows do not sum');
  }
  if (FALLBACK_ENGINE_RULES.budgetUsd !== 0) problems.push('budget must stay $0');
  return problems;
}

export const UNIVERSAL_NETWORK_COUNTS = {
  chainExpansionSeams: CHAIN_EXPANSION_SEAMS.length,
  wirelessTierSeams: WIRELESS_TIER_SEAMS.length,
  dataFamilySeams: DATA_FAMILY_SEAMS.length,
} as const;
