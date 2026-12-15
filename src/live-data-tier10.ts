/* API Tier 10 (2026-12-14) — governed keyless fetchers, tenth wave:
 * Algorand node status (AlgoNode public API), Arweave network info
 * (arweave.net gateway), UniProt protein search (EBI), Hacker News
 * story search (Algolia HN API), Cleveland Museum of Art Open
 * Access search, and ISS position (wheretheiss.at).
 *
 * Panel count discipline: tiers 1-9 = 54 governed keyless
 * providers; this wave makes 60. That panel count is NOT the
 * 90-provider registry / 82-wired count — different surfaces,
 * never conflated.
 *
 * Every endpoint below was LIVE-PROBED keyless from the build
 * environment on 2026-12-14 (with an Origin header, as a browser
 * sends) before any parser was written; all six answered HTTP 200
 * with CORS * (HN Algolia reflected the request Origin). A shape-
 * verification request confirmed the exact nested fields parsed
 * here (AlgoNode last-round, UniProt results, HN hits, Cleveland
 * data rows, ISS lat/lon/velocity, Arweave height/peers).
 *
 * Probed and EXCLUDED / not selected this wave (never wired,
 * never claimed; a 429 is a hard stop for that provider — no
 * retry): Launch Library 2 upcoming launches (HTTP 429 throttled,
 * retry-after 113s — hard stop, not re-probed), Cardano Koios tip
 * (HTTP 200 but NO CORS header — a browser fetch cannot read it;
 * not wired rather than claimed), Met Museum search v1 (HTTP 410,
 * retired 2026-10-01; the v1.1 successor answered 200 but returns
 * object IDs only — Cleveland Open Access carries full records in
 * one call and was wired instead; Met v1.1 is a documented
 * reserve), UK Police street crime (HTTP 200 + CORS * but a
 * ~1.8 MB payload for one month/point — heavy card, documented
 * reserve), DBLP publication search (HTTP 202 bot-wall HTML, no
 * CORS), Art Institute of Chicago search (connection failed),
 * Gutendex books (connection failed), WHO GHO indicators (HTTP 200
 * but no CORS header), RxNorm drugs (HTTP 200 + CORS * but ~37 KB
 * nested concept groups — documented reserve). Probed reserves
 * that answered cleanly but were not selected to keep the wave at
 * six: USGS water services instantaneous values (200 + CORS *),
 * Zippopotam postal lookup (200 + CORS *). Earlier-wave
 * exclusions stand and were NOT re-probed (OpenAlex / GDELT /
 * Semantic Scholar 429 hard stops; Sui JSON-RPC deprecated;
 * THORChain connection closed; REST Countries deprecated).
 *
 * Selection rule: official/keyless first, no duplication of a
 * capability already wired (Tiers 1-9, weather, FX, price chain,
 * earnings sources, globe layers, bridge quotes, RPC federation).
 * Privacy/identity fields are deliberately NOT parsed or carried:
 * Arweave git_hash and current block hash; UniProt sequence and
 * organism lineage; HN author handles, highlight markup and child
 * comment ids; Cleveland creator biographies, provenance,
 * creditline, inscriptions and image URLs.
 *
 * Cost classes are EXACT — never a blanket "FREE KEYLESS": all
 * six are FREE_WITH_LIMITS (fair-use limits apply by policy; no
 * rate-limit headers were returned at probe, so each exact limit
 * is UNKNOWN, not assumed unlimited).
 *
 * Truthfulness rules (platform law):
 * - Every value rides an Observation from governed(); source
 *   times/periods are carried in the value itself. Fallback is
 *   the governor: STALE-labelled last-known, or NO_DATA.
 * - UNKNOWN is never zero: a field the source did not report is
 *   null, never 0, never derived. (AlgoNode catchpoint counters
 *   answered literal 0 at probe — that reported zero is carried
 *   as reported; an absent field would be null.)
 * - Answered-but-empty (zero search hits) is a value, not null,
 *   so stale rows cannot persist past one TTL.
 * - Observation only: nothing here prepares, signs, or executes.
 *   HN points and citation-style counts are as reported — never
 *   a quality, safety, or investment verdict.
 */
import { governed, fetchJson, isRecord, num, type Observation } from './live-data-core';

export type Tier10CostClass = 'FREE_WITH_LIMITS';

export interface Tier10Provider {
  id: string;
  name: string;
  provider: string;
  endpoint: string;
  costClass: Tier10CostClass;
  credentialState: 'NONE_REQUIRED';
  probedAt: string;
  probeResult: string;
  ttlMs: number;
  /** Bot discovery lane this provider feeds (review only). */
  discoveryLane: 'CHAIN_OBSERVATION' | 'SCHOLARLY' | 'COMMUNITY_SIGNAL' | 'CULTURE' | 'SPACE';
}

export const TIER10_PROVIDERS: Tier10Provider[] = [
  {
    id: 'algorand-algonode-status',
    name: 'Algorand — node status (AlgoNode public API)',
    provider: 'AlgoNode public API (Algorand mainnet)',
    endpoint: 'https://mainnet-api.algonode.cloud/v2/status',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-14',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Answered last-round, last-version, next-version/next-version-round, time-since-last-round and catchpoint counters (literal zeros as reported). Node status only — no account or asset data is read.',
    ttlMs: 60_000,
    discoveryLane: 'CHAIN_OBSERVATION',
  },
  {
    id: 'arweave-network-info',
    name: 'Arweave — network info (arweave.net gateway)',
    provider: 'Arweave public gateway (arweave.net)',
    endpoint: 'https://arweave.net/info',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-14',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Answered network, height, peers, queue_length, version/release; git_hash and the current block hash are not carried.',
    ttlMs: 60_000,
    discoveryLane: 'CHAIN_OBSERVATION',
  },
  {
    id: 'uniprot-protein-search',
    name: 'UniProt — protein search (EBI)',
    provider: 'European Bioinformatics Institute (UniProtKB)',
    endpoint: 'https://rest.uniprot.org/uniprotkb/search?query={topic}&format=json&size=5&fields=accession,id,protein_name,organism_name,length',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-14',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Query "insulin" answered results with primaryAccession, uniProtkbId, entryType, organism scientific/common name and protein description; sequence and organism lineage are not carried. Catalogue metadata only, not medical advice.',
    ttlMs: 24 * 60 * 60_000,
    discoveryLane: 'SCHOLARLY',
  },
  {
    id: 'hackernews-algolia-search',
    name: 'Hacker News — story search (Algolia HN API)',
    provider: 'Algolia Hacker News Search API',
    endpoint: 'https://hn.algolia.com/api/v1/search?query={topic}&tags=story&hitsPerPage=5',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-14',
    probeResult:
      'HTTP 200, CORS reflected the request Origin (valid CORS for the browser fetch), no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Query "bitcoin" answered nbHits plus hits (title/points/num_comments/created_at/objectID); author handles, highlight markup and child comment ids are not carried. Points are as reported — never a quality or investment verdict.',
    ttlMs: 60 * 60_000,
    discoveryLane: 'COMMUNITY_SIGNAL',
  },
  {
    id: 'cleveland-museum-search',
    name: 'Cleveland Museum of Art — Open Access search',
    provider: 'Cleveland Museum of Art Open Access API',
    endpoint: 'https://openaccess-api.clevelandart.org/api/artworks/?q={topic}&limit=5',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-14',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Query "monet" answered info.total plus data rows (id/title/creation_date/department/technique/creator description); creator biographies, provenance, creditline, inscriptions and image URLs are not carried.',
    ttlMs: 24 * 60 * 60_000,
    discoveryLane: 'CULTURE',
  },
  {
    id: 'iss-position',
    name: 'ISS — live position (wheretheiss.at)',
    provider: 'wheretheiss.at satellite API',
    endpoint: 'https://api.wheretheiss.at/v1/satellites/25544',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-14',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Answered latitude/longitude/altitude/velocity/visibility/footprint with a Unix timestamp; solar lat/lon and daynum are not carried. Position is as reported at fetch time — a moving target, never a prediction.',
    ttlMs: 60_000,
    discoveryLane: 'SPACE',
  },
];

const provider = (id: string): Tier10Provider => {
  const p = TIER10_PROVIDERS.find((x) => x.id === id);
  if (!p) throw new Error(`unknown Tier 10 provider ${id}`);
  return p;
};

const str = (v: unknown): string | null => (typeof v === 'string' && v !== '' ? v : null);
const bool = (v: unknown): boolean | null => (typeof v === 'boolean' ? v : null);
/** Bounded free-text query: trimmed, 1..80 chars, else null. */
const cleanQuery = (q: string): string | null => {
  const t = q.trim().slice(0, 80);
  return t === '' ? null : t;
};

/* ---------------- Algorand node status (AlgoNode) ---------------- */

export interface AlgorandStatus {
  /** Latest round (block) as reported; null = UNKNOWN. */
  lastRound: number | null;
  lastVersion: string | null;
  nextVersion: string | null;
  nextVersionRound: number | null;
  nextVersionSupported: boolean | null;
  /** Nanoseconds since last round as reported; null = UNKNOWN. */
  timeSinceLastRoundNs: number | null;
  stoppedAtUnsupportedRound: boolean | null;
}

/** Pure parser. Catchpoint account/KV counters dropped. */
export function parseAlgorandStatus(raw: unknown): AlgorandStatus | null {
  if (!isRecord(raw) || !('last-round' in raw)) return null;
  return {
    lastRound: num(raw['last-round']),
    lastVersion: str(raw['last-version']),
    nextVersion: str(raw['next-version']),
    nextVersionRound: num(raw['next-version-round']),
    nextVersionSupported: bool(raw['next-version-supported']),
    timeSinceLastRoundNs: num(raw['time-since-last-round']),
    stoppedAtUnsupportedRound: bool(raw['stopped-at-unsupported-round']),
  };
}

export function fetchAlgorandStatus(): Promise<Observation<AlgorandStatus>> {
  const p = provider('algorand-algonode-status');
  return governed<AlgorandStatus>('crypto:algorand-status', p.ttlMs, ['AlgoNode public API', 'NO_DATA'], async () => {
    const raw = await fetchJson('https://mainnet-api.algonode.cloud/v2/status');
    const value = parseAlgorandStatus(raw);
    return value
      ? {
          value,
          source: 'AlgoNode public API',
          note: 'Algorand mainnet node status as the AlgoNode public API reports it at fetch time. Observation only; nothing is prepared, signed, or sent. Missing fields are UNKNOWN.',
        }
      : null;
  });
}

/* ---------------- Arweave network info ---------------- */

export interface ArweaveInfo {
  network: string | null;
  /** Block height as reported; null = UNKNOWN. */
  height: number | null;
  peers: number | null;
  queueLength: number | null;
  version: number | null;
  release: number | null;
}

/** Pure parser. git_hash / current block hash dropped. */
export function parseArweaveInfo(raw: unknown): ArweaveInfo | null {
  if (!isRecord(raw) || !('height' in raw)) return null;
  return {
    network: str(raw.network),
    height: num(raw.height),
    peers: num(raw.peers),
    queueLength: num(raw.queue_length),
    version: num(raw.version),
    release: num(raw.release),
  };
}

export function fetchArweaveInfo(): Promise<Observation<ArweaveInfo>> {
  const p = provider('arweave-network-info');
  return governed<ArweaveInfo>('crypto:arweave-info', p.ttlMs, ['Arweave public gateway', 'NO_DATA'], async () => {
    const raw = await fetchJson('https://arweave.net/info');
    const value = parseArweaveInfo(raw);
    return value
      ? {
          value,
          source: 'Arweave public gateway',
          note: 'Arweave network state as the public gateway reports it at fetch time. Observation only; git hash and block hash are not carried. Missing fields are UNKNOWN.',
        }
      : null;
  });
}

/* ---------------- UniProt protein search ---------------- */

export interface UniProtRow {
  accession: string | null;
  entryId: string | null;
  entryType: string | null;
  proteinName: string | null;
  organismScientific: string | null;
  organismCommon: string | null;
  /** Sequence length as reported; null = UNKNOWN. Sequence itself never carried. */
  sequenceLength: number | null;
}

export interface UniProtSearch {
  query: string;
  rows: UniProtRow[];
}

/** Pure parser. Sequence / lineage dropped. */
export function parseUniProtSearch(query: string, raw: unknown): UniProtSearch | null {
  if (!isRecord(raw) || !Array.isArray(raw.results)) return null;
  const rows: UniProtRow[] = [];
  for (const item of raw.results as unknown[]) {
    if (!isRecord(item) || rows.length >= 5) continue;
    const org = isRecord(item.organism) ? item.organism : {};
    const desc = isRecord(item.proteinDescription) ? item.proteinDescription : {};
    const rec = isRecord(desc.recommendedName) ? desc.recommendedName : {};
    const full = isRecord(rec.fullName) ? rec.fullName : {};
    const seq = isRecord(item.sequence) ? item.sequence : {};
    rows.push({
      accession: str(item.primaryAccession),
      entryId: str(item.uniProtkbId),
      entryType: str(item.entryType),
      proteinName: str(full.value),
      organismScientific: str(org.scientificName),
      organismCommon: str(org.commonName),
      sequenceLength: num(seq.length),
    });
  }
  return { query, rows };
}

export function fetchUniProtSearch(query = 'insulin'): Promise<Observation<UniProtSearch>> {
  const p = provider('uniprot-protein-search');
  const q = cleanQuery(query);
  return governed<UniProtSearch>(`science:uniprot:${(q ?? '').toLowerCase()}`, p.ttlMs, ['UniProtKB', 'NO_DATA'], async () => {
    if (!q) return null;
    const raw = await fetchJson(
      `https://rest.uniprot.org/uniprotkb/search?query=${encodeURIComponent(q)}&format=json&size=5&fields=accession,id,protein_name,organism_name,length`,
    );
    const value = parseUniProtSearch(q, raw);
    return value
      ? {
          value,
          source: 'UniProtKB',
          note: 'Protein records UniProtKB reports for the query — catalogue metadata only, not medical advice. Sequences and organism lineage are not carried. Missing fields are UNKNOWN.',
        }
      : null;
  });
}

/* ---------------- Hacker News story search (Algolia) ---------------- */

export interface HnStoryRow {
  objectId: string | null;
  title: string | null;
  /** Points as reported; null = UNKNOWN. Never a quality verdict. */
  points: number | null;
  numComments: number | null;
  createdAt: string | null;
}

export interface HnSearch {
  query: string;
  reportedTotal: number | null;
  rows: HnStoryRow[];
}

/** Pure parser. Author handles / highlight markup / children dropped. */
export function parseHnSearch(query: string, raw: unknown): HnSearch | null {
  if (!isRecord(raw) || !Array.isArray(raw.hits)) return null;
  const rows: HnStoryRow[] = [];
  for (const item of raw.hits as unknown[]) {
    if (!isRecord(item) || rows.length >= 5) continue;
    rows.push({
      objectId: str(item.objectID),
      title: str(item.title),
      points: num(item.points),
      numComments: num(item.num_comments),
      createdAt: str(item.created_at),
    });
  }
  return { query, reportedTotal: num(raw.nbHits), rows };
}

export function fetchHnSearch(query = 'bitcoin'): Promise<Observation<HnSearch>> {
  const p = provider('hackernews-algolia-search');
  const q = cleanQuery(query);
  return governed<HnSearch>(`community:hn:${(q ?? '').toLowerCase()}`, p.ttlMs, ['Algolia HN Search', 'NO_DATA'], async () => {
    if (!q) return null;
    const raw = await fetchJson(
      `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(q)}&tags=story&hitsPerPage=5`,
    );
    const value = parseHnSearch(q, raw);
    return value
      ? {
          value,
          source: 'Algolia HN Search',
          note: 'Hacker News stories the Algolia HN index reports for the query — community signal only, points as reported, never a quality or investment verdict. Author handles are not carried. Missing fields are UNKNOWN.',
        }
      : null;
  });
}

/* ---------------- Cleveland Museum Open Access search ---------------- */

export interface ClevelandRow {
  id: number | null;
  title: string | null;
  creationDate: string | null;
  department: string | null;
  technique: string | null;
  /** First creator description as reported; biography never carried. */
  creator: string | null;
}

export interface ClevelandSearch {
  query: string;
  reportedTotal: number | null;
  rows: ClevelandRow[];
}

/** Pure parser. Biographies/provenance/creditline/images dropped. */
export function parseClevelandSearch(query: string, raw: unknown): ClevelandSearch | null {
  if (!isRecord(raw) || !Array.isArray(raw.data)) return null;
  const info = isRecord(raw.info) ? raw.info : {};
  const rows: ClevelandRow[] = [];
  for (const item of raw.data as unknown[]) {
    if (!isRecord(item) || rows.length >= 5) continue;
    let creator: string | null = null;
    if (Array.isArray(item.creators)) {
      const first = (item.creators as unknown[]).find(isRecord);
      creator = first ? str(first.description) : null;
    }
    rows.push({
      id: num(item.id),
      title: str(item.title),
      creationDate: str(item.creation_date),
      department: str(item.department),
      technique: str(item.technique),
      creator,
    });
  }
  return { query, reportedTotal: num(info.total), rows };
}

export function fetchClevelandSearch(query = 'monet'): Promise<Observation<ClevelandSearch>> {
  const p = provider('cleveland-museum-search');
  const q = cleanQuery(query);
  return governed<ClevelandSearch>(`culture:cleveland:${(q ?? '').toLowerCase()}`, p.ttlMs, ['Cleveland Museum Open Access', 'NO_DATA'], async () => {
    if (!q) return null;
    const raw = await fetchJson(
      `https://openaccess-api.clevelandart.org/api/artworks/?q=${encodeURIComponent(q)}&limit=5`,
    );
    const value = parseClevelandSearch(q, raw);
    return value
      ? {
          value,
          source: 'Cleveland Museum Open Access',
          note: 'Artwork records the Cleveland Museum Open Access API reports for the query — catalogue metadata only. Creator biographies, provenance and image URLs are not carried. Missing fields are UNKNOWN.',
        }
      : null;
  });
}

/* ---------------- ISS position (wheretheiss.at) ---------------- */

export interface IssPosition {
  latitude: number | null;
  longitude: number | null;
  /** Altitude km as reported; null = UNKNOWN. */
  altitudeKm: number | null;
  /** Velocity km/h as reported; null = UNKNOWN. */
  velocityKmh: number | null;
  visibility: string | null;
  footprintKm: number | null;
  /** Unix seconds as reported; null = UNKNOWN. */
  timestamp: number | null;
}

/** Pure parser. Solar lat/lon + daynum dropped. */
export function parseIssPosition(raw: unknown): IssPosition | null {
  if (!isRecord(raw) || !('latitude' in raw)) return null;
  return {
    latitude: num(raw.latitude),
    longitude: num(raw.longitude),
    altitudeKm: num(raw.altitude),
    velocityKmh: num(raw.velocity),
    visibility: str(raw.visibility),
    footprintKm: num(raw.footprint),
    timestamp: num(raw.timestamp),
  };
}

export function fetchIssPosition(): Promise<Observation<IssPosition>> {
  const p = provider('iss-position');
  return governed<IssPosition>('space:iss-position', p.ttlMs, ['wheretheiss.at', 'NO_DATA'], async () => {
    const raw = await fetchJson('https://api.wheretheiss.at/v1/satellites/25544');
    const value = parseIssPosition(raw);
    return value
      ? {
          value,
          source: 'wheretheiss.at',
          note: 'ISS position as wheretheiss.at reports it at fetch time — a moving target, never a prediction. Missing fields are UNKNOWN.',
        }
      : null;
  });
}
