# MTI6 Master Network Registry — 35 categories (2026-12-16, expanded 25→35)

Canonical registry in `src/master-network-registry.ts`: one record per
network/provider account-scope, multi-attribute classification
(subcategories + attributes), no duplicate records. Duplicate accounts
under different emails stay separate (account-scoped seams).

Categories (35): blockchain, wireless-radio, data-intelligence,
internet-web, private-virtual, cloud-server, ai-compute,
financial-payment, geographic-satellite, communication-messaging,
iot-smart-device, robotics-industrial, storage-distributed,
security-identity, energy-utility, transportation-logistics,
gaming-virtual-world, depin, streaming-media, research-scientific,
emergency-public-safety, government-public-info, marketplace-commerce,
local-device-home, monitoring-infrastructure, telecom, edge-cdn,
decentralized-ai, privacy, sensor-environmental, healthcare,
education, agriculture, manufacturing-supply, discovery-interop
(categories 26–35 catalog only, never auto-activated).

Statuses: LIVE_VERIFIED (dated measured probe only),
CONFIGURED_UNTESTED (key stored != connected), PARTIALLY_CONNECTED,
NOT_CONNECTED, PLANNED, ERROR, DISABLED. Fields per record: id, name,
category, subcategories, attributes, provider, networkType,
connectionMethod, accessRequirements, status, freshness, cost ($0
budget, licence note), capabilities (read only), supportedDevices,
securityLevel, globeLayer, roles, dependencies, health, priority,
execution DISABLED, activation, sensitive, boundary.

Reconciliation: RPC federation 2026-12-16 53 rows = 48 LIVE read-only
provider rows (canonical per-chain records collapse duplicate provider
rows) + Blast/Moonbeam UNREACHABLE (ERROR) + Alchemy/Helius keyed legs
CONFIGURED_UNTESTED + Daniel VPS PLANNED.

NASA FIRMS: code env name is exactly `MTI6_NASA_FIRMS_MAP_KEY`
(`netlify/functions/mti6-proxy.mjs` readFreeQueueKeys) — no mismatch.
Gateway `nasaFirms` was false on the pre-deploy build, true after the
aca0e91 deploy; `nasa.firmsArea` answered live 2026-12-16 19:08 EST
(0 detections in test box = answered, none reported). LIVE_VERIFIED.

Rules: free-first $0, no execution/signing/money movement, no silent
sensitive device activation (owner-only explicit), DeepSeek excluded,
catalogued != connected, key stored != live.
