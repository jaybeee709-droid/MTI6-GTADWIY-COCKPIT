/* Owner Acquisition Queue (Lane 21, 2026-12-15).
 * Owner instruction: always fetch APIs/wallets/wireless APIs/RPCs to
 * get functions; if one needs signing on, move to the next.
 * HARD LINES: bots never sign up as the owner, never fetch/store
 * keys, never connect wallets. Keyless endpoints that work are
 * wired directly; anything needing the owner becomes a queued card
 * with exact steps, worked one by one, never stalling the rest.
 * Env var NAMES only — never values. Signup links are official
 * provider pages; the owner creates the account himself and places
 * the key in Netlify env (never in chat, never in the client). */

export type AcquisitionKind = 'KEYED_API' | 'WALLET_PUBLIC_ADDRESS' | 'KEYLESS_WIRED';
export type AcquisitionState = 'OWNER_STEP_QUEUED' | 'WIRED_KEYLESS' | 'PROBED_BLOCKED';

export interface AcquisitionCard {
  id: string;
  order: number;
  kind: AcquisitionKind;
  state: AcquisitionState;
  name: string;
  provider: string;
  /** Official signup/home page. Owner opens it himself. */
  officialUrl: string;
  /** Netlify env var NAME to place. Null when no key is involved. */
  envVar: string | null;
  unlocks: string;
  /** Exact owner steps, one by one. Bots do none of these. */
  ownerSteps: string[];
  seamState: string;
  checkedAt: string;
}

const steps = (site: string, envVar: string): string[] => [
  `Open ${site} yourself and create the free account with your own email/password (never share either in chat).`,
  'Create the free API key in their dashboard.',
  `Place it in Netlify env as ${envVar} (site settings → environment variables), then redeploy.`,
  'Tell Muse it is placed — the seam flips from NOT_CONFIGURED to live and gets verified.',
];

export const ACQUISITION_QUEUE: AcquisitionCard[] = [
  {
    id: 'wallet-public-address', order: 1, kind: 'WALLET_PUBLIC_ADDRESS', state: 'OWNER_STEP_QUEUED',
    name: 'Watch-only wallet monitoring', provider: 'Owner public address',
    officialUrl: 'https://deploy-preview-1--mti6-gtadwiy-cockpit.netlify.app/',
    envVar: null,
    unlocks: 'Live balances, ERC-20, allowances, gas and STAR accounting across 7 EVM chains + Solana — read-only, CAN_EXECUTE=false.',
    ownerSteps: [
      'Open Accounts & Finance → Wallet Strategy in the preview.',
      'Paste ONE public wallet address (0x… or Solana) with a label. Public address only — never a seed phrase or private key; the app refuses secret-shaped input.',
      'Tap run reads in Wallet Pipeline. Balances appear from public RPCs; nothing is connected or signed.',
    ],
    seamState: 'Pipeline built and ships empty/NOT_CONNECTED until an address is registered.',
    checkedAt: '2026-12-15',
  },
  {
    id: 'helius', order: 2, kind: 'KEYED_API', state: 'OWNER_STEP_QUEUED',
    name: 'Helius — Solana read-only observation', provider: 'Helius',
    officialUrl: 'https://www.helius.dev/', envVar: 'MTI6_HELIUS_API_KEY',
    unlocks: 'Solana balances, token accounts and network status (public Solana RPC answered 403 at probe 2026-12-15).',
    ownerSteps: steps('helius.dev', 'MTI6_HELIUS_API_KEY'),
    seamState: 'Seam wired; a key is placed but was AUTH_REJECTED live (bad paste) — owner step is a clean dashboard-to-Netlify re-copy, not a new signup.',
    checkedAt: '2026-12-15',
  },
  {
    id: 'coinmarketcap', order: 3, kind: 'KEYED_API', state: 'OWNER_STEP_QUEUED',
    name: 'CoinMarketCap — Basic market observation', provider: 'CoinMarketCap',
    officialUrl: 'https://coinmarketcap.com/api/', envVar: 'MTI6_CMC_API_KEY',
    unlocks: 'CMC quotes, listings and global metrics in DEX and CEX World.',
    ownerSteps: steps('coinmarketcap.com/api', 'MTI6_CMC_API_KEY'),
    seamState: 'LIVE-VERIFIED 2026-12-13 via cmc.keyInfo (Basic, 15,000 credits/mo recorded). Card kept as verify-only; no owner step unless gateway.status disagrees.',
    checkedAt: '2026-12-15',
  },
  {
    id: 'lifi', order: 4, kind: 'KEYED_API', state: 'OWNER_STEP_QUEUED',
    name: 'LI.FI — route quote (quote-only)', provider: 'LI.FI',
    officialUrl: 'https://li.fi/', envVar: 'MTI6_LIFI_API_KEY',
    unlocks: 'Cross-chain route quotes for prepare-only drafts. Quote-only; never executes.',
    ownerSteps: steps('li.fi', 'MTI6_LIFI_API_KEY'),
    seamState: 'Seam wired; free signup submitted 2026-12-13, verification link pending — owner clicks verify, then places key. Quote fetching also needs the public pricing address (card 1).',
    checkedAt: '2026-12-15',
  },
  {
    id: 'relay', order: 5, kind: 'KEYED_API', state: 'OWNER_STEP_QUEUED',
    name: 'Relay — route quote (quote-only)', provider: 'Relay',
    officialUrl: 'https://relay.link/', envVar: 'MTI6_RELAY_API_KEY',
    unlocks: 'Bridge route quotes for prepare-only drafts. Quote-only; never executes.',
    ownerSteps: steps('relay.link', 'MTI6_RELAY_API_KEY'),
    seamState: 'Seam wired; account exists, code/password step blocked 2026-12-13 — owner finishes account step, then places key. Quote fetching also needs card 1 address.',
    checkedAt: '2026-12-15',
  },
  {
    id: 'openaq', order: 6, kind: 'KEYED_API', state: 'OWNER_STEP_QUEUED',
    name: 'OpenAQ — air-quality stations', provider: 'OpenAQ v3',
    officialUrl: 'https://openaq.org/', envVar: 'MTI6_OPENAQ_API_KEY',
    unlocks: 'Air-quality monitoring stations near a point on the globe layers.',
    ownerSteps: steps('openaq.org', 'MTI6_OPENAQ_API_KEY'),
    seamState: 'Seam wired; signup submitted 2026-12-13, verification link pending. Upstream answered 401 without key at probe 2026-12-15.',
    checkedAt: '2026-12-15',
  },
  {
    id: 'nasa-firms', order: 7, kind: 'KEYED_API', state: 'OWNER_STEP_QUEUED',
    name: 'NASA FIRMS — active-fire detections', provider: 'NASA FIRMS (MODAPS)',
    officialUrl: 'https://firms.modaps.eosdis.nasa.gov/api/map_key', envVar: 'MTI6_NASA_FIRMS_MAP_KEY',
    unlocks: 'Verified-source active-fire layer for Disaster mode (community data never lights red pins).',
    ownerSteps: steps('firms.modaps.eosdis.nasa.gov/api', 'MTI6_NASA_FIRMS_MAP_KEY'),
    seamState: 'Seam wired; MAP_KEY already emailed to owner 2026-12-13 — owner step is paste from email into Netlify env only.',
    checkedAt: '2026-12-15',
  },
  {
    id: 'locationiq', order: 8, kind: 'KEYED_API', state: 'OWNER_STEP_QUEUED',
    name: 'LocationIQ — geocoding', provider: 'LocationIQ',
    officialUrl: 'https://locationiq.com/', envVar: 'MTI6_LOCATIONIQ_KEY',
    unlocks: 'Place geocoding for globe search (geo.geocode).',
    ownerSteps: steps('locationiq.com', 'MTI6_LOCATIONIQ_KEY'),
    seamState: 'Seam wired; two prior tokens revoked 2026-12-11. Records conflict on current presence — verify via gateway.status before re-signup.',
    checkedAt: '2026-12-15',
  },
];

/* Keyless endpoints probed 2026-12-15 (Origin header). Working ones
 * are wired or already live elsewhere; blocked ones queue behind a
 * keyed seam instead of stalling. Limits UNKNOWN unless returned. */
export interface KeylessProbe {
  id: string; name: string; endpoint: string;
  result: string; state: AcquisitionState; note: string;
}
export const KEYLESS_PROBES: KeylessProbe[] = [
  { id: 'meshtastic-hardware', name: 'Meshtastic device hardware (wireless mesh)', endpoint: 'https://api.meshtastic.org/resource/deviceHardware', result: '200 + CORS *', state: 'WIRED_KEYLESS', note: 'Wireless mesh-radio hardware catalogue; wired in this lane, fetch-on-demand.' },
  { id: 'base-rpc', name: 'Base public RPC', endpoint: 'https://mainnet.base.org', result: '200 + CORS', state: 'WIRED_KEYLESS', note: 'Already primary in wallet pipeline + RPC federation.' },
  { id: 'arbitrum-rpc', name: 'Arbitrum public RPC', endpoint: 'https://arb1.arbitrum.io/rpc', result: '200 + CORS *', state: 'WIRED_KEYLESS', note: 'Already in wallet pipeline + RPC federation.' },
  { id: 'optimism-rpc', name: 'Optimism public RPC', endpoint: 'https://mainnet.optimism.io', result: '200 + CORS *', state: 'WIRED_KEYLESS', note: 'Already in wallet pipeline + RPC federation.' },
  { id: 'ankr-eth-rpc', name: 'Ankr Ethereum public RPC', endpoint: 'https://rpc.ankr.com/eth', result: '200 + CORS *', state: 'WIRED_KEYLESS', note: 'Keyless today; rate limits UNKNOWN, treat as fallback only.' },
  { id: 'mempool-tip', name: 'mempool.space BTC tip height', endpoint: 'https://mempool.space/api/blocks/tip/height', result: '200 + CORS *', state: 'WIRED_KEYLESS', note: 'Already used by mining/DEX depth seams.' },
  { id: 'thingspeak', name: 'ThingSpeak public IoT channels', endpoint: 'https://api.thingspeak.com/channels/9/feeds.json', result: '200 + CORS *', state: 'PROBED_BLOCKED', note: 'Works keyless but public demo channels are third-party sensor data of unknown provenance — not wired as truth.' },
  { id: 'solana-public-rpc', name: 'Solana public RPC', endpoint: 'https://api.mainnet-beta.solana.com', result: '403', state: 'PROBED_BLOCKED', note: 'Blocked keyless; Helius seam queued (card 2). Moved on, not stalled.' },
  { id: 'polygon-rpc', name: 'Polygon public RPC', endpoint: 'https://polygon-rpc.com', result: '401', state: 'PROBED_BLOCKED', note: 'Now key-gated; PublicNode fallback already wired in pipeline.' },
  { id: 'openaq-keyless', name: 'OpenAQ v3 keyless', endpoint: 'https://api.openaq.org/v3/locations', result: '401', state: 'PROBED_BLOCKED', note: 'Key required; seam queued (card 6).' },
  { id: 'purpleair', name: 'PurpleAir sensors', endpoint: 'https://api.purpleair.com/v1/sensors', result: '403 ApiKeyMissing', state: 'PROBED_BLOCKED', note: 'Key required; no seam built yet — candidate after OpenAQ.' },
  { id: 'publicnode-federation', name: 'PublicNode RPCs (Polygon/Arbitrum/Optimism/BSC/Avalanche/Gnosis/Celo/Solana)', endpoint: 'https://polygon-bor-rpc.publicnode.com', result: '200 + CORS * (preflight verified)', state: 'WIRED_KEYLESS', note: 'Worker-probed 2026-12-15; several already pipeline fallbacks, Gnosis/Celo/Solana-slot are new keyless coverage. Limits UNKNOWN.' },
  { id: 'sui-graphql', name: 'Sui GraphQL checkpoint', endpoint: 'https://graphql.mainnet.sui.io/graphql', result: '200 + CORS *', state: 'PROBED_BLOCKED', note: 'Wire-ready candidate, not yet wired — next keyless tier candidate.' },
  { id: 'usgs-quakes', name: 'USGS earthquake feed', endpoint: 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_hour.geojson', result: '200 + CORS *', state: 'PROBED_BLOCKED', note: 'Wire-ready disaster candidate; community/verified labelling required before red pins.' },
  { id: 'citibike-gbfs', name: 'CitiBike GBFS station status', endpoint: 'https://gbfs.citibikenyc.com/gbfs/en/station_status.json', result: '200 + CORS *', state: 'PROBED_BLOCKED', note: 'Wire-ready transport candidate (NYC-local).' },
  { id: 'sensor-community', name: 'sensor.community + openSenseMap (wireless IoT)', endpoint: 'https://data.sensor.community/airrohr/v1/filter/type=SDS011', result: '200 + CORS *', state: 'PROBED_BLOCKED', note: 'Citizen sensors UNVERIFIED; needs area filter to bound payload before wiring.' },
  { id: 'adsb-lol', name: 'adsb.lol aircraft', endpoint: 'https://api.adsb.lol/v2/point/40.7/-74.0/25', result: '200, no CORS header', state: 'PROBED_BLOCKED', note: 'Browser-blocked without CORS; needs gateway proxy leg, queued as future work.' },
];

export function acquisitionQueueSummary() {
  return {
    ownerCards: ACQUISITION_QUEUE.length,
    keyedCards: ACQUISITION_QUEUE.filter((c) => c.kind === 'KEYED_API').length,
    keylessWired: KEYLESS_PROBES.filter((p) => p.state === 'WIRED_KEYLESS').length,
    probedBlocked: KEYLESS_PROBES.filter((p) => p.state === 'PROBED_BLOCKED').length,
  };
}

/** Parse Meshtastic hardware catalogue: counts only, ids dropped. */
export function parseMeshtasticHardware(raw: unknown): { devices: number; platforms: number } | null {
  if (!Array.isArray(raw)) return null;
  const platforms = new Set<string>();
  let devices = 0;
  for (const row of raw) {
    if (!row || typeof row !== 'object') continue;
    devices += 1;
    const arch = (row as Record<string, unknown>).architecture;
    if (typeof arch === 'string' && arch) platforms.add(arch);
  }
  return devices ? { devices, platforms: platforms.size } : null;
}

/* Planned keyed providers (worker inventory 2026-12-15): registry rows
 * only — signup alone unlocks nothing until a wiring lane builds
 * fetcher+proxy+panel. Queued behind Tier A cards; bots build the seam
 * first, owner signs up only when the seam is ready. Env names only. */
export const PLANNED_KEYED_QUEUE: { envVar: string; provider: string; note: string }[] = [
  { envVar: 'MTI6_CENSUS_API_KEY', provider: 'US Census ACS', note: 'PLANNED — wiring lane first.' },
  { envVar: 'MTI6_EIA_API_KEY', provider: 'EIA energy', note: 'PLANNED — wiring lane first.' },
  { envVar: 'MTI6_USAJOBS_API_KEY', provider: 'USAJobs', note: 'PLANNED — wiring lane first.' },
  { envVar: 'MTI6_FRED_API_KEY', provider: 'FRED', note: 'PLANNED — wiring lane first.' },
  { envVar: 'MTI6_HUD_API_KEY', provider: 'HUD housing', note: 'PLANNED — settle env name (_KEY vs _TOKEN) before signup.' },
  { envVar: 'MTI6_TICKETMASTER_API_KEY', provider: 'Ticketmaster Discovery', note: 'PLANNED — discovery only, no purchase.' },
  { envVar: 'MTI6_ABUSEIPDB_API_KEY', provider: 'AbuseIPDB', note: 'PLANNED — wiring lane first.' },
  { envVar: 'MTI6_VIRUSTOTAL_API_KEY', provider: 'VirusTotal', note: 'PLANNED — never upload personal files.' },
  { envVar: 'MTI6_OPENSEA_API_KEY', provider: 'OpenSea', note: 'PLANNED — NFT observation only.' },
  { envVar: 'MTI6_BRAVE_API_KEY', provider: 'Brave Search', note: 'PLANNED — verify no-card free tier first.' },
  { envVar: 'MTI6_YOUTUBE_API_KEY', provider: 'YouTube Data', note: 'PLANNED — check existing Google account first.' },
];
