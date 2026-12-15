/* Wireless APIs + RPC federation depth (owner Dec 15, 2026:
 * "always fetch the apis, the wallets, wireless api's, rpc's").
 * Wireless catalogue: Meshtastic/LoRa/sensor networks with
 * honest UNVERIFIED labels — DISCOVERED != VERIFIED !=
 * SUPPORTED. Three keyless HTTP sources were probe-measured
 * 2026-12-15 (HTTP 200 + CORS * from a browser Origin):
 * Sensor.Community, TTN Packet Broker Mapper, Helium Entity.
 * A probe is a moment, not a promise; citizen data stays
 * labelled uncalibrated. TCP/MQTT feeds are NOT browser-ready
 * and ship NOT_CONNECTED until a relay seam exists. Keyed
 * sources are seams only — no keys fetched, none in client.
 * RPC depth extends rpc-federation (single home, not copied):
 * dRPC fallbacks probe-measured 2026-12-15 (eth_chainId
 * correct + CORS *); latency is measured-only, default
 * NOT_MEASURED, never invented, never a health score. */

export type WirelessState =
  | 'PROBE_MEASURED_2026_12_15' // keyless HTTP 200 + CORS * measured
  | 'DISCOVERED_UNVERIFIED'
  | 'NOT_BROWSER_READY'         // TCP/MQTT — relay seam required
  | 'KEYED_SEAM'                // owner key decision, server-side
  | 'AVOID_STALE';              // dead/keyed-now, do not catalogue live

export interface WirelessSource {
  id: string; label: string; kind: 'mesh' | 'lorawan' | 'sensor' | 'radio' | 'adsb' | 'depin';
  state: WirelessState; endpoint: string | null; official: string;
  data: string; risk: string;
}

export const WIRELESS_SOURCES: WirelessSource[] = [
  { id: 'sensor-community', label: 'Sensor.Community', kind: 'sensor', state: 'PROBE_MEASURED_2026_12_15',
    endpoint: 'https://data.sensor.community/airrohr/v1/filter/area={lat},{lon},{km}',
    official: 'https://sensor.community', data: 'Citizen DIY air quality PM2.5/PM10/temp/humidity, ~5min cadence',
    risk: 'UNVERIFIED citizen sensors, uncalibrated, uneven geography — never regulatory-grade. Cache >=5min.' },
  { id: 'ttn-mapper', label: 'TTN Packet Broker Mapper', kind: 'lorawan', state: 'PROBE_MEASURED_2026_12_15',
    endpoint: 'https://mapper.packetbroker.net/api/v2/gateways?netID=000013&tenantID=ttn',
    official: 'https://www.thethingsnetwork.org', data: 'LoRaWAN gateway location/online/rates — infrastructure metadata only',
    risk: 'UNVERIFIED. NOT end-device sensor payloads; owners can hide gateways, absence != offline. Rate-limited, cache.' },
  { id: 'helium-entity', label: 'Helium Entity API', kind: 'depin', state: 'PROBE_MEASURED_2026_12_15',
    endpoint: 'https://entities.nft.helium.io/v2/hotspots?subnetwork={iot|mobile}',
    official: 'https://docs.helium.com/network-data/entity-api/', data: 'Hotspot registry: owner, coarsened location, subnetwork',
    risk: 'UNVERIFIED. Active field deprecated (false for all) — never render as live status. Rewards never owner balance.' },
  { id: 'meshtastic-mqtt', label: 'Meshtastic public MQTT', kind: 'mesh', state: 'NOT_BROWSER_READY',
    endpoint: null, official: 'https://meshtastic.org/docs/software/android/user/mqtt/',
    data: 'LoRa mesh packets via mqtt.meshtastic.org TLS 8883, topic msh/US/2/e/LongFast/{gateway}',
    risk: 'MQTT/TCP, no browser fetch. NOT_CONNECTED until relay seam. Public broker traffic readable by subscribers; position opt-in.' },
  { id: 'aprs-is', label: 'APRS-IS / CWOP', kind: 'radio', state: 'NOT_BROWSER_READY',
    endpoint: null, official: 'https://aprs.world/aprs-server',
    data: 'Amateur radio position/weather/telemetry packets, receive-only passcode -1',
    risk: 'Raw TCP rotate.aprs2.net:14580. Relay required. Receive-only forever — never inject packets.' },
  { id: 'opensky', label: 'OpenSky ADS-B', kind: 'adsb', state: 'DISCOVERED_UNVERIFIED',
    endpoint: 'https://opensky-network.org/api/states/all', official: 'https://openskynetwork.github.io/opensky-api/rest.html',
    data: 'Aircraft state vectors, anonymous 400 credits/day/IP',
    risk: 'UNVERIFIED; CORS restricted to own origin — browser needs proxy seam. Research/non-commercial terms.' },
  { id: 'adsb-lol', label: 'adsb.lol / adsb.fi', kind: 'adsb', state: 'DISCOVERED_UNVERIFIED',
    endpoint: null, official: 'https://adsb.lol', data: 'Community ADS-B/MLAT positions',
    risk: 'UNVERIFIED, no CORS headers observed, churn risk. Shared feeders = not independent corroboration.' },
  { id: 'openaq', label: 'OpenAQ', kind: 'sensor', state: 'KEYED_SEAM',
    endpoint: null, official: 'https://docs.openaq.org/using-the-api/api-key',
    data: 'Reference-grade air quality aggregation', risk: 'KEYED since v3 — owner key, server-side only. Never keyless, never frontend key.' },
  { id: 'purpleair', label: 'PurpleAir', kind: 'sensor', state: 'KEYED_SEAM',
    endpoint: null, official: 'https://api.purpleair.com/', data: 'Dense low-cost PM sensors, raw values',
    risk: 'KEYED + points burn. Owner key decision; browser key = exposed key.' },
  { id: 'aprs-fi', label: 'aprs.fi API', kind: 'radio', state: 'KEYED_SEAM',
    endpoint: null, official: 'https://aprs.fi/page/api', data: 'APRS positions/weather by callsign',
    risk: 'KEYED, credit/link-back terms. Owner key, server-side.' },
  { id: 'airplanes-live', label: 'airplanes.live', kind: 'adsb', state: 'AVOID_STALE',
    endpoint: null, official: 'https://airplanes.live', data: 'Formerly free ADS-B API',
    risk: 'Free API taken down 2026, feeder-only/403. Do not catalogue as keyless.' },
  { id: 'helium-old-api', label: 'api.helium.io/v1', kind: 'depin', state: 'AVOID_STALE',
    endpoint: null, official: 'https://docs.helium.com', data: 'Legacy Helium API in stale directories',
    risk: 'Superseded by Entity API/Solana. Never catalogue live without fresh probe.' },
];

/* RPC federation depth: additions measured 2026-12-15.
 * Existing federation stays single home in rpc-federation.ts;
 * these are fallback legs + measured-latency derivation. */
export interface RpcAddition {
  id: string; chain: string; chainId: number | null; url: string; operator: string;
  state: 'PROBE_MEASURED_2026_12_15' | 'RECORDED_UNVERIFIED' | 'RATE_LIMITED_OBSERVED';
  note: string;
}
export const RPC_ADDITIONS: RpcAddition[] = [
  { id: 'ethereum-drpc', chain: 'Ethereum', chainId: 1, url: 'https://eth.drpc.org', operator: 'dRPC', state: 'PROBE_MEASURED_2026_12_15', note: 'eth_chainId 0x1 + CORS * measured. Fallback leg.' },
  { id: 'base-drpc', chain: 'Base', chainId: 8453, url: 'https://base.drpc.org', operator: 'dRPC', state: 'PROBE_MEASURED_2026_12_15', note: 'eth_chainId 0x2105 + CORS * measured. Fallback leg.' },
  { id: 'polygon-drpc', chain: 'Polygon PoS', chainId: 137, url: 'https://polygon.drpc.org', operator: 'dRPC', state: 'PROBE_MEASURED_2026_12_15', note: 'eth_chainId 0x89 + CORS * measured. Fallback leg.' },
  { id: 'solana-publicnode', chain: 'Solana', chainId: null, url: 'https://solana-rpc.publicnode.com', operator: 'PublicNode', state: 'PROBE_MEASURED_2026_12_15', note: 'Answered JSON-RPC + CORS * measured. Fallback behind official/Helius.' },
  { id: 'ethereum-1rpc', chain: 'Ethereum', chainId: 1, url: 'https://public.1rpc.io/eth', operator: '1RPC', state: 'RATE_LIMITED_OBSERVED', note: 'Usage-limit error on probe — recorded, not wired as live fallback.' },
  { id: 'bitcoin-mempool', chain: 'Bitcoin', chainId: null, url: 'https://mempool.space/api', operator: 'mempool.space', state: 'RECORDED_UNVERIFIED', note: 'REST indexer, not Bitcoin Core RPC. Observation only.' },
];

export type LatencyState = 'MEASURED' | 'NOT_MEASURED';
export interface LatencyRow { id: string; state: LatencyState; latencyMs: number | null; label: string; }

/** Latency only from a measured probe handed in. No probe =
 *  NOT_MEASURED, latency null — never 0, never estimated. */
export function deriveLatency(id: string, measuredMs?: number | null): LatencyRow {
  if (measuredMs == null || !Number.isFinite(measuredMs) || measuredMs < 0) {
    return { id, state: 'NOT_MEASURED', latencyMs: null, label: 'NOT_MEASURED — UNKNOWN, never zero' };
  }
  return { id, state: 'MEASURED', latencyMs: Math.round(measuredMs), label: `${Math.round(measuredMs)} ms measured this read` };
}

export function wirelessRpcSummary() {
  const by = (s: WirelessState) => WIRELESS_SOURCES.filter((w) => w.state === s).length;
  return {
    wireless: WIRELESS_SOURCES.length,
    probeMeasured: by('PROBE_MEASURED_2026_12_15'),
    discovered: by('DISCOVERED_UNVERIFIED'),
    notBrowserReady: by('NOT_BROWSER_READY'),
    keyedSeams: by('KEYED_SEAM'),
    avoidStale: by('AVOID_STALE'),
    rpcAdditions: RPC_ADDITIONS.length,
    rpcMeasured: RPC_ADDITIONS.filter((r) => r.state === 'PROBE_MEASURED_2026_12_15').length,
  };
}

export function wirelessRpcViolations(): string[] {
  const bad: string[] = []; const ids = new Set<string>();
  for (const w of WIRELESS_SOURCES) {
    if (ids.has(w.id)) bad.push(`dup-${w.id}`); ids.add(w.id);
    if (w.endpoint && !w.endpoint.startsWith('https://')) bad.push(`non-https-${w.id}`);
    if (w.endpoint && /api-key|apikey|key=/.test(w.endpoint)) bad.push(`key-in-url-${w.id}`);
    if ((w.state === 'KEYED_SEAM' || w.state === 'NOT_BROWSER_READY' || w.state === 'AVOID_STALE') && w.endpoint) bad.push(`endpoint-on-${w.id}`);
    if (!w.risk.includes('UNVERIFIED') && w.state !== 'KEYED_SEAM' && w.state !== 'AVOID_STALE' && !/NOT_CONNECTED|relay|deprecated|never/i.test(w.risk)) bad.push(`unlabelled-${w.id}`);
  }
  for (const r of RPC_ADDITIONS) {
    if (ids.has(r.id)) bad.push(`dup-${r.id}`); ids.add(r.id);
    if (!r.url.startsWith('https://')) bad.push(`non-https-${r.id}`);
    if (/api-key|apikey|key=/.test(r.url)) bad.push(`key-in-url-${r.id}`);
  }
  return bad;
}
