/* API Tier 13 (2026-12-15) — governed keyless fetchers, thirteenth
 * wave: EMSC SeismicPortal recent events (disaster), MBTA service
 * alerts and Digitraffic marine AIS summary (transport), Stacks
 * Hiro status and XRP Ledger server_info (chain observation),
 * Ensembl gene lookup (knowledge; Tier 12 probe timed out,
 * re-probed clean this wave).
 *
 * Panel count discipline: tiers 1-12 = 72 governed keyless
 * providers; this wave makes 78. That panel count is NOT the
 * 90-provider registry / 82-wired count — different surfaces,
 * never conflated.
 *
 * Every endpoint below was LIVE-PROBED keyless from the build
 * environment on 2026-12-15 (with an Origin header, as a browser
 * sends) before any parser was written; all six answered HTTP 200
 * with CORS *. A shape-verification request confirmed the exact
 * nested fields parsed here. MBTA returned an anonymous rate
 * limit (20/min), Ensembl 55,000/hour and XRPL an explicit
 * policy; the rest returned no rate-limit headers, so each exact
 * limit there is UNKNOWN, not assumed unlimited.
 *
 * Probed and EXCLUDED / not selected this wave (never wired,
 * never claimed; a 429 is a hard stop for that provider — no
 * retry): OpenSky states and adsb.lol aircraft (200 but CORS
 * locked/absent for browser-direct use; callsigns would be
 * dropped if ever proxied), airplanes.live (403 — now
 * key-required), aviationweather METAR/TAF (200, no CORS),
 * GDACS event list (connect timeout twice), USGS volcano
 * elevated list (403 bot-block, no CORS), MeteoAlarm feeds (no
 * CORS, multi-MB per country), DWD WarnWetter (no CORS),
 * PoetryDB (no CORS), Gutendex (503/timeout), ChEMBL molecule
 * search (500 at probe — Tier 12 reserve does not carry),
 * Sui public fullnode JSON-RPC (deprecated per its own error,
 * no CORS), Solana public RPC getHealth (403 for this Origin).
 * Probed reserves that answered cleanly but were not selected to
 * keep the wave at six: USGS water instantaneous values (200 +
 * CORS *, both probes clean this wave — Tier 12 flakiness did
 * not recur; slow ~4-6s, site-ID driven), NOAA NWS points
 * gateway (alerts capability already wired via NWS active
 * alerts), Open-Meteo Climate and Archive (same provider family
 * as wired Open-Meteo surfaces), MET Norway location forecast
 * (terms require an identifying User-Agent a browser fetch
 * cannot set — proxy-only), CityBikes Citi Bike network (372 KB
 * wire / 1.3 MB parse — heavy reserve stands), Digitraffic road
 * weather stations (registry only, no measurements), RxNorm
 * drugs (~37 KB — Tier 10 reserve stands), Met Museum v1.1
 * search (IDs only; display needs per-object fetches), OBIS
 * occurrences, WoRMS taxonomy, Filecoin ChainHead via Glif
 * (~8 KB), TronGrid now-block (~386 KB full block — needs a
 * lighter endpoint), Art Institute of Chicago search (403
 * bot-challenge to curl; needs a real-browser check).
 * Earlier-wave exclusions stand and were NOT re-probed.
 *
 * Selection rule: official/keyless first, no duplication of a
 * capability already wired. Privacy/identity/score fields are
 * deliberately NOT parsed or carried: EMSC source ids/auth
 * codes, MBTA alert ids/links, Digitraffic vessel MMSI (the
 * only vessel identifier in the payload), Stacks block hashes,
 * XRPL host id / node public key / ports, Ensembl canonical
 * transcript id and description accession.
 *
 * Cost classes are EXACT — never a blanket "FREE KEYLESS": all
 * six are FREE_WITH_LIMITS; limits stated only where the probe
 * returned them, UNKNOWN elsewhere.
 *
 * Truthfulness rules (platform law):
 * - Every value rides an Observation from governed(); source
 *   times are carried in the value itself. Fallback is the
 *   governor: STALE-labelled last-known, or NO_DATA.
 * - UNKNOWN is never zero: a field the source did not report is
 *   null, never 0, never derived. MBTA severity is the agency's
 *   own scale as reported, never an MTI6 risk score. EMSC
 *   magnitudes are as the reporting agency states them; this
 *   feed never lights a verified alert by itself.
 * - Answered-but-empty (zero rows) is a value, not null, so
 *   stale rows cannot persist past one TTL.
 * - Observation only: nothing here prepares, signs, or executes.
 */
import { governed, fetchJson, fetchJsonPost, isRecord, num, type Observation } from './live-data-core';

export type Tier13CostClass = 'FREE_WITH_LIMITS';

export interface Tier13Provider {
  id: string;
  name: string;
  provider: string;
  endpoint: string;
  costClass: Tier13CostClass;
  credentialState: 'NONE_REQUIRED';
  probedAt: string;
  probeResult: string;
  ttlMs: number;
  /** Bot discovery lane this provider feeds (review only). */
  discoveryLane: 'DISASTER' | 'TRANSPORT' | 'CHAIN_OBSERVATION' | 'RESEARCH';
}

export const TIER13_PROVIDERS: Tier13Provider[] = [
  {
    id: 'emsc-seismicportal-events',
    name: 'EMSC SeismicPortal — recent events',
    provider: 'EMSC SeismicPortal FDSN event service',
    endpoint: 'https://www.seismicportal.eu/fdsnws/event/1/query?format=json&limit=5',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-15',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Answered GeoJSON features (time/region/lat/lon/depth/mag/magtype); source ids and auth codes are not carried. Agency-reported events only — never a verified-alert claim by itself.',
    ttlMs: 5 * 60_000,
    discoveryLane: 'DISASTER',
  },
  {
    id: 'mbta-service-alerts',
    name: 'MBTA — service alerts',
    provider: 'MBTA V3 API (api-v3.mbta.com)',
    endpoint: 'https://api-v3.mbta.com/alerts?page[limit]=5&fields[alert]=header,effect,severity,updated_at,active_period',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-15',
    probeResult:
      'HTTP 200, CORS *, anonymous rate limit 20/min returned in headers. Sparse fieldset is mandatory (full alert objects were ~71 KB for 3 rows; sparse ~1.6 KB). Answered header/effect/severity/updated_at/active_period; alert ids and links are not carried. Severity is the agency scale as reported, never an MTI6 score.',
    ttlMs: 5 * 60_000,
    discoveryLane: 'TRANSPORT',
  },
  {
    id: 'digitraffic-marine-ais',
    name: 'Digitraffic — marine AIS summary (Finland)',
    provider: 'Fintraffic Digitraffic marine API',
    endpoint: 'https://meri.digitraffic.fi/api/ais/v1/locations',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-15',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (exact limit UNKNOWN from probe); gzip required by the service (browsers send it automatically), ~34 KB wire / ~347 KB parsed, Cache-Control max-age=60. Summary counts only; vessel MMSI identifiers are never carried. Finland waters only — never a global shipping claim.',
    ttlMs: 5 * 60_000,
    discoveryLane: 'TRANSPORT',
  },
  {
    id: 'stacks-hiro-status',
    name: 'Stacks — Hiro API status',
    provider: 'Hiro Stacks Blockchain API (api.hiro.so)',
    endpoint: 'https://api.hiro.so/extended/v1/status',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-15',
    probeResult:
      'HTTP 301 to /extended then 200, CORS * on both hops, no rate-limit headers at probe (exact limit UNKNOWN from probe). Answered server_version, status and chain_tip heights; block hashes are not carried. Indexer status only — no account or asset data is read.',
    ttlMs: 60_000,
    discoveryLane: 'CHAIN_OBSERVATION',
  },
  {
    id: 'xrpl-server-info',
    name: 'XRP Ledger — server_info (xrplcluster)',
    provider: 'XRPL cluster public server (xrplcluster.com)',
    endpoint: 'https://xrplcluster.com (POST server_info)',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-15',
    probeResult:
      'HTTP 200, CORS *, explicit rate policy returned (2000/10s, 10000/60s, 500000/3600s). Answered build_version, server_state, complete_ledgers, validated ledger seq, peers and uptime; host id, node public key and ports are not carried. One public server as it reports itself — observation only.',
    ttlMs: 60_000,
    discoveryLane: 'CHAIN_OBSERVATION',
  },
  {
    id: 'ensembl-gene-lookup',
    name: 'Ensembl — gene lookup by symbol',
    provider: 'Ensembl REST API (rest.ensembl.org)',
    endpoint: 'https://rest.ensembl.org/lookup/symbol/homo_sapiens/{symbol}?content-type=application/json',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-15',
    probeResult:
      'HTTP 200, CORS *, rate limit 55,000/hour returned in headers. Tier 12 probe timed out; re-probed clean this wave. Query BRCA2 answered display_name/object_type/biotype/species/assembly/seq_region/start/end/strand; canonical transcript id and description accession are not carried. Catalogue metadata only, never a clinical claim.',
    ttlMs: 24 * 60 * 60_000,
    discoveryLane: 'RESEARCH',
  },
];

const provider = (id: string): Tier13Provider => {
  const p = TIER13_PROVIDERS.find((x) => x.id === id);
  if (!p) throw new Error(`unknown Tier 13 provider ${id}`);
  return p;
};

const str = (v: unknown): string | null => (typeof v === 'string' && v !== '' ? v : null);
/** Bounded free-text query: trimmed, 1..80 chars, else null. */
const cleanQuery = (q: string): string | null => {
  const t = q.trim().slice(0, 80);
  return t === '' ? null : t;
};

/* ---------------- EMSC SeismicPortal events ---------------- */

export interface SeismicEventRow {
  time: string | null;
  region: string | null;
  latitude: number | null;
  longitude: number | null;
  depthKm: number | null;
  magnitude: number | null;
  magnitudeType: string | null;
}

export interface SeismicEvents {
  reportedCount: number | null;
  rows: SeismicEventRow[];
}

/** Pure parser. Source ids / auth codes dropped. */
export function parseSeismicEvents(raw: unknown): SeismicEvents | null {
  if (!isRecord(raw) || !Array.isArray(raw.features)) return null;
  const meta = isRecord(raw.metadata) ? raw.metadata : {};
  const rows: SeismicEventRow[] = [];
  for (const item of raw.features as unknown[]) {
    if (!isRecord(item) || rows.length >= 5) continue;
    const props = isRecord(item.properties) ? item.properties : {};
    rows.push({
      time: str(props.time),
      region: str(props.flynn_region),
      latitude: num(props.lat),
      longitude: num(props.lon),
      depthKm: num(props.depth),
      magnitude: num(props.mag),
      magnitudeType: str(props.magtype),
    });
  }
  return { reportedCount: num(meta.count), rows };
}

export function fetchSeismicEvents(): Promise<Observation<SeismicEvents>> {
  const p = provider('emsc-seismicportal-events');
  return governed<SeismicEvents>('disaster:emsc-seismic', p.ttlMs, ['EMSC SeismicPortal', 'NO_DATA'], async () => {
    const raw = await fetchJson('https://www.seismicportal.eu/fdsnws/event/1/query?format=json&limit=5');
    const value = parseSeismicEvents(raw);
    return value
      ? {
          value,
          source: 'EMSC SeismicPortal',
          note: 'Most recent events as EMSC SeismicPortal reports them — agency magnitudes as stated, never a verified-alert claim by itself. Missing fields are UNKNOWN.',
        }
      : null;
  });
}

/* ---------------- MBTA service alerts ---------------- */

export interface MbtaAlertRow {
  header: string | null;
  effect: string | null;
  /** Agency severity scale as reported; null = UNKNOWN. */
  severity: number | null;
  updatedAt: string | null;
  activeStart: string | null;
  activeEnd: string | null;
}

export interface MbtaAlerts {
  rows: MbtaAlertRow[];
}

/** Pure parser. Alert ids / links dropped. */
export function parseMbtaAlerts(raw: unknown): MbtaAlerts | null {
  if (!isRecord(raw) || !Array.isArray(raw.data)) return null;
  const rows: MbtaAlertRow[] = [];
  for (const item of raw.data as unknown[]) {
    if (!isRecord(item) || rows.length >= 5) continue;
    const attrs = isRecord(item.attributes) ? item.attributes : {};
    const period = Array.isArray(attrs.active_period) && isRecord(attrs.active_period[0])
      ? attrs.active_period[0]
      : {};
    rows.push({
      header: str(attrs.header),
      effect: str(attrs.effect),
      severity: num(attrs.severity),
      updatedAt: str(attrs.updated_at),
      activeStart: str(period.start),
      activeEnd: str(period.end),
    });
  }
  return { rows };
}

export function fetchMbtaAlerts(): Promise<Observation<MbtaAlerts>> {
  const p = provider('mbta-service-alerts');
  return governed<MbtaAlerts>('transport:mbta-alerts', p.ttlMs, ['MBTA V3 API', 'NO_DATA'], async () => {
    const raw = await fetchJson(
      'https://api-v3.mbta.com/alerts?page%5Blimit%5D=5&fields%5Balert%5D=header%2Ceffect%2Cseverity%2Cupdated_at%2Cactive_period',
    );
    const value = parseMbtaAlerts(raw);
    return value
      ? {
          value,
          source: 'MBTA V3 API',
          note: 'MBTA service alerts as the agency reports them; severity is the agency scale, never an MTI6 score. Boston-area transit only. Missing fields are UNKNOWN.',
        }
      : null;
  });
}

/* ---------------- Digitraffic marine AIS summary ---------------- */

export interface MarineAisSummary {
  dataUpdatedTime: string | null;
  /** Vessels in the answered snapshot; null = UNKNOWN. */
  vesselCount: number | null;
  /** Vessels reporting speed over ground above 0.5 kn. */
  underwayCount: number | null;
}

/** Pure parser. Summary counts only — MMSI never carried. */
export function parseMarineAisSummary(raw: unknown): MarineAisSummary | null {
  if (!isRecord(raw) || !Array.isArray(raw.features)) return null;
  let underway = 0;
  let sawSpeed = false;
  for (const item of raw.features as unknown[]) {
    if (!isRecord(item)) continue;
    const props = isRecord(item.properties) ? item.properties : {};
    const sog = num(props.sog);
    if (sog !== null) {
      sawSpeed = true;
      if (sog > 0.5) underway += 1;
    }
  }
  return {
    dataUpdatedTime: str(raw.dataUpdatedTime),
    vesselCount: (raw.features as unknown[]).length,
    underwayCount: sawSpeed ? underway : null,
  };
}

export function fetchMarineAisSummary(): Promise<Observation<MarineAisSummary>> {
  const p = provider('digitraffic-marine-ais');
  return governed<MarineAisSummary>('transport:digitraffic-ais', p.ttlMs, ['Digitraffic marine', 'NO_DATA'], async () => {
    const raw = await fetchJson('https://meri.digitraffic.fi/api/ais/v1/locations', 20_000);
    const value = parseMarineAisSummary(raw);
    return value
      ? {
          value,
          source: 'Digitraffic marine',
          note: 'AIS snapshot summary for Finland waters as Digitraffic reports it — counts only, vessel identifiers never carried, never a global shipping claim. Missing fields are UNKNOWN.',
        }
      : null;
  });
}

/* ---------------- Stacks Hiro status ---------------- */

export interface StacksStatus {
  serverVersion: string | null;
  status: string | null;
  blockHeight: number | null;
  burnBlockHeight: number | null;
}

/** Pure parser. Block hashes dropped. */
export function parseStacksStatus(raw: unknown): StacksStatus | null {
  if (!isRecord(raw) || !isRecord(raw.chain_tip)) return null;
  return {
    serverVersion: str(raw.server_version),
    status: str(raw.status),
    blockHeight: num(raw.chain_tip.block_height),
    burnBlockHeight: num(raw.chain_tip.burn_block_height),
  };
}

export function fetchStacksStatus(): Promise<Observation<StacksStatus>> {
  const p = provider('stacks-hiro-status');
  return governed<StacksStatus>('crypto:stacks-status', p.ttlMs, ['Hiro Stacks API', 'NO_DATA'], async () => {
    const raw = await fetchJson('https://api.hiro.so/extended/v1/status');
    const value = parseStacksStatus(raw);
    return value
      ? {
          value,
          source: 'Hiro Stacks API',
          note: 'Stacks indexer status as the Hiro API reports it at fetch time. Observation only; block hashes are not carried. Missing fields are UNKNOWN.',
        }
      : null;
  });
}

/* ---------------- XRP Ledger server_info ---------------- */

export interface XrplServerInfo {
  buildVersion: string | null;
  serverState: string | null;
  completeLedgers: string | null;
  validatedLedgerSeq: number | null;
  peers: number | null;
  uptimeSeconds: number | null;
  loadFactor: number | null;
}

/** Pure parser. Host id / node key / ports dropped. */
export function parseXrplServerInfo(raw: unknown): XrplServerInfo | null {
  if (!isRecord(raw) || !isRecord(raw.result) || !isRecord(raw.result.info)) return null;
  const info = raw.result.info;
  const validated = isRecord(info.validated_ledger) ? info.validated_ledger : {};
  return {
    buildVersion: str(info.build_version),
    serverState: str(info.server_state),
    completeLedgers: str(info.complete_ledgers),
    validatedLedgerSeq: num(validated.seq) ?? num(info.published_ledger),
    peers: num(info.peers),
    uptimeSeconds: num(info.uptime),
    loadFactor: num(info.load_factor),
  };
}

export function fetchXrplServerInfo(): Promise<Observation<XrplServerInfo>> {
  const p = provider('xrpl-server-info');
  return governed<XrplServerInfo>('crypto:xrpl-server-info', p.ttlMs, ['xrplcluster', 'NO_DATA'], async () => {
    const raw = await fetchJsonPost('https://xrplcluster.com', { method: 'server_info', params: [{}] });
    const value = parseXrplServerInfo(raw);
    return value
      ? {
          value,
          source: 'xrplcluster',
          note: 'One public XRP Ledger server as it reports itself at fetch time. Observation only; host identity and node key are not carried. Missing fields are UNKNOWN.',
        }
      : null;
  });
}

/* ---------------- Ensembl gene lookup ---------------- */

export interface EnsemblGene {
  symbol: string;
  displayName: string | null;
  objectType: string | null;
  biotype: string | null;
  species: string | null;
  assemblyName: string | null;
  seqRegionName: string | null;
  start: number | null;
  end: number | null;
  strand: number | null;
}

/** Pure parser. Transcript id / description accession dropped. */
export function parseEnsemblGene(symbol: string, raw: unknown): EnsemblGene | null {
  if (!isRecord(raw) || !('display_name' in raw)) return null;
  return {
    symbol,
    displayName: str(raw.display_name),
    objectType: str(raw.object_type),
    biotype: str(raw.biotype),
    species: str(raw.species),
    assemblyName: str(raw.assembly_name),
    seqRegionName: str(raw.seq_region_name),
    start: num(raw.start),
    end: num(raw.end),
    strand: num(raw.strand),
  };
}

export function fetchEnsemblGene(symbol = 'BRCA2'): Promise<Observation<EnsemblGene>> {
  const p = provider('ensembl-gene-lookup');
  const q = cleanQuery(symbol);
  return governed<EnsemblGene>(`research:ensembl:${(q ?? '').toLowerCase()}`, p.ttlMs, ['Ensembl REST', 'NO_DATA'], async () => {
    if (!q) return null;
    const raw = await fetchJson(
      `https://rest.ensembl.org/lookup/symbol/homo_sapiens/${encodeURIComponent(q)}?content-type=application/json`,
    );
    const value = parseEnsemblGene(q, raw);
    return value
      ? {
          value,
          source: 'Ensembl REST',
          note: 'Gene record as Ensembl reports it for the symbol — catalogue metadata only, never a clinical claim. Missing fields are UNKNOWN.',
        }
      : null;
  });
}
