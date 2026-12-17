/* MTI6 Master Network Registry — 35 categories (Daniel paste
 * 2026-12-16 19:07 EST, expanded 25→35 same evening), canonical multi-attribute classification.
 *
 * ONE record per network/provider account-scope: a network that
 * belongs to several families carries several attributes /
 * subcategories on its single record, never duplicate records.
 * (Duplicate ACCOUNTS under different emails stay separate records
 * with account scope — see account-scoped-seams.ts.)
 *
 * Status honesty: LIVE_VERIFIED only with a dated measured probe
 * in freshness.lastVerifiedAt; a stored key is at most
 * CONFIGURED_UNTESTED; catalogued != connected. Reconciled records
 * (dated, re-probe before relying): RPC federation 2026-12-16
 * 53 rows = 48 LIVE read-only rows (some chains have 2 provider
 * rows; canonical records below are per chain) + Blast/Moonbeam
 * UNREACHABLE (-> ERROR) + Alchemy/Helius/VPS NOT_CONNECTED.
 * NASA FIRMS: env name in code is exactly MTI6_NASA_FIRMS_MAP_KEY
 * (netlify/functions/mti6-proxy.mjs readFreeQueueKeys); gateway
 * nasaFirms was false on the pre-deploy build, true after the
 * aca0e91 deploy, and nasa.firmsArea answered live 2026-12-16
 * 19:08 EST (0 detections in test box = answered, none reported).
 *
 * Catalog + pure queries only: NO network call, NO key, NO silent
 * device activation (sensitive = OWNER_ONLY_EXPLICIT), execution
 * DISABLED everywhere, free-first $0 budget. DeepSeek excluded. */
import {
  CHAIN_EXPANSION_SEAMS, WIRELESS_TIER_SEAMS, DATA_FAMILY_SEAMS,
} from './universal-network-expansion';

export type NetworkStatus =
  | 'LIVE_VERIFIED' | 'CONFIGURED_UNTESTED' | 'PARTIALLY_CONNECTED'
  | 'NOT_CONNECTED' | 'PLANNED' | 'ERROR' | 'DISABLED';
export const NETWORK_STATUSES: NetworkStatus[] = [
  'LIVE_VERIFIED', 'CONFIGURED_UNTESTED', 'PARTIALLY_CONNECTED',
  'NOT_CONNECTED', 'PLANNED', 'ERROR', 'DISABLED',
];

export interface NetworkCategory {
  id: string; label: string; priority: 'HIGH' | 'MEDIUM' | 'FUTURE';
}
const CAT = (id: string, label: string, priority: NetworkCategory['priority']): NetworkCategory =>
  ({ id, label, priority });

export const MASTER_NETWORK_CATEGORIES: NetworkCategory[] = [
  CAT('blockchain', 'Blockchain & Cryptocurrency Networks', 'HIGH'),
  CAT('wireless-radio', 'Wireless & Radio Networks', 'HIGH'),
  CAT('data-intelligence', 'Data & Intelligence Networks', 'HIGH'),
  CAT('internet-web', 'Internet & Web Networks', 'HIGH'),
  CAT('private-virtual', 'Private & Virtual Networks', 'HIGH'),
  CAT('cloud-server', 'Cloud & Server Networks', 'HIGH'),
  CAT('ai-compute', 'AI & Computational Networks', 'HIGH'),
  CAT('financial-payment', 'Financial & Payment Networks', 'HIGH'),
  CAT('geographic-satellite', 'Geographic & Satellite Networks', 'MEDIUM'),
  CAT('communication-messaging', 'Communication & Messaging Networks', 'MEDIUM'),
  CAT('iot-smart-device', 'IoT & Smart Device Networks', 'MEDIUM'),
  CAT('robotics-industrial', 'Robotics & Industrial Networks', 'MEDIUM'),
  CAT('storage-distributed', 'Storage & Distributed File Networks', 'HIGH'),
  CAT('security-identity', 'Security & Identity Networks', 'HIGH'),
  CAT('energy-utility', 'Energy & Utility Networks', 'FUTURE'),
  CAT('transportation-logistics', 'Transportation & Logistics Networks', 'MEDIUM'),
  CAT('gaming-virtual-world', 'Gaming & Virtual World Networks', 'FUTURE'),
  CAT('depin', 'Decentralized Physical Infrastructure', 'MEDIUM'),
  CAT('streaming-media', 'Streaming & Media Networks', 'MEDIUM'),
  CAT('research-scientific', 'Research & Scientific Networks', 'MEDIUM'),
  CAT('emergency-public-safety', 'Emergency & Public Safety Networks', 'MEDIUM'),
  CAT('government-public-info', 'Government & Public Information Networks', 'MEDIUM'),
  CAT('marketplace-commerce', 'Marketplace & Commerce Networks', 'MEDIUM'),
  CAT('local-device-home', 'Local Device & Home Networks', 'HIGH'),
  CAT('monitoring-infrastructure', 'Network Monitoring & Infrastructure Intelligence', 'HIGH'),
  // Expansion 26-35 (Daniel 2026-12-16 evening): catalog only,
  // bots DISCOVER→…→PROPOSE, never auto-activate.
  CAT('telecom', 'Telecommunication Networks', 'MEDIUM'),
  CAT('edge-cdn', 'Edge Computing & CDN Networks', 'HIGH'),
  CAT('decentralized-ai', 'Decentralized AI Networks', 'MEDIUM'),
  CAT('privacy', 'Privacy & Confidentiality Networks', 'HIGH'),
  CAT('sensor-environmental', 'Sensor & Environmental Networks', 'MEDIUM'),
  CAT('healthcare', 'Healthcare Networks', 'FUTURE'),
  CAT('education', 'Education & Learning Networks', 'MEDIUM'),
  CAT('agriculture', 'Agriculture & Food Networks', 'FUTURE'),
  CAT('manufacturing-supply', 'Manufacturing & Supply Chain Networks', 'MEDIUM'),
  CAT('discovery-interop', 'Discovery & Interoperability Networks', 'HIGH'),
];

export interface MasterNetworkRecord {
  id: string;
  name: string;
  /** Primary master category id; other families go in subcategories/attributes. */
  category: string;
  subcategories: string[];
  /** Multi-attribute classification tags (family, layer, function...). */
  attributes: string[];
  provider: string;
  networkType: string;
  connectionMethod: string;
  accessRequirements: string;
  status: NetworkStatus;
  freshness: { lastVerifiedAt: string | null; state: 'CURRENT_RECORD' | 'DATED_RECORD' | 'UNKNOWN' };
  cost: { costClass: 'FREE' | 'FREE_KEY_REQUIRED' | 'FREE_TIER_LIMITED' | 'PAID_GATED' | 'UNKNOWN'; budgetUsd: 0; licenceNote: string };
  /** Read/observe capabilities only; execution-class refused by validator. */
  capabilities: string[];
  supportedDevices: string[];
  securityLevel: string;
  globeLayer: string;
  roles: string[];
  dependencies: string[];
  health: { state: 'MEASURED_LIVE_RECORD' | 'UNREACHABLE_RECORD' | 'UNMEASURED'; latencyMs: number | null; availability: string };
  priority: number;
  execution: 'DISABLED';
  activation: 'OWNER_ONLY_EXPLICIT' | 'OWNER_CONFIGURED' | 'SERVER_CONFIGURED';
  sensitive: boolean;
  boundary: string;
}

const LIC = 'Free-first $0 budget; check licence/quota/terms before activation — free access != commercial-use rights.';
const BOUND = 'Observe/read only. No signing, broadcasting, trading, bridging, money movement, or silent device activation in this layer.';
const RPC_AT = '2026-12-16T18:45-05:00';

type PartialRec = Partial<MasterNetworkRecord> & Pick<MasterNetworkRecord, 'id' | 'name' | 'category' | 'status'>;
const R = (r: PartialRec): MasterNetworkRecord => ({
  subcategories: [], attributes: [], provider: r.name, networkType: 'network',
  connectionMethod: 'TBD after verification', accessRequirements: 'Verify docs/terms/quota/licence first',
  freshness: { lastVerifiedAt: null, state: 'UNKNOWN' },
  cost: { costClass: 'UNKNOWN', budgetUsd: 0, licenceNote: LIC },
  capabilities: ['status observation'], supportedDevices: ['Galaxy A14 5G', 'web preview'],
  securityLevel: 'No credentials in code; keys dashboard-to-Netlify by name only',
  globeLayer: 'network-intelligence', roles: ['STAR', 'Tribes (read)'],
  dependencies: [], health: { state: 'UNMEASURED', latencyMs: null, availability: 'UNKNOWN' },
  priority: 50, execution: 'DISABLED', activation: 'SERVER_CONFIGURED',
  sensitive: false, boundary: BOUND, ...r,
});

/* Live RPC chains: dated 2026-12-16 federation probe, per chain
 * (48 live provider rows collapse to these canonical chains). */
const LIVE_CHAINS: [string, string, string[]][] = [
  ['ethereum', 'Ethereum', ['L1', 'EVM', 'settlement']],
  ['base', 'Base', ['L2', 'EVM', 'optimistic-rollup']],
  ['arbitrum-one', 'Arbitrum One', ['L2', 'EVM', 'optimistic-rollup']],
  ['optimism', 'OP Mainnet (Optimism)', ['L2', 'EVM', 'optimistic-rollup']],
  ['polygon-pos', 'Polygon PoS', ['EVM', 'sidechain']],
  ['bnb-chain', 'BNB Chain', ['L1', 'EVM']],
  ['avalanche-c', 'Avalanche C-Chain', ['L1', 'EVM']],
  ['solana', 'Solana', ['L1', 'alt-L1']],
  ['bitcoin', 'Bitcoin', ['L1', 'payment', 'UTXO']],
  ['zksync-era', 'zkSync Era', ['L2', 'EVM', 'zk-rollup']],
  ['linea', 'Linea', ['L2', 'EVM', 'zk-rollup']],
  ['mantle', 'Mantle', ['L2', 'EVM']],
  ['gnosis', 'Gnosis', ['L1', 'EVM']],
  ['sonic', 'Sonic', ['L1', 'EVM']],
  ['berachain', 'Berachain', ['L1', 'EVM', 'DeFi']],
  ['unichain', 'Unichain', ['L2', 'EVM']],
  ['sei-evm', 'Sei EVM', ['L1', 'EVM']],
  ['celo', 'Celo', ['L1', 'EVM', 'payment']],
  ['taiko', 'Taiko', ['L2', 'EVM', 'based-rollup']],
  ['soneium', 'Soneium', ['L2', 'EVM']],
  ['fraxtal', 'Fraxtal', ['L2', 'EVM']],
  ['opbnb', 'opBNB', ['L2', 'EVM']],
  ['metis', 'Metis', ['L2', 'EVM']],
  ['story', 'Story', ['L1', 'EVM', 'IP']],
  ['hyperevm', 'HyperEVM (Hyperliquid)', ['L1', 'EVM', 'perps-ecosystem']],
  ['scroll', 'Scroll', ['L2', 'EVM', 'zk-rollup']],
  ['cronos', 'Cronos', ['L1', 'EVM']],
  ['abstract', 'Abstract', ['L2', 'EVM', 'consumer']],
  ['mode', 'Mode', ['L2', 'EVM']],
  ['zora', 'Zora', ['L2', 'EVM', 'creator']],
  ['ink', 'Ink', ['L2', 'EVM']],
  ['aurora', 'Aurora', ['EVM', 'NEAR-ecosystem']],
  ['kava-evm', 'Kava EVM', ['L1', 'EVM']],
  ['world-chain', 'World Chain', ['L2', 'EVM', 'identity']],
  ['tron', 'Tron', ['L1', 'payment']],
  ['stellar', 'Stellar', ['L1', 'payment']],
  ['algorand', 'Algorand', ['L1']],
  ['aptos', 'Aptos', ['L1', 'alt-L1', 'Move']],
  ['eos', 'EOS', ['L1']],
  ['hedera', 'Hedera', ['L1', 'enterprise']],
  ['cardano', 'Cardano', ['L1', 'UTXO']],
  ['ton', 'TON', ['L1']],
  ['near', 'NEAR', ['L1', 'alt-L1']],
  ['polkadot', 'Polkadot', ['L0', 'cross-chain']],
  ['sui', 'Sui', ['L1', 'alt-L1', 'Move']],
];
const liveChainRecords = LIVE_CHAINS.map(([slug, name, attrs], i) => R({
  id: `chain.${slug}`, name, category: 'blockchain', status: 'LIVE_VERIFIED',
  subcategories: ['crypto-world', 'rpc-federation'], attributes: attrs,
  provider: 'Public RPC via gateway allowlist (keyed legs separate records)',
  networkType: 'blockchain', connectionMethod: 'JSON-RPC read probe via gateway rpc.federation',
  accessRequirements: 'Free public RPC where terms permit; rate-limited, not production-grade',
  freshness: { lastVerifiedAt: RPC_AT, state: 'DATED_RECORD' },
  cost: { costClass: 'FREE', budgetUsd: 0, licenceNote: LIC },
  capabilities: ['block height', 'chain id', 'watch-only balance observation'],
  globeLayer: 'blockchain-ecosystems',
  health: { state: 'MEASURED_LIVE_RECORD', latencyMs: null, availability: 'LIVE at dated probe; re-probe before relying' },
  priority: i + 1,
}));

/* Expansion chains from universal-network-expansion (NOT_CONNECTED),
 * skipping any already canonical above (no duplicates). */
const liveIds = new Set(liveChainRecords.map((r) => r.id));
const expansionChainRecords = CHAIN_EXPANSION_SEAMS
  .filter((s) => !liveIds.has(s.id))
  .map((s, i) => R({
    id: s.id, name: s.chain, category: 'blockchain', status: 'NOT_CONNECTED',
    subcategories: ['crypto-world', s.family.toLowerCase()], attributes: [s.family],
    provider: 'Candidate — provider TBD after verification', networkType: 'blockchain',
    connectionMethod: 'Free public read probe first, keyed leg second',
    capabilities: s.readCapabilities, globeLayer: 'blockchain-ecosystems', priority: 100 + i,
  }));

/* Wireless tiers, reclassified: Tailscale/WireGuard/SSH are private
 * overlay (not radio); smart-home radios are IoT primary. */
const WIRELESS_CATEGORY: Record<string, string> = {
  'wireless.tailscale': 'private-virtual', 'wireless.wireguard': 'private-virtual',
  'wireless.ssh-remote': 'private-virtual', 'wireless.matter-thread': 'iot-smart-device',
  'wireless.zigbee-zwave': 'iot-smart-device', 'wireless.lora': 'iot-smart-device',
  'wireless.ethernet': 'local-device-home', 'wireless.lan-discovery': 'local-device-home',
  'wireless.offline-sync': 'local-device-home', 'wireless.gps': 'geographic-satellite',
  'wireless.satellite': 'geographic-satellite',
};
const wirelessRecords = WIRELESS_TIER_SEAMS.map((s) => R({
  id: s.id, name: s.label, category: WIRELESS_CATEGORY[s.id] ?? 'wireless-radio',
  status: 'NOT_CONNECTED', subcategories: ['wireless', `tier-${s.tier}`],
  attributes: [`tier-${s.tier}`, s.sensitive ? 'sensitive' : 'standard'],
  provider: 'Device/OS capability', networkType: 'wireless/device',
  connectionMethod: 'OS permission + owner action', accessRequirements: s.hardwareGate,
  capabilities: ['connectivity status observation'], globeLayer: 'wireless-device-connectivity',
  activation: s.activation, sensitive: s.sensitive, priority: s.tier * 10,
  boundary: `${s.note} ${BOUND}`,
}));

/* Data families mapped onto master categories. */
const DATA_CATEGORY: Record<string, string> = {
  'data.crypto-prices': 'data-intelligence', 'data.currency': 'financial-payment',
  'data.dns-internet': 'internet-web', 'data.solana-rpc': 'blockchain',
  'data.earth-observation': 'geographic-satellite', 'data.maps-geo': 'geographic-satellite',
  'data.weather': 'data-intelligence', 'data.transit-traffic': 'transportation-logistics',
  'data.aviation': 'transportation-logistics', 'data.disasters': 'emergency-public-safety',
  'data.streams': 'streaming-media', 'data.dev-infra': 'cloud-server',
  'data.ai-inference': 'ai-compute', 'data.dex-observation': 'blockchain',
  'data.cross-chain-quotes': 'blockchain', 'data.air-quality': 'data-intelligence',
  'data.exchange-market-data': 'financial-payment', 'data.blockchain-analytics': 'data-intelligence',
  'data.financial-markets': 'financial-payment', 'data.maritime': 'transportation-logistics',
  'data.news': 'communication-messaging', 'data.government': 'government-public-info',
  'data.research': 'research-scientific', 'data.security-intel': 'security-identity',
  'data.speech': 'ai-compute', 'data.oracles-storage': 'storage-distributed',
  'data.streaming-alerts': 'communication-messaging',
};
const dataRecords = DATA_FAMILY_SEAMS.map((s) => R({
  id: s.id, name: s.family, category: DATA_CATEGORY[s.id] ?? 'data-intelligence',
  status: s.state === 'LIVE_VERIFIED_RECORD' ? 'LIVE_VERIFIED'
    : s.state === 'CONFIGURED_UNVERIFIED' ? 'CONFIGURED_UNTESTED' : 'NOT_CONNECTED',
  subcategories: ['data-family'], attributes: s.candidates,
  provider: s.candidates.join(' / '), networkType: 'data API',
  connectionMethod: 'Gateway proxy action (server-side key by name only)',
  freshness: s.state === 'LIVE_VERIFIED_RECORD'
    ? { lastVerifiedAt: '2026-12-16', state: 'DATED_RECORD' } : { lastVerifiedAt: null, state: 'UNKNOWN' },
  cost: { costClass: 'FREE_TIER_LIMITED', budgetUsd: 0, licenceNote: s.licenceNote },
  capabilities: ['read observation'], globeLayer: 'data-source-coverage',
  health: s.state === 'LIVE_VERIFIED_RECORD'
    ? { state: 'MEASURED_LIVE_RECORD', latencyMs: null, availability: 'LIVE at dated record' }
    : { state: 'UNMEASURED', latencyMs: null, availability: 'UNKNOWN' },
  boundary: `${s.nextStep} ${BOUND}`,
}));

/* Explicit records filling every remaining category + key states. */
const LIVE_AT = '2026-12-16';
const explicitRecords: MasterNetworkRecord[] = [
  R({ id: 'chain.blast', name: 'Blast', category: 'blockchain', status: 'ERROR', attributes: ['L2', 'EVM'], provider: 'Public RPC via gateway', networkType: 'blockchain', connectionMethod: 'JSON-RPC read probe', freshness: { lastVerifiedAt: RPC_AT, state: 'DATED_RECORD' }, health: { state: 'UNREACHABLE_RECORD', latencyMs: null, availability: 'UNREACHABLE at dated probe; not permanently dead' }, globeLayer: 'blockchain-ecosystems', priority: 60 }),
  R({ id: 'chain.moonbeam', name: 'Moonbeam', category: 'blockchain', status: 'ERROR', attributes: ['EVM', 'Polkadot-ecosystem'], provider: 'Public RPC via gateway', networkType: 'blockchain', connectionMethod: 'JSON-RPC read probe', freshness: { lastVerifiedAt: RPC_AT, state: 'DATED_RECORD' }, health: { state: 'UNREACHABLE_RECORD', latencyMs: null, availability: 'UNREACHABLE at dated probe; not permanently dead' }, globeLayer: 'blockchain-ecosystems', priority: 61 }),
  R({ id: 'rpc.alchemy-keyed', name: 'Alchemy keyed RPC (Ethereum/Base)', category: 'blockchain', status: 'CONFIGURED_UNTESTED', attributes: ['keyed-rpc'], provider: 'Alchemy', networkType: 'blockchain RPC', connectionMethod: 'Gateway server-side key (name only)', accessRequirements: 'Key stored in Netlify by name; leg NOT_CONNECTED until live-tested', capabilities: ['watch-only balance observation'], globeLayer: 'blockchain-ecosystems', priority: 5 }),
  R({ id: 'rpc.helius-keyed', name: 'Helius keyed RPC (Solana)', category: 'blockchain', status: 'CONFIGURED_UNTESTED', attributes: ['keyed-rpc'], provider: 'Helius', networkType: 'blockchain RPC', connectionMethod: 'Gateway server-side key (name only)', accessRequirements: 'Key stored in Netlify by name; leg NOT_CONNECTED until live-tested', capabilities: ['watch-only balance observation'], globeLayer: 'blockchain-ecosystems', priority: 6 }),
  R({ id: 'chain.multiversx', name: 'MultiversX', category: 'blockchain', status: 'NOT_CONNECTED', attributes: ['L1'], globeLayer: 'blockchain-ecosystems' }),
  R({ id: 'chain.flow', name: 'Flow', category: 'blockchain', status: 'NOT_CONNECTED', attributes: ['L1', 'gaming'], subcategories: ['gaming-virtual-world'], globeLayer: 'blockchain-ecosystems' }),
  R({ id: 'chain.canton', name: 'Canton', category: 'blockchain', status: 'NOT_CONNECTED', attributes: ['institutional', 'RWA'], globeLayer: 'blockchain-ecosystems' }),
  R({ id: 'chain.monad', name: 'Monad', category: 'blockchain', status: 'NOT_CONNECTED', attributes: ['L1', 'EVM', 'emerging'], globeLayer: 'blockchain-ecosystems' }),
  R({ id: 'chain.liquid', name: 'Liquid Network', category: 'blockchain', status: 'NOT_CONNECTED', attributes: ['bitcoin-ecosystem', 'sidechain'], globeLayer: 'blockchain-ecosystems' }),
  R({ id: 'chain.merlin-bob-bitlayer-citrea', name: 'Merlin / BOB / Bitlayer / Citrea', category: 'blockchain', status: 'NOT_CONNECTED', attributes: ['bitcoin-ecosystem', 'L2'], globeLayer: 'blockchain-ecosystems' }),
  R({ id: 'data.nasa-firms', name: 'NASA FIRMS active-fire', category: 'geographic-satellite', status: 'LIVE_VERIFIED', subcategories: ['earth-observation', 'emergency-public-safety'], attributes: ['wildfire', 'satellite'], provider: 'NASA FIRMS (MODAPS)', networkType: 'data API', connectionMethod: 'Gateway nasa.firmsArea, key MTI6_NASA_FIRMS_MAP_KEY server-side by name only', accessRequirements: 'Free MAP_KEY stored in Netlify secret; env name in code matches exactly', freshness: { lastVerifiedAt: '2026-12-16T19:08-05:00', state: 'DATED_RECORD' }, cost: { costClass: 'FREE_KEY_REQUIRED', budgetUsd: 0, licenceNote: LIC }, capabilities: ['active-fire detection count observation'], globeLayer: 'satellite-information', health: { state: 'MEASURED_LIVE_RECORD', latencyMs: null, availability: 'Answered live after aca0e91 deploy; 0 detections in test box' }, priority: 3 }),
  R({ id: 'data.coingecko', name: 'CoinGecko prices', category: 'data-intelligence', status: 'LIVE_VERIFIED', attributes: ['crypto-prices'], provider: 'CoinGecko', networkType: 'data API', connectionMethod: 'Gateway crypto.simplePrice keyed', freshness: { lastVerifiedAt: LIVE_AT, state: 'DATED_RECORD' }, cost: { costClass: 'FREE_KEY_REQUIRED', budgetUsd: 0, licenceNote: LIC }, capabilities: ['price observation'], globeLayer: 'data-source-coverage', health: { state: 'MEASURED_LIVE_RECORD', latencyMs: null, availability: 'LIVE at dated record' }, priority: 2 }),
  R({ id: 'data.coinmarketcap', name: 'CoinMarketCap', category: 'data-intelligence', status: 'LIVE_VERIFIED', attributes: ['crypto-prices'], provider: 'CoinMarketCap Basic', networkType: 'data API', connectionMethod: 'Gateway cmc.* keyed', freshness: { lastVerifiedAt: LIVE_AT, state: 'DATED_RECORD' }, cost: { costClass: 'FREE_KEY_REQUIRED', budgetUsd: 0, licenceNote: LIC }, capabilities: ['price observation', 'key info observation'], globeLayer: 'data-source-coverage', health: { state: 'MEASURED_LIVE_RECORD', latencyMs: null, availability: 'LIVE at dated record' }, priority: 2 }),
  R({ id: 'internet.dns-doh', name: 'Cloudflare DNS-over-HTTPS', category: 'internet-web', status: 'LIVE_VERIFIED', attributes: ['dns'], provider: 'Cloudflare DoH', networkType: 'internet', connectionMethod: 'Gateway dns.lookup', freshness: { lastVerifiedAt: LIVE_AT, state: 'DATED_RECORD' }, cost: { costClass: 'FREE', budgetUsd: 0, licenceNote: LIC }, capabilities: ['DNS record observation'], globeLayer: 'internet-infrastructure', health: { state: 'MEASURED_LIVE_RECORD', latencyMs: null, availability: 'LIVE at dated record' }, priority: 2 }),
  R({ id: 'internet.ipv4-ipv6-https', name: 'IPv4 / IPv6 / HTTPS / HTTP3', category: 'internet-web', status: 'PARTIALLY_CONNECTED', attributes: ['transport'], provider: 'Device + Netlify/Cloudflare edge', networkType: 'internet transport', connectionMethod: 'Browser/gateway HTTPS', capabilities: ['transport status observation'], globeLayer: 'internet-infrastructure' }),
  R({ id: 'internet.websocket-webrtc-cdn', name: 'WebSocket / WebRTC / CDN', category: 'internet-web', status: 'NOT_CONNECTED', attributes: ['streaming-transport'], provider: 'Candidate TBD', networkType: 'internet transport', globeLayer: 'internet-infrastructure' }),
  R({ id: 'private.zero-trust', name: 'Zero Trust / subnet routing', category: 'private-virtual', status: 'PLANNED', attributes: ['overlay'], provider: 'Tailscale/Cloudflare candidate', networkType: 'private overlay', activation: 'OWNER_ONLY_EXPLICIT', sensitive: true, globeLayer: 'private-network' }),
  R({ id: 'cloud.netlify', name: 'Netlify (preview + functions)', category: 'cloud-server', status: 'PARTIALLY_CONNECTED', attributes: ['hosting', 'functions'], provider: 'Netlify', networkType: 'cloud', connectionMethod: 'Deploy Preview + gateway functions; production/main untouched', capabilities: ['deploy status observation'], globeLayer: 'cloud-servers', priority: 2 }),
  R({ id: 'cloud.cloudflare-worker', name: 'Cloudflare Worker control plane', category: 'cloud-server', status: 'PARTIALLY_CONNECTED', attributes: ['edge', 'gate-off'], provider: 'Cloudflare', networkType: 'cloud', connectionMethod: 'Worker deployed, enforcement/gate OFF', capabilities: ['health observation'], globeLayer: 'cloud-servers' }),
  R({ id: 'cloud.daniel-vps', name: 'Daniel VPS nodes', category: 'cloud-server', status: 'PLANNED', attributes: ['vps', 'self-hosted'], provider: 'None — no server established, no purchase authorized', networkType: 'server', globeLayer: 'cloud-servers' }),
  R({ id: 'ai.openrouter-star', name: 'OpenRouter / STAR gateway', category: 'ai-compute', status: 'LIVE_VERIFIED', attributes: ['inference', 'free-models'], provider: 'OpenRouter', networkType: 'AI API', connectionMethod: 'Gateway star.chat keyed', freshness: { lastVerifiedAt: LIVE_AT, state: 'DATED_RECORD' }, cost: { costClass: 'FREE_TIER_LIMITED', budgetUsd: 0, licenceNote: 'STAR routing authorization separate; sensitive data ZDR-only or not sent.' }, capabilities: ['chat completion observation'], globeLayer: 'data-source-coverage', health: { state: 'MEASURED_LIVE_RECORD', latencyMs: null, availability: 'LIVE at dated record' }, priority: 2 }),
  R({ id: 'ai.gemini', name: 'Gemini (two account scopes)', category: 'ai-compute', status: 'CONFIGURED_UNTESTED', attributes: ['inference', 'account-scoped'], provider: 'Google Gemini', networkType: 'AI API', accessRequirements: 'Keys stored by name; duplicate accounts separate, never merged', capabilities: ['inference observation'], globeLayer: 'data-source-coverage' }),
  R({ id: 'ai.local-ollama', name: 'Ollama local models', category: 'ai-compute', status: 'NOT_CONNECTED', attributes: ['local-inference'], provider: 'Ollama (rich169 account seam)', networkType: 'AI local', globeLayer: 'data-source-coverage' }),
  R({ id: 'finance.frankfurter', name: 'Frankfurter currency reference', category: 'financial-payment', status: 'LIVE_VERIFIED', attributes: ['fx-reference'], provider: 'Frankfurter (ECB)', networkType: 'data API', connectionMethod: 'Gateway fx.rates keyless', freshness: { lastVerifiedAt: LIVE_AT, state: 'DATED_RECORD' }, cost: { costClass: 'FREE', budgetUsd: 0, licenceNote: 'Reference rates, not tradable quotes.' }, capabilities: ['currency rate observation'], globeLayer: 'data-source-coverage', health: { state: 'MEASURED_LIVE_RECORD', latencyMs: null, availability: 'LIVE at dated record' }, priority: 3 }),
  R({ id: 'finance.payment-rails', name: 'Bank / ACH / card rails observation', category: 'financial-payment', status: 'PLANNED', attributes: ['payments'], provider: 'None connected; Cash App spending separate', networkType: 'payment', activation: 'OWNER_ONLY_EXPLICIT', sensitive: true, globeLayer: 'data-source-coverage', boundary: `Money movement OWNER_ONLY and DISABLED in MTI6. ${BOUND}` }),
  R({ id: 'geo.gnss-constellations', name: 'GPS / Galileo / GLONASS / BeiDou GNSS', category: 'geographic-satellite', status: 'NOT_CONNECTED', attributes: ['positioning'], provider: 'Device GNSS', networkType: 'satellite positioning', activation: 'OWNER_ONLY_EXPLICIT', sensitive: true, globeLayer: 'satellite-information' }),
  R({ id: 'comms.email-gmail', name: 'Gmail (account-scoped)', category: 'communication-messaging', status: 'PARTIALLY_CONNECTED', attributes: ['email', 'account-scoped'], provider: 'Google Gmail', networkType: 'messaging', capabilities: ['mail observation', 'save-record delivery'], globeLayer: 'data-source-coverage' }),
  R({ id: 'comms.sms-rcs-voip-push', name: 'SMS / RCS / VoIP / push notifications', category: 'communication-messaging', status: 'NOT_CONNECTED', attributes: ['messaging'], provider: 'Candidate TBD; phone texts need per-text owner approval', networkType: 'messaging', activation: 'OWNER_ONLY_EXPLICIT', sensitive: true, globeLayer: 'data-source-coverage' }),
  R({ id: 'iot.mqtt-sensors', name: 'MQTT / smart sensors', category: 'iot-smart-device', status: 'PLANNED', attributes: ['iot'], provider: 'None recorded', networkType: 'IoT', activation: 'OWNER_ONLY_EXPLICIT', sensitive: true, globeLayer: 'wireless-device-connectivity' }),
  R({ id: 'robotics.ros2-industrial', name: 'ROS 2 / CAN / EtherCAT / OPC UA / Modbus', category: 'robotics-industrial', status: 'PLANNED', attributes: ['industrial', 'workshop'], provider: 'Future workshop hardware (CNC/3D printing/robotics)', networkType: 'industrial', activation: 'OWNER_ONLY_EXPLICIT', sensitive: true, globeLayer: 'wireless-device-connectivity' }),
  R({ id: 'storage.drive-onedrive', name: 'Google Drive + OneDrive archives', category: 'storage-distributed', status: 'PARTIALLY_CONNECTED', attributes: ['archive', 'account-scoped'], provider: 'Google Drive / Microsoft OneDrive', networkType: 'storage', capabilities: ['exact-code archive observation'], globeLayer: 'cloud-servers', priority: 2 }),
  R({ id: 'storage.ipfs-arweave', name: 'IPFS / Arweave read', category: 'storage-distributed', status: 'NOT_CONNECTED', attributes: ['decentralized-storage'], provider: 'Public gateways candidate', networkType: 'storage', capabilities: ['content read observation'], globeLayer: 'data-source-coverage' }),
  R({ id: 'security.owner-lock-passkeys', name: 'Owner lock / Google sign-in / passkeys', category: 'security-identity', status: 'PARTIALLY_CONNECTED', attributes: ['identity', 'auth'], provider: 'MTI6 owner lock + Google', networkType: 'identity', activation: 'OWNER_ONLY_EXPLICIT', sensitive: true, capabilities: ['lock status observation'], globeLayer: 'security-alerts' }),
  R({ id: 'security.certificates-access', name: 'Certificates / access control / identity providers', category: 'security-identity', status: 'NOT_CONNECTED', attributes: ['identity'], provider: 'Candidate TBD', networkType: 'identity', activation: 'OWNER_ONLY_EXPLICIT', sensitive: true, globeLayer: 'security-alerts' }),
  R({ id: 'energy.smart-meter-ev', name: 'Smart meters / grid info / solar / EV charging', category: 'energy-utility', status: 'PLANNED', attributes: ['utility'], provider: 'None recorded', networkType: 'utility', globeLayer: 'data-source-coverage' }),
  R({ id: 'transport.gtfs-adsb-ais', name: 'GTFS transit / ADS-B flights / AIS ships', category: 'transportation-logistics', status: 'CONFIGURED_UNTESTED', attributes: ['transit', 'aviation', 'maritime'], provider: 'Transitland / ADS-B / AIS candidate', networkType: 'data API', capabilities: ['schedule and position observation'], globeLayer: 'data-source-coverage' }),
  R({ id: 'gaming.virtual-worlds', name: 'Gaming / virtual world APIs', category: 'gaming-virtual-world', status: 'PLANNED', attributes: ['gaming'], provider: 'Candidate TBD', networkType: 'gaming', globeLayer: 'data-source-coverage' }),
  R({ id: 'depin.helium-render-akash', name: 'DePIN: Helium / Render / Akash', category: 'depin', status: 'NOT_CONNECTED', attributes: ['depin', 'wireless', 'compute', 'storage'], subcategories: ['blockchain', 'wireless-radio', 'ai-compute'], provider: 'Candidate networks', networkType: 'DePIN', capabilities: ['network stats observation'], globeLayer: 'blockchain-ecosystems' }),
  R({ id: 'media.twitch-streams', name: 'Twitch live streams', category: 'streaming-media', status: 'CONFIGURED_UNTESTED', attributes: ['streaming'], provider: 'Twitch', networkType: 'media API', capabilities: ['stream observation'], globeLayer: 'data-source-coverage' }),
  R({ id: 'media.webrtc-conferencing', name: 'Video/audio conferencing media', category: 'streaming-media', status: 'PLANNED', attributes: ['webrtc'], provider: 'Candidate TBD', networkType: 'media', activation: 'OWNER_ONLY_EXPLICIT', sensitive: true, globeLayer: 'data-source-coverage' }),
  R({ id: 'research.openalex-arxiv', name: 'OpenAlex / Crossref / arXiv', category: 'research-scientific', status: 'NOT_CONNECTED', attributes: ['research'], provider: 'Public research APIs', networkType: 'data API', capabilities: ['publication observation'], globeLayer: 'data-source-coverage' }),
  R({ id: 'emergency.gdacs-usgs-nws', name: 'GDACS / USGS / NWS alerts', category: 'emergency-public-safety', status: 'CONFIGURED_UNTESTED', attributes: ['disasters', 'alerts'], provider: 'GDACS configured; USGS/NWS candidate', networkType: 'data API', capabilities: ['alert observation'], globeLayer: 'security-alerts' }),
  R({ id: 'gov.data-gov-census', name: 'Data.gov / Census open data', category: 'government-public-info', status: 'NOT_CONNECTED', attributes: ['open-data'], provider: 'US government open data', networkType: 'data API', capabilities: ['dataset observation'], globeLayer: 'data-source-coverage' }),
  R({ id: 'commerce.marketplace-apis', name: 'Marketplace / retail / supplier APIs', category: 'marketplace-commerce', status: 'NOT_CONNECTED', attributes: ['commerce'], provider: 'Candidate TBD; purchases need Daniel specific yes', networkType: 'commerce API', capabilities: ['catalog and price observation'], globeLayer: 'data-source-coverage' }),
  R({ id: 'home.lan-nas-printer', name: 'Home LAN / NAS / printers / discovery', category: 'local-device-home', status: 'PLANNED', attributes: ['lan', 'home'], provider: 'Future home hardware', networkType: 'local network', activation: 'OWNER_ONLY_EXPLICIT', sensitive: true, globeLayer: 'wireless-device-connectivity' }),
  R({ id: 'monitoring.health-telemetry', name: 'Uptime / latency / DNS health / telemetry', category: 'monitoring-infrastructure', status: 'PARTIALLY_CONNECTED', attributes: ['health', 'fallback-engine'], provider: 'MTI6 gateway probes + fallback engine', networkType: 'monitoring', capabilities: ['health observation', 'route selection observation'], globeLayer: 'network-health', priority: 2 }),
  R({ id: 'monitoring.alerting', name: 'Network alerting', category: 'monitoring-infrastructure', status: 'NOT_CONNECTED', attributes: ['alerts'], provider: 'Candidate TBD; red only for genuine active alerts', networkType: 'monitoring', globeLayer: 'security-alerts' }),
  R({ id: 'execution.dex-browser-livefetch', name: 'DEX execution / Browser live fetch', category: 'blockchain', status: 'DISABLED', attributes: ['execution', 'gated'], subcategories: ['security-identity'], provider: 'MTI6 gated surfaces', networkType: 'gated capability', activation: 'OWNER_ONLY_EXPLICIT', sensitive: true, capabilities: ['gate status observation'], globeLayer: 'security-alerts', boundary: `DISABLED by design until Daniel specific ruling. ${BOUND}` }),
  /* Categories 26-35 expansion records: PLANNED/NOT_CONNECTED
   * catalog only. Sensitive (health/privacy) owner-only. */
  R({ id: 'telecom.cellular-carriers', name: 'Cellular carrier networks (5G/LTE)', category: 'telecom', status: 'NOT_CONNECTED', subcategories: ['wireless-radio'], attributes: ['5G', 'LTE'], provider: 'Carrier TBD; Galaxy A14 5G capable', networkType: 'telecom', globeLayer: 'wireless-connectivity' }),
  R({ id: 'telecom.voip-sip', name: 'VoIP / SIP telephony', category: 'telecom', status: 'PLANNED', subcategories: ['communication-messaging'], attributes: ['voice'], provider: 'Candidate TBD', networkType: 'telecom', globeLayer: 'communications' }),
  R({ id: 'edge.cdn', name: 'CDN edge delivery', category: 'edge-cdn', status: 'PARTIALLY_CONNECTED', subcategories: ['internet-web', 'cloud-server'], attributes: ['edge', 'cache'], provider: 'Netlify/Cloudflare edge (existing deploys)', networkType: 'edge', connectionMethod: 'Existing hosting edge; no new account', globeLayer: 'internet-infrastructure' }),
  R({ id: 'edge.edge-compute', name: 'Edge compute functions', category: 'edge-cdn', status: 'PARTIALLY_CONNECTED', subcategories: ['cloud-server', 'ai-compute'], attributes: ['serverless', 'edge'], provider: 'Netlify Functions + Cloudflare Worker (existing)', networkType: 'edge compute', globeLayer: 'cloud-servers' }),
  R({ id: 'deai.compute-marketplaces', name: 'Decentralized AI compute', category: 'decentralized-ai', status: 'PLANNED', subcategories: ['ai-compute', 'depin'], attributes: ['inference', 'compute'], provider: 'Candidate TBD after verification', networkType: 'decentralized AI', globeLayer: 'ai-infrastructure' }),
  R({ id: 'deai.model-networks', name: 'Open model / agent networks', category: 'decentralized-ai', status: 'PLANNED', subcategories: ['ai-compute'], attributes: ['models', 'agents'], provider: 'Candidate TBD; Ollama account separate seam', networkType: 'decentralized AI', globeLayer: 'ai-infrastructure' }),
  R({ id: 'privacy.vpn-mesh', name: 'Privacy VPN / mesh overlay', category: 'privacy', status: 'NOT_CONNECTED', subcategories: ['private-virtual', 'security-identity'], attributes: ['privacy', 'overlay'], provider: 'Tailscale/WireGuard seams separate records', networkType: 'privacy', activation: 'OWNER_ONLY_EXPLICIT', sensitive: true, globeLayer: 'private-network' }),
  R({ id: 'privacy.confidential-compute', name: 'Confidential computing', category: 'privacy', status: 'PLANNED', subcategories: ['security-identity', 'cloud-server'], attributes: ['TEE', 'privacy'], provider: 'Candidate TBD', networkType: 'privacy', activation: 'OWNER_ONLY_EXPLICIT', sensitive: true, globeLayer: 'security-alerts' }),
  R({ id: 'sensor.environmental', name: 'Environmental sensor networks', category: 'sensor-environmental', status: 'NOT_CONNECTED', subcategories: ['iot-smart-device', 'data-intelligence'], attributes: ['air', 'water', 'weather'], provider: 'OpenAQ verification pending; NASA FIRMS live separate', networkType: 'sensor', globeLayer: 'environmental' }),
  R({ id: 'sensor.community', name: 'Community sensor networks', category: 'sensor-environmental', status: 'PLANNED', subcategories: ['depin', 'iot-smart-device'], attributes: ['sensors'], provider: 'Candidate TBD', networkType: 'sensor', globeLayer: 'environmental' }),
  R({ id: 'health.fhir', name: 'Healthcare data networks (FHIR)', category: 'healthcare', status: 'PLANNED', subcategories: ['data-intelligence', 'security-identity'], attributes: ['FHIR', 'health'], provider: 'No provider; owner health data only with explicit ruling', networkType: 'healthcare', activation: 'OWNER_ONLY_EXPLICIT', sensitive: true, globeLayer: 'health' }),
  R({ id: 'health.wearables', name: 'Wearable health devices', category: 'healthcare', status: 'PLANNED', subcategories: ['iot-smart-device', 'local-device-home'], attributes: ['wearables'], provider: 'Device TBD; no pairing by MTI6', networkType: 'healthcare', activation: 'OWNER_ONLY_EXPLICIT', sensitive: true, globeLayer: 'health' }),
  R({ id: 'edu.open-courses', name: 'Open course / learning networks', category: 'education', status: 'PLANNED', subcategories: ['research-scientific', 'streaming-media'], attributes: ['courses'], provider: 'Candidate TBD; licence check first', networkType: 'education', globeLayer: 'education' }),
  R({ id: 'edu.library', name: 'Library & knowledge networks', category: 'education', status: 'NOT_CONNECTED', subcategories: ['research-scientific', 'data-intelligence'], attributes: ['library', 'knowledge'], provider: 'Candidate TBD', networkType: 'education', globeLayer: 'education' }),
  R({ id: 'agri.weather-soil', name: 'Agriculture weather & soil data', category: 'agriculture', status: 'PLANNED', subcategories: ['sensor-environmental', 'data-intelligence'], attributes: ['soil', 'weather'], provider: 'Candidate TBD', networkType: 'agriculture', globeLayer: 'agriculture' }),
  R({ id: 'agri.food-supply', name: 'Food supply networks', category: 'agriculture', status: 'PLANNED', subcategories: ['manufacturing-supply', 'marketplace-commerce'], attributes: ['food', 'supply'], provider: 'Candidate TBD', networkType: 'agriculture', globeLayer: 'agriculture' }),
  R({ id: 'mfg.workshop', name: 'Workshop / CNC / 3D-print networks', category: 'manufacturing-supply', status: 'PLANNED', subcategories: ['robotics-industrial', 'local-device-home'], attributes: ['CNC', '3D-print', 'workshop'], provider: 'Hardware TBD; no purchase authorized', networkType: 'manufacturing', globeLayer: 'workshop' }),
  R({ id: 'mfg.supply-chain', name: 'Supply chain & logistics data', category: 'manufacturing-supply', status: 'PLANNED', subcategories: ['transportation-logistics', 'marketplace-commerce'], attributes: ['supply-chain'], provider: 'Candidate TBD', networkType: 'manufacturing', globeLayer: 'logistics' }),
  R({ id: 'discovery.registry', name: 'Network discovery registry (bots)', category: 'discovery-interop', status: 'PARTIALLY_CONNECTED', subcategories: ['monitoring-infrastructure', 'data-intelligence'], attributes: ['discovery', 'catalog'], provider: 'MTI6 Master Registry + Settings Roadmap', networkType: 'discovery', connectionMethod: 'DISCOVER→RESEARCH→VERIFY→COMPARE→CLASSIFY→PROPOSE→APPROVE→INTEGRATE→TEST→MONITOR', capabilities: ['catalog expansion', 'classification', 'status observation'], globeLayer: 'network-intelligence' }),
  R({ id: 'discovery.interop-protocols', name: 'Interoperability protocols', category: 'discovery-interop', status: 'PLANNED', subcategories: ['internet-web', 'blockchain'], attributes: ['interop', 'bridges-observation-only'], provider: 'Candidate TBD; quote/observe only, never execute', networkType: 'interoperability', globeLayer: 'network-intelligence' }),
];

export const MASTER_NETWORK_REGISTRY: MasterNetworkRecord[] = [
  ...liveChainRecords, ...expansionChainRecords, ...wirelessRecords,
  ...dataRecords, ...explicitRecords,
];

export const REGISTRY_RECONCILIATION_2026_12_16 = {
  rpcFederationRows: 53, rpcLiveRows: 48,
  rpcUnreachable: ['Blast', 'Moonbeam'],
  rpcNotConnected: ['Ethereum/Base (Alchemy)', 'Solana (Helius)', 'Daniel VPS nodes'],
  canonicalLiveChains: liveChainRecords.length,
  note: '48 live provider rows collapse to canonical per-chain records (Base/BNB/Avalanche had 2 rows each); no duplicate chain records.',
  nasaFirms: {
    envNameInCode: 'MTI6_NASA_FIRMS_MAP_KEY', envNameMatchesNetlify: true,
    gatewayAfterAcaDeploy: true, liveTestedAt: '2026-12-16T19:08-05:00',
    result: 'nasa.firmsArea answered ok, 0 detections in test box (answered, none reported)',
  },
} as const;

export function networksByCategory(categoryId: string): MasterNetworkRecord[] {
  return MASTER_NETWORK_REGISTRY.filter((r) => r.category === categoryId
    || r.subcategories.includes(categoryId));
}
export function networksByStatus(status: NetworkStatus): MasterNetworkRecord[] {
  return MASTER_NETWORK_REGISTRY.filter((r) => r.status === status);
}
export function networksByAttribute(attribute: string): MasterNetworkRecord[] {
  return MASTER_NETWORK_REGISTRY.filter((r) => r.attributes.includes(attribute));
}

const EXECUTION_CAPABILITY = /(sign|broadcast|send|trade|swap|bridge|withdraw|transfer|execute|vote)/i;
export function masterRegistryProblems(): string[] {
  const problems: string[] = [];
  if (MASTER_NETWORK_CATEGORIES.length !== 35) problems.push('categories != 35');
  const catIds = new Set(MASTER_NETWORK_CATEGORIES.map((c) => c.id));
  if (catIds.size !== 35) problems.push('duplicate category id');
  const ids = new Set<string>(); const names = new Set<string>();
  for (const r of MASTER_NETWORK_REGISTRY) {
    if (ids.has(r.id)) problems.push(`duplicate id: ${r.id}`);
    ids.add(r.id);
    const nameKey = `${r.name.toLowerCase()}|${r.provider.toLowerCase()}`;
    if (names.has(nameKey)) problems.push(`duplicate canonical record: ${nameKey}`);
    names.add(nameKey);
    if (!catIds.has(r.category)) problems.push(`unknown category: ${r.id}`);
    if (!NETWORK_STATUSES.includes(r.status)) problems.push(`unknown status: ${r.id}`);
    if (/deepseek/i.test(r.id + r.name + r.provider)) problems.push(`excluded: ${r.id}`);
    if (r.execution !== 'DISABLED') problems.push(`execution not disabled: ${r.id}`);
    if (r.cost.budgetUsd !== 0) problems.push(`budget not $0: ${r.id}`);
    if (r.sensitive && r.activation !== 'OWNER_ONLY_EXPLICIT') problems.push(`sensitive not owner-only: ${r.id}`);
    if (r.status === 'LIVE_VERIFIED' && !r.freshness.lastVerifiedAt) problems.push(`live without dated probe: ${r.id}`);
    if (r.status === 'LIVE_VERIFIED' && r.health.state !== 'MEASURED_LIVE_RECORD') problems.push(`live without measured health: ${r.id}`);
    if (r.capabilities.some((c) => EXECUTION_CAPABILITY.test(c))) problems.push(`execution capability: ${r.id}`);
    for (const f of [r.provider, r.networkType, r.connectionMethod, r.accessRequirements,
      r.securityLevel, r.globeLayer, r.boundary]) {
      if (!f) problems.push(`empty field: ${r.id}`);
    }
    if (!r.capabilities.length || !r.supportedDevices.length || !r.roles.length) {
      problems.push(`empty list field: ${r.id}`);
    }
  }
  for (const c of MASTER_NETWORK_CATEGORIES) {
    if (!MASTER_NETWORK_REGISTRY.some((r) => r.category === c.id)) {
      problems.push(`category empty: ${c.id}`);
    }
  }
  for (const s of NETWORK_STATUSES) {
    if (!MASTER_NETWORK_REGISTRY.some((r) => r.status === s)) problems.push(`status unused: ${s}`);
  }
  return problems;
}

export const MASTER_REGISTRY_COUNTS = {
  categories: MASTER_NETWORK_CATEGORIES.length,
  records: MASTER_NETWORK_REGISTRY.length,
  liveVerified: networksByStatus('LIVE_VERIFIED').length,
  configuredUntested: networksByStatus('CONFIGURED_UNTESTED').length,
  partiallyConnected: networksByStatus('PARTIALLY_CONNECTED').length,
  notConnected: networksByStatus('NOT_CONNECTED').length,
  planned: networksByStatus('PLANNED').length,
  error: networksByStatus('ERROR').length,
  disabled: networksByStatus('DISABLED').length,
} as const;
