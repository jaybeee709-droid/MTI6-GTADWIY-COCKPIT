/* API Tier 9 (2026-12-13) — governed keyless fetchers, ninth wave:
 * NEAR mainnet status (FastNear public RPC), Cosmos Hub node info
 * (cosmos.directory REST), Europe PMC literature search, DataCite
 * DOI search, Cloudflare DNS-over-HTTPS (via the MTI6 gateway —
 * the upstream requires an application/dns-json Accept header the
 * browser fetchJson does not send, and the gateway validates the
 * hostname/type server-side against a fixed upstream), and
 * Verisign RDAP domain lookup (.com/.net only).
 *
 * Panel count discipline: tiers 1-8 = 48 governed keyless
 * providers; this wave makes 54. That panel count is NOT the
 * 89-provider registry / 81-wired count — different surfaces,
 * never conflated.
 *
 * Every endpoint below was LIVE-PROBED keyless from the build
 * environment on 2026-12-13 (with an Origin header, as a browser
 * sends) before any parser was written; all six answered HTTP 200
 * with CORS * (DataCite reflected the request Origin). A shape-
 * verification request confirmed the exact nested fields parsed
 * here (NEAR sync_info, Europe PMC lite results, DataCite
 * attributes, DoH Answer rows). RDAP answered 200 on first probe
 * and dropped the connection on the shape re-probe — recorded
 * honestly below; the parser is defensive and a failed fetch
 * reads NO_DATA / STALE, never invented.
 *
 * Probed and EXCLUDED / not selected this wave (never wired,
 * never claimed; a 429 is a hard stop for that provider — no
 * retry): Semantic Scholar paper search (HTTP 429 — hard stop,
 * not re-probed), Sui public fullnode JSON-RPC (HTTP 200 but
 * error -32601: JSON-RPC on public fullnodes deprecated, migrate
 * to gRPC/GraphQL — not wired), THORChain Midgard stats (both
 * ninerealms and thorchain.info hosts closed the connection
 * without response), NEAR rpc.mainnet.near.org (connection
 * closed; FastNear public RPC is the wired leg instead),
 * MusicBrainz artist search (HTTP 503), Library of Congress
 * search (HTTP 503), catalog.data.gov CKAN (HTTP 404),
 * REST Countries v3.1 (HTTP 200 with success:false — version
 * deprecated), PyPI package JSON (~193 KB payload) and crates.io
 * crate JSON (>300 KB) — heavy cards, documented reserves like
 * CityBikes in Tier 8, Open Brewery DB (HTTP 403), Balancer v3
 * GraphQL (timed out), Morpho GraphQL (HTTP 400 on the probed
 * query shape), iTunes Search (HTTP 200 + CORS * but a commercial
 * catalogue with its own terms — reserve, not wired). Earlier-
 * wave exclusions stand and were NOT re-probed: OpenAlex / GDELT
 * (429 hard stop, Tier 7), US Census ACS (Missing Key, Tier 7),
 * SEC company_tickers (403, Tier 8).
 *
 * Selection rule: official/keyless first, no duplication of a
 * capability already wired (Tiers 1-8, weather, FX, price chain,
 * earnings sources, globe layers — USGS quakes and Hyperliquid
 * already live elsewhere and are not duplicated here).
 * Privacy/identity fields are deliberately NOT parsed or carried:
 * NEAR validator/node public keys, node_key, rpc_addr, block
 * hashes and state root; Cosmos default_node_id, listen_addr,
 * moniker, git_commit and build_deps; Europe PMC author strings
 * and ISSN; DataCite creators/contributors/funding/geoLocations;
 * RDAP entities (registrant/registrar contacts) and links.
 *
 * Cost classes are EXACT — never a blanket "FREE KEYLESS": all
 * six are FREE_WITH_LIMITS (fair-use limits apply by policy; no
 * rate-limit headers were returned at probe, so each exact limit
 * is UNKNOWN, not assumed unlimited).
 *
 * Truthfulness rules (platform law):
 * - Every value rides an Observation from governed(); source
 *   times/periods are carried in the value itself. Fallback is
 *   the governor: STALE-labelled last-known, or NO_DATA. The DoH
 *   leg's chain is gateway -> NO_DATA (no direct-browser leg is
 *   claimed, because fetchJson cannot set the dns-json Accept).
 * - UNKNOWN is never zero: a field the source did not report is
 *   null, never 0, never derived.
 * - Answered-but-empty (zero search hits, no DNS answer) is a
 *   value, not null, so stale rows cannot persist past one TTL.
 * - Observation only: nothing here prepares, signs, or executes.
 *   A DNS/RDAP answer is identity evidence for bot discovery
 *   review — never verification, never a trust verdict.
 */
import { governed, fetchJson, isRecord, num, type Observation } from './live-data-core';

export type Tier9CostClass = 'FREE_WITH_LIMITS';

export interface Tier9Provider {
  id: string;
  name: string;
  provider: string;
  endpoint: string;
  costClass: Tier9CostClass;
  credentialState: 'NONE_REQUIRED';
  probedAt: string;
  probeResult: string;
  ttlMs: number;
  /** Bot discovery lane this provider feeds (review only). */
  discoveryLane: 'CHAIN_OBSERVATION' | 'SCHOLARLY' | 'DOMAIN_IDENTITY' | 'DNS_IDENTITY';
}

export const TIER9_PROVIDERS: Tier9Provider[] = [
  {
    id: 'near-mainnet-status',
    name: 'NEAR — mainnet status (FastNear public RPC)',
    provider: 'FastNear public RPC',
    endpoint: 'https://rpc.mainnet.fastnear.com/status',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Answered chain_id mainnet, protocol_version and sync_info latest_block_height/latest_block_time/syncing; validator/node keys, rpc_addr, block hashes and state root are not carried. rpc.mainnet.near.org closed the connection at probe and is not wired.',
    ttlMs: 60_000,
    discoveryLane: 'CHAIN_OBSERVATION',
  },
  {
    id: 'cosmos-hub-node-info',
    name: 'Cosmos Hub — node info (cosmos.directory REST)',
    provider: 'cosmos.directory public REST (Cosmos Hub)',
    endpoint: 'https://rest.cosmos.directory/cosmoshub/cosmos/base/tendermint/v1beta1/node_info',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Answered default_node_info network/version/protocol_version and application_version name/version (~29 KB payload, mostly build_deps — dropped); default_node_id, listen_addr, moniker, git_commit and build_deps are not carried. Node identity/version only — no height is claimed from this endpoint.',
    ttlMs: 6 * 60 * 60_000,
    discoveryLane: 'CHAIN_OBSERVATION',
  },
  {
    id: 'europepmc-search',
    name: 'Europe PMC — literature search (EBI)',
    provider: 'European Bioinformatics Institute (Europe PMC)',
    endpoint: 'https://www.ebi.ac.uk/europepmc/webservices/rest/search?query={topic}&format=json&pageSize=5&resultType=lite',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Topic "bitcoin" answered hitCount plus lite results (id/source/title/journalTitle/pubYear/citedByCount/isOpenAccess); author strings and ISSN are not carried. Citation counts are as reported — never a quality or safety verdict.',
    ttlMs: 24 * 60 * 60_000,
    discoveryLane: 'SCHOLARLY',
  },
  {
    id: 'datacite-dois',
    name: 'DataCite — DOI / dataset search',
    provider: 'DataCite REST API',
    endpoint: 'https://api.datacite.org/dois?query={topic}&page[size]=5',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS reflected the request Origin (valid CORS for the browser fetch), no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Query "bitcoin" answered meta.total plus data attributes (doi/titles/publisher/publicationYear/types/state); creators, contributors, funding and geoLocations are not carried. One shape re-probe answered HTTP 500 before the encoded-bracket form answered 200 — a failed fetch reads NO_DATA, never invented.',
    ttlMs: 24 * 60 * 60_000,
    discoveryLane: 'SCHOLARLY',
  },
  {
    id: 'cloudflare-doh',
    name: 'Cloudflare DNS-over-HTTPS — record lookup (via MTI6 gateway)',
    provider: 'Cloudflare 1.1.1.1 DNS-over-HTTPS, reached server-side via /api/mti6 dns.lookup',
    endpoint: 'https://cloudflare-dns.com/dns-query?name={hostname}&type={A|AAAA|CNAME|MX|TXT}',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). example.com type A answered Status 0 with Answer rows (name/type/TTL/data) and AD flag. The upstream answers HTTP 400 to a plain application/json Accept, so the browser never calls it directly: the gateway dns.lookup action sets application/dns-json server-side, validates hostname + record type, and calls the fixed upstream only. Until that gateway action is deployed the leg reads NO_DATA — never a direct-browser claim.',
    ttlMs: 5 * 60_000,
    discoveryLane: 'DNS_IDENTITY',
  },
  {
    id: 'rdap-verisign-domain',
    name: 'RDAP — .com/.net domain lookup (Verisign)',
    provider: 'Verisign RDAP service',
    endpoint: 'https://rdap.verisign.com/com/v1/domain/{domain}',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). example.com answered ldhName, status list, events (registration/expiration), nameserver ldhNames and secureDNS; entities (registrant/registrar contacts) and links are not carried. The shape re-probe dropped the connection — recorded honestly; a failed fetch reads NO_DATA/STALE. Only .com/.net are served by this leg; other TLDs read NO_DATA, never a guessed registry.',
    ttlMs: 24 * 60 * 60_000,
    discoveryLane: 'DOMAIN_IDENTITY',
  },
];

const provider = (id: string): Tier9Provider => {
  const p = TIER9_PROVIDERS.find((x) => x.id === id);
  if (!p) throw new Error(`unknown Tier 9 provider ${id}`);
  return p;
};

const str = (v: unknown): string | null => (typeof v === 'string' && v !== '' ? v : null);
const bool = (v: unknown): boolean | null => (typeof v === 'boolean' ? v : null);
/** Bounded free-text query: trimmed, 1..80 chars, else null. */
const cleanQuery = (q: string): string | null => {
  const t = q.trim().slice(0, 80);
  return t === '' ? null : t;
};
const strList = (v: unknown, cap: number): string[] =>
  Array.isArray(v) ? (v as unknown[]).filter((x): x is string => typeof x === 'string' && x !== '').slice(0, cap) : [];

/** Strict hostname: labels of letters/digits/hyphens, at least one
 * dot, no scheme/port/path. Anything else is refused before any
 * fetch — bot discovery input is never trusted as a URL. */
export function cleanHostname(raw: string): string | null {
  const h = raw.trim().toLowerCase().replace(/\.$/, '');
  if (h.length < 4 || h.length > 253 || !h.includes('.')) return null;
  if (!/^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/.test(h)) return null;
  if (!/\.[a-z]{2,}$/.test(h)) return null;
  return h;
}

/* ---------------- NEAR mainnet status ---------------- */

export interface NearStatus {
  chainId: string | null;
  protocolVersion: number | null;
  latestProtocolVersion: number | null;
  /** Latest block height as reported; null = UNKNOWN. */
  latestBlockHeight: number | null;
  latestBlockTime: string | null;
  syncing: boolean | null;
  epochStartHeight: number | null;
}

/** Pure parser. Keys/rpc_addr/hashes/state-root dropped. */
export function parseNearStatus(raw: unknown): NearStatus | null {
  if (!isRecord(raw) || !('chain_id' in raw)) return null;
  const sync = isRecord(raw.sync_info) ? raw.sync_info : {};
  return {
    chainId: str(raw.chain_id),
    protocolVersion: num(raw.protocol_version),
    latestProtocolVersion: num(raw.latest_protocol_version),
    latestBlockHeight: num(sync.latest_block_height),
    latestBlockTime: str(sync.latest_block_time),
    syncing: bool(sync.syncing),
    epochStartHeight: num(sync.epoch_start_height),
  };
}

export function fetchNearStatus(): Promise<Observation<NearStatus>> {
  const p = provider('near-mainnet-status');
  return governed<NearStatus>('crypto:near-status', p.ttlMs, ['FastNear public RPC', 'NO_DATA'], async () => {
    const raw = await fetchJson('https://rpc.mainnet.fastnear.com/status');
    const value = parseNearStatus(raw);
    return value
      ? {
          value,
          source: 'FastNear public RPC',
          note: 'NEAR mainnet status as the FastNear public RPC reports it at fetch time. Observation only; nothing is prepared, signed, or sent. Validator/node keys and hashes are not carried. Missing fields are UNKNOWN.',
        }
      : null;
  });
}

/* ---------------- Cosmos Hub node info ---------------- */

export interface CosmosNodeInfo {
  network: string | null;
  nodeVersion: string | null;
  /** CometBFT protocol version (p2p) as reported; null = UNKNOWN. */
  p2pProtocolVersion: string | null;
  appName: string | null;
  appVersion: string | null;
}

/** Pure parser. Node id/listen addr/moniker/git/build_deps dropped. */
export function parseCosmosNodeInfo(raw: unknown): CosmosNodeInfo | null {
  if (!isRecord(raw) || !isRecord(raw.default_node_info)) return null;
  const ni = raw.default_node_info;
  const proto = isRecord(ni.protocol_version) ? ni.protocol_version : {};
  const app = isRecord(raw.application_version) ? raw.application_version : {};
  return {
    network: str(ni.network),
    nodeVersion: str(ni.version),
    p2pProtocolVersion: str(proto.p2p),
    appName: str(app.name),
    appVersion: str(app.version),
  };
}

export function fetchCosmosNodeInfo(): Promise<Observation<CosmosNodeInfo>> {
  const p = provider('cosmos-hub-node-info');
  return governed<CosmosNodeInfo>('crypto:cosmos-node-info', p.ttlMs, ['cosmos.directory REST', 'NO_DATA'], async () => {
    const raw = await fetchJson(
      'https://rest.cosmos.directory/cosmoshub/cosmos/base/tendermint/v1beta1/node_info',
    );
    const value = parseCosmosNodeInfo(raw);
    return value
      ? {
          value,
          source: 'cosmos.directory REST',
          note: 'Cosmos Hub node identity/version as the cosmos.directory public REST endpoint reports it — no block height is claimed from this endpoint. Observation only; node id, listen address, moniker and build details are not carried. Missing fields are UNKNOWN.',
        }
      : null;
  });
}

/* ---------------- Europe PMC search ---------------- */

export interface EuropePmcRow {
  id: string | null;
  source: string | null;
  title: string | null;
  journalTitle: string | null;
  pubYear: string | null;
  /** Citations as reported; null = UNKNOWN. Never a quality verdict. */
  citedByCount: number | null;
  isOpenAccess: string | null;
}

export interface EuropePmcSearch {
  query: string;
  reportedTotal: number | null;
  rows: EuropePmcRow[];
}

/** Pure parser. Author strings / ISSN dropped. */
export function parseEuropePmcSearch(query: string, raw: unknown): EuropePmcSearch | null {
  if (!isRecord(raw) || !isRecord(raw.resultList) || !Array.isArray(raw.resultList.result)) return null;
  const rows: EuropePmcRow[] = [];
  for (const item of raw.resultList.result as unknown[]) {
    if (!isRecord(item) || rows.length >= 5) continue;
    rows.push({
      id: str(item.id),
      source: str(item.source),
      title: str(item.title),
      journalTitle: str(item.journalTitle),
      pubYear: str(item.pubYear),
      citedByCount: num(item.citedByCount),
      isOpenAccess: str(item.isOpenAccess),
    });
  }
  return { query, reportedTotal: num(raw.hitCount), rows };
}

export function fetchEuropePmcSearch(query = 'bitcoin'): Promise<Observation<EuropePmcSearch>> {
  const p = provider('europepmc-search');
  const q = cleanQuery(query);
  return governed<EuropePmcSearch>(`science:europepmc:${(q ?? '').toLowerCase()}`, p.ttlMs, ['Europe PMC', 'NO_DATA'], async () => {
    if (!q) return null;
    const raw = await fetchJson(
      `https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${encodeURIComponent(q)}&format=json&pageSize=5&resultType=lite`,
    );
    const value = parseEuropePmcSearch(q, raw);
    return value
      ? {
          value,
          source: 'Europe PMC',
          note: 'Literature records Europe PMC reports for the query — catalogue metadata only, not medical, safety, or investment advice. Author strings are not carried. Missing fields are UNKNOWN.',
        }
      : null;
  });
}

/* ---------------- DataCite DOI search ---------------- */

export interface DataCiteRow {
  doi: string | null;
  title: string | null;
  publisher: string | null;
  publicationYear: number | null;
  resourceType: string | null;
  state: string | null;
}

export interface DataCiteSearch {
  query: string;
  reportedTotal: number | null;
  rows: DataCiteRow[];
}

/** Pure parser. Creators/contributors/funding/geo dropped. */
export function parseDataCiteSearch(query: string, raw: unknown): DataCiteSearch | null {
  if (!isRecord(raw) || !Array.isArray(raw.data)) return null;
  const meta = isRecord(raw.meta) ? raw.meta : {};
  const rows: DataCiteRow[] = [];
  for (const item of raw.data as unknown[]) {
    if (!isRecord(item) || rows.length >= 5) continue;
    const a = isRecord(item.attributes) ? item.attributes : {};
    let title: string | null = null;
    if (Array.isArray(a.titles)) {
      const first = (a.titles as unknown[]).find(isRecord);
      title = first ? str(first.title) : null;
    }
    const types = isRecord(a.types) ? a.types : {};
    rows.push({
      doi: str(a.doi),
      title,
      publisher: str(a.publisher),
      publicationYear: num(a.publicationYear),
      resourceType: str(types.resourceTypeGeneral),
      state: str(a.state),
    });
  }
  return { query, reportedTotal: num(meta.total), rows };
}

export function fetchDataCiteSearch(query = 'bitcoin'): Promise<Observation<DataCiteSearch>> {
  const p = provider('datacite-dois');
  const q = cleanQuery(query);
  return governed<DataCiteSearch>(`science:datacite:${(q ?? '').toLowerCase()}`, p.ttlMs, ['DataCite', 'NO_DATA'], async () => {
    if (!q) return null;
    const raw = await fetchJson(
      `https://api.datacite.org/dois?query=${encodeURIComponent(q)}&page%5Bsize%5D=5`,
    );
    const value = parseDataCiteSearch(q, raw);
    return value
      ? {
          value,
          source: 'DataCite',
          note: 'DOI/dataset records DataCite reports for the query — registry metadata only, not verification of the underlying work. Creators and funding details are not carried. Missing fields are UNKNOWN.',
        }
      : null;
  });
}

/* ---------------- Cloudflare DoH via gateway ---------------- */

export const DNS_RECORD_TYPES = ['A', 'AAAA', 'CNAME', 'MX', 'TXT'] as const;
export type DnsRecordType = (typeof DNS_RECORD_TYPES)[number];

export interface DnsAnswerRow {
  name: string | null;
  /** Numeric DNS type code as reported; null = UNKNOWN. */
  typeCode: number | null;
  ttlSeconds: number | null;
  data: string | null;
}

export interface DnsLookup {
  hostname: string;
  recordType: DnsRecordType;
  /** DNS RCODE as reported (0 = NOERROR); null = UNKNOWN. */
  statusCode: number | null;
  /** Authenticated-data flag as reported; null = UNKNOWN. */
  authenticatedData: boolean | null;
  answers: DnsAnswerRow[];
}

/** Pure parser for the DoH JSON shape (also the gateway payload). */
export function parseDnsLookup(hostname: string, recordType: DnsRecordType, raw: unknown): DnsLookup | null {
  if (!isRecord(raw) || !('Status' in raw)) return null;
  const answers: DnsAnswerRow[] = [];
  if (Array.isArray(raw.Answer)) {
    for (const row of raw.Answer as unknown[]) {
      if (!isRecord(row) || answers.length >= 10) continue;
      answers.push({
        name: str(row.name),
        typeCode: num(row.type),
        ttlSeconds: num(row.TTL),
        data: str(row.data),
      });
    }
  }
  return {
    hostname,
    recordType,
    statusCode: num(raw.Status),
    authenticatedData: bool(raw.AD),
    answers,
  };
}

/** Gateway leg: POST /api/mti6 dns.lookup. The gateway validates
 * hostname/type and calls the fixed Cloudflare upstream with the
 * dns-json Accept server-side. No key exists on either side. If
 * the gateway action is not deployed yet, this reads NO_DATA. */
export function fetchDnsLookup(
  hostname = 'example.com',
  recordType: DnsRecordType = 'A',
): Promise<Observation<DnsLookup>> {
  const p = provider('cloudflare-doh');
  const host = cleanHostname(hostname);
  const type: DnsRecordType = (DNS_RECORD_TYPES as readonly string[]).includes(recordType) ? recordType : 'A';
  return governed<DnsLookup>(
    `dns:doh:${host ?? 'invalid'}:${type}`,
    p.ttlMs,
    ['MTI6 gateway dns.lookup → Cloudflare DoH', 'NO_DATA'],
    async () => {
      if (!host) return null;
      const res = await fetch('/api/mti6', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'dns.lookup', payload: { name: host, type } }),
      });
      const body: unknown = await res.json().catch(() => null);
      if (!res.ok || !isRecord(body) || body.ok !== true || !isRecord(body.data)) return null;
      const value = parseDnsLookup(host, type, body.data);
      return value
        ? {
            value,
            source: 'Cloudflare DoH via MTI6 gateway',
            note: 'DNS answer as Cloudflare DNS-over-HTTPS reports it through the MTI6 gateway — identity evidence for discovery review, never verification or a trust verdict. An answered-empty result means no records of that type were reported. Missing fields are UNKNOWN.',
          }
        : null;
    },
  );
}

/* ---------------- Verisign RDAP (.com/.net) ---------------- */

export interface RdapDomain {
  domain: string;
  ldhName: string | null;
  status: string[];
  registeredAt: string | null;
  expiresAt: string | null;
  lastChangedAt: string | null;
  nameservers: string[];
  /** DNSSEC delegation signed as reported; null = UNKNOWN. */
  dnssecSigned: boolean | null;
}

/** Pure parser. Entities/links/notices dropped. */
export function parseRdapDomain(domain: string, raw: unknown): RdapDomain | null {
  if (!isRecord(raw) || !('ldhName' in raw)) return null;
  const eventAt = (action: string): string | null => {
    if (!Array.isArray(raw.events)) return null;
    for (const e of raw.events as unknown[]) {
      if (isRecord(e) && e.eventAction === action) return str(e.eventDate);
    }
    return null;
  };
  const nameservers: string[] = [];
  if (Array.isArray(raw.nameservers)) {
    for (const ns of raw.nameservers as unknown[]) {
      if (!isRecord(ns) || nameservers.length >= 8) continue;
      const name = str(ns.ldhName);
      if (name) nameservers.push(name);
    }
  }
  const secure = isRecord(raw.secureDNS) ? raw.secureDNS : {};
  return {
    domain,
    ldhName: str(raw.ldhName),
    status: strList(raw.status, 8),
    registeredAt: eventAt('registration'),
    expiresAt: eventAt('expiration'),
    lastChangedAt: eventAt('last changed'),
    nameservers,
    dnssecSigned: bool(secure.delegationSigned),
  };
}

export function fetchRdapDomain(domain = 'example.com'): Promise<Observation<RdapDomain>> {
  const p = provider('rdap-verisign-domain');
  const host = cleanHostname(domain);
  const served = host !== null && /\.(com|net)$/.test(host);
  return governed<RdapDomain>(
    `domain:rdap:${host ?? 'invalid'}`,
    p.ttlMs,
    ['Verisign RDAP (.com/.net)', 'NO_DATA'],
    async () => {
      /* Only .com/.net are served by this leg. Any other TLD is
       * NOT_CONFIGURED for this provider and reads NO_DATA —
       * never a guessed registry endpoint. */
      if (!host || !served) return null;
      const tld = host.endsWith('.net') ? 'net' : 'com';
      const raw = await fetchJson(`https://rdap.verisign.com/${tld}/v1/domain/${encodeURIComponent(host)}`);
      const value = parseRdapDomain(host, raw);
      return value
        ? {
            value,
            source: 'Verisign RDAP',
            note: 'Domain registration record as Verisign RDAP reports it — identity evidence for discovery review, never verification or a trust verdict. Registrant/registrar contact entities are not carried. Missing fields are UNKNOWN.',
          }
        : null;
    },
  );
}
