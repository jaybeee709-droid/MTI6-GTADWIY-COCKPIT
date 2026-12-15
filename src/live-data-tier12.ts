/* API Tier 12 (2026-12-14) — governed keyless fetchers, twelfth
 * wave: TzKT Tezos head and MultiversX network stats (Tier 11
 * documented chain reserves), Pyth Hermes price-feed catalogue,
 * Deribit BTC index price, DOAJ open-access article search
 * (Tier 11 probe timed out; re-probed clean this wave), and MLB
 * teams catalogue (Tier 11 documented reserve).
 *
 * Panel count discipline: tiers 1-11 = 66 governed keyless
 * providers; this wave makes 72. That panel count is NOT the
 * 90-provider registry / 82-wired count — different surfaces,
 * never conflated.
 *
 * Every endpoint below was LIVE-PROBED keyless from the build
 * environment on 2026-12-14 (with an Origin header, as a browser
 * sends) before any parser was written; all six answered HTTP 200
 * with CORS (Pyth and Deribit reflected the request Origin, the
 * rest CORS *). A shape-verification request confirmed the exact
 * nested fields parsed here. None returned rate-limit headers at
 * probe, so each exact limit is UNKNOWN, not assumed unlimited.
 *
 * Probed and EXCLUDED / not selected this wave (never wired,
 * never claimed; a 429 is a hard stop for that provider — no
 * retry): USGS water instantaneous values (answered 200 + CORS *
 * on first probe, then the shape-verification request hit a
 * connect timeout — flaky across two probes, not wired,
 * documented; a timeout is not a 429 so a future wave may
 * re-probe), Met Museum collection search v1 (HTTP 410 retired
 * 2026-10-01 per the response body; the v1.1 IDs-only reserve
 * stands), Beaconcha.in epoch (HTTP 401 — now key-required,
 * excluded; no signups, no key fetching), CourtListener search
 * (HTTP 401 authentication required), data.gov CKAN package
 * search (HTTP 404, no CORS), Ensembl symbol lookup (probe timed
 * out). Probed reserves that answered cleanly but were not
 * selected to keep the wave at six: Stacks Hiro status (200 +
 * CORS *; chain slot carried by TzKT/MultiversX this wave),
 * ChEMBL molecule search (200 + CORS *, ~18 KB), MET Norway
 * location forecast (200 + CORS *; forecast capability already
 * wired via Open-Meteo surfaces), Kraken / Coinbase Exchange /
 * Jupiter / dYdX public market data (200 + CORS; exchange price
 * capability already wired in the price chain — Jupiter and
 * dYdX returned rate-limit headers, recorded here only),
 * Blockstream BTC tip height (200 + CORS *; mempool capability
 * already wired), RxNorm drugs (200 + CORS *, ~37 KB — Tier 10
 * reserve stands), ORCID search (200 + CORS * but returns person
 * identifiers — privacy, not carried). Earlier-wave exclusions
 * stand and were NOT re-probed (Launch Library 2 / OpenAlex /
 * GDELT / Semantic Scholar 429 hard stops; Koios / WHO GHO /
 * arXiv / DailyMed no CORS; Bluesky / Jolpica / Zenodo / IMF
 * blocked; ReliefWeb v1 410; Census / Beaconcha.in key-required;
 * CityBikes / UK Police heavy reserves; DexScreener /
 * GeckoTerminal / USGS earthquakes already wired outside the
 * tiers; Frankfurter FX and CoinPaprika already wired in the
 * price chain).
 *
 * Selection rule: official/keyless first, no duplication of a
 * capability already wired (Tiers 1-11, weather, FX, price
 * chain, earnings sources, globe layers, bridge quotes, RPC
 * federation). Privacy/identity/score fields are deliberately
 * NOT parsed or carried: TzKT block hash and quote prices (a
 * price is never smuggled through a chain-status card), Pyth
 * feed ids and schedule strings, DOAJ author names/affiliations
 * and identifiers, MLB venue/spring-league objects and API
 * links.
 *
 * Cost classes are EXACT — never a blanket "FREE KEYLESS": all
 * six are FREE_WITH_LIMITS with exact limits UNKNOWN from probe.
 *
 * Truthfulness rules (platform law):
 * - Every value rides an Observation from governed(); source
 *   times/periods are carried in the value itself. Fallback is
 *   the governor: STALE-labelled last-known, or NO_DATA.
 * - UNKNOWN is never zero: a field the source did not report is
 *   null, never 0, never derived. String-encoded numbers (DOAJ
 *   year, MLB firstYearOfPlay) parse only when strictly numeric,
 *   else null.
 * - Answered-but-empty (zero search hits) is a value, not null,
 *   so stale rows cannot persist past one TTL.
 * - Observation only: nothing here prepares, signs, or executes.
 *   The Deribit index price is as reported by that venue — never
 *   a valuation, quality, or investment verdict.
 */
import { governed, fetchJson, isRecord, num, type Observation } from './live-data-core';

export type Tier12CostClass = 'FREE_WITH_LIMITS';

export interface Tier12Provider {
  id: string;
  name: string;
  provider: string;
  endpoint: string;
  costClass: Tier12CostClass;
  credentialState: 'NONE_REQUIRED';
  probedAt: string;
  probeResult: string;
  ttlMs: number;
  /** Bot discovery lane this provider feeds (review only). */
  discoveryLane: 'CHAIN_OBSERVATION' | 'PRICE_ORACLE' | 'DERIVATIVES_INDEX' | 'RESEARCH' | 'SPORTS';
}

export const TIER12_PROVIDERS: Tier12Provider[] = [
  {
    id: 'tzkt-tezos-head',
    name: 'TzKT — Tezos head block',
    provider: 'TzKT indexer API (api.tzkt.io)',
    endpoint: 'https://api.tzkt.io/v1/head',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-14',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Answered chain, cycle, level, protocol, timestamp, voting epoch/period and synced flag; block hash and quote prices are not carried. Indexer head status only — no account or asset data is read.',
    ttlMs: 60_000,
    discoveryLane: 'CHAIN_OBSERVATION',
  },
  {
    id: 'multiversx-network-stats',
    name: 'MultiversX — network stats',
    provider: 'MultiversX public API (api.multiversx.com)',
    endpoint: 'https://api.multiversx.com/stats',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-14',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Answered shards, blocks, accounts, transactions, epoch and round counters. Network counters only — no account or asset data is read.',
    ttlMs: 60_000,
    discoveryLane: 'CHAIN_OBSERVATION',
  },
  {
    id: 'pyth-hermes-feed-catalogue',
    name: 'Pyth — Hermes price-feed catalogue',
    provider: 'Pyth Network Hermes API',
    endpoint: 'https://hermes.pyth.network/v2/price_feeds?query={topic}&asset_type=crypto',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-14',
    probeResult:
      'HTTP 200, CORS reflected the request Origin (valid CORS for the browser fetch), no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Query "BTC" answered feed rows (symbol/display_symbol/description/asset_type/quote_currency, market open flag); feed ids and schedule strings are not carried. Catalogue only — no price value is read here.',
    ttlMs: 60 * 60_000,
    discoveryLane: 'PRICE_ORACLE',
  },
  {
    id: 'deribit-btc-index',
    name: 'Deribit — BTC index price',
    provider: 'Deribit public API',
    endpoint: 'https://www.deribit.com/api/v2/public/get_index_price?index_name=btc_usd',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-14',
    probeResult:
      'HTTP 200, CORS reflected the request Origin (valid CORS for the browser fetch), no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Answered index_price and estimated_delivery_price with testnet flag. One venue index as reported — never a valuation or investment verdict.',
    ttlMs: 60_000,
    discoveryLane: 'DERIVATIVES_INDEX',
  },
  {
    id: 'doaj-article-search',
    name: 'DOAJ — open-access article search',
    provider: 'Directory of Open Access Journals API',
    endpoint: 'https://doaj.org/api/search/articles/{topic}?pageSize=5',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-14',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Tier 11 probe timed out; re-probed clean this wave. Query "bitcoin" answered total plus bibjson rows (title/year/journal title/publisher); author names, affiliations and identifiers are not carried. Catalogue metadata only, never a quality verdict.',
    ttlMs: 60 * 60_000,
    discoveryLane: 'RESEARCH',
  },
  {
    id: 'mlb-teams-catalogue',
    name: 'MLB — teams catalogue',
    provider: 'MLB Stats API (statsapi.mlb.com)',
    endpoint: 'https://statsapi.mlb.com/api/v1/teams?sportId=1',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-14',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Answered 30 team rows (name/abbreviation/location/league/division/firstYearOfPlay); venue and spring-league objects and API links are not carried. Catalogue only — no scores, standings, or person data is read.',
    ttlMs: 24 * 60 * 60_000,
    discoveryLane: 'SPORTS',
  },
];

const provider = (id: string): Tier12Provider => {
  const p = TIER12_PROVIDERS.find((x) => x.id === id);
  if (!p) throw new Error(`unknown Tier 12 provider ${id}`);
  return p;
};

const str = (v: unknown): string | null => (typeof v === 'string' && v !== '' ? v : null);
const bool = (v: unknown): boolean | null => (typeof v === 'boolean' ? v : null);
/** Strict string-number: only a plain numeric string parses, else null. */
const numStr = (v: unknown): number | null => {
  if (typeof v === 'number') return num(v);
  if (typeof v !== 'string' || !/^-?\d+(\.\d+)?$/.test(v.trim())) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};
/** Bounded free-text query: trimmed, 1..80 chars, else null. */
const cleanQuery = (q: string): string | null => {
  const t = q.trim().slice(0, 80);
  return t === '' ? null : t;
};

/* ---------------- TzKT Tezos head ---------------- */

export interface TezosHead {
  chain: string | null;
  cycle: number | null;
  level: number | null;
  protocol: string | null;
  timestamp: string | null;
  votingEpoch: number | null;
  votingPeriod: number | null;
  synced: boolean | null;
}

/** Pure parser. Block hash / quote prices dropped. */
export function parseTezosHead(raw: unknown): TezosHead | null {
  if (!isRecord(raw) || !('level' in raw)) return null;
  return {
    chain: str(raw.chain),
    cycle: num(raw.cycle),
    level: num(raw.level),
    protocol: str(raw.protocol),
    timestamp: str(raw.timestamp),
    votingEpoch: num(raw.votingEpoch),
    votingPeriod: num(raw.votingPeriod),
    synced: bool(raw.synced),
  };
}

export function fetchTezosHead(): Promise<Observation<TezosHead>> {
  const p = provider('tzkt-tezos-head');
  return governed<TezosHead>('crypto:tezos-head', p.ttlMs, ['TzKT', 'NO_DATA'], async () => {
    const raw = await fetchJson('https://api.tzkt.io/v1/head');
    const value = parseTezosHead(raw);
    return value
      ? {
          value,
          source: 'TzKT',
          note: 'Tezos head as the TzKT indexer reports it at fetch time. Observation only; block hash and quote prices are not carried. Missing fields are UNKNOWN.',
        }
      : null;
  });
}

/* ---------------- MultiversX network stats ---------------- */

export interface MultiversxStats {
  shards: number | null;
  blocks: number | null;
  accounts: number | null;
  transactions: number | null;
  epoch: number | null;
  roundsPassed: number | null;
  roundsPerEpoch: number | null;
}

/** Pure parser. Network counters only. */
export function parseMultiversxStats(raw: unknown): MultiversxStats | null {
  if (!isRecord(raw) || !('blocks' in raw)) return null;
  return {
    shards: num(raw.shards),
    blocks: num(raw.blocks),
    accounts: num(raw.accounts),
    transactions: num(raw.transactions),
    epoch: num(raw.epoch),
    roundsPassed: num(raw.roundsPassed),
    roundsPerEpoch: num(raw.roundsPerEpoch),
  };
}

export function fetchMultiversxStats(): Promise<Observation<MultiversxStats>> {
  const p = provider('multiversx-network-stats');
  return governed<MultiversxStats>('crypto:multiversx-stats', p.ttlMs, ['MultiversX public API', 'NO_DATA'], async () => {
    const raw = await fetchJson('https://api.multiversx.com/stats');
    const value = parseMultiversxStats(raw);
    return value
      ? {
          value,
          source: 'MultiversX public API',
          note: 'MultiversX network counters as the public API reports them at fetch time. Observation only. Missing fields are UNKNOWN.',
        }
      : null;
  });
}

/* ---------------- Pyth Hermes feed catalogue ---------------- */

export interface PythFeedRow {
  symbol: string | null;
  displaySymbol: string | null;
  description: string | null;
  assetType: string | null;
  quoteCurrency: string | null;
  marketOpen: boolean | null;
}

export interface PythFeedCatalogue {
  query: string;
  rows: PythFeedRow[];
}

/** Pure parser. Feed ids / schedule strings dropped. */
export function parsePythFeedCatalogue(query: string, raw: unknown): PythFeedCatalogue | null {
  if (!Array.isArray(raw)) return null;
  const rows: PythFeedRow[] = [];
  for (const item of raw as unknown[]) {
    if (!isRecord(item) || rows.length >= 5) continue;
    const attrs = isRecord(item.attributes) ? item.attributes : {};
    const hours = isRecord(item.market_hours) ? item.market_hours : {};
    rows.push({
      symbol: str(attrs.symbol),
      displaySymbol: str(attrs.display_symbol),
      description: str(attrs.description),
      assetType: str(attrs.asset_type),
      quoteCurrency: str(attrs.quote_currency),
      marketOpen: bool(hours.is_open),
    });
  }
  return { query, rows };
}

export function fetchPythFeedCatalogue(query = 'BTC'): Promise<Observation<PythFeedCatalogue>> {
  const p = provider('pyth-hermes-feed-catalogue');
  const q = cleanQuery(query);
  return governed<PythFeedCatalogue>(`oracle:pyth-feeds:${(q ?? '').toLowerCase()}`, p.ttlMs, ['Pyth Hermes', 'NO_DATA'], async () => {
    if (!q) return null;
    const raw = await fetchJson(
      `https://hermes.pyth.network/v2/price_feeds?query=${encodeURIComponent(q)}&asset_type=crypto`,
    );
    const value = parsePythFeedCatalogue(q, raw);
    return value
      ? {
          value,
          source: 'Pyth Hermes',
          note: 'Price feeds the Pyth Hermes catalogue reports for the query — catalogue metadata only, no price value read here. Feed ids are not carried. Missing fields are UNKNOWN.',
        }
      : null;
  });
}

/* ---------------- Deribit BTC index ---------------- */

export interface DeribitIndex {
  indexName: string;
  /** Index price as reported by Deribit; null = UNKNOWN. */
  indexPrice: number | null;
  estimatedDeliveryPrice: number | null;
  testnet: boolean | null;
}

/** Pure parser. Venue index only — never a valuation verdict. */
export function parseDeribitIndex(indexName: string, raw: unknown): DeribitIndex | null {
  if (!isRecord(raw) || !isRecord(raw.result)) return null;
  return {
    indexName,
    indexPrice: num(raw.result.index_price),
    estimatedDeliveryPrice: num(raw.result.estimated_delivery_price),
    testnet: bool(raw.testnet),
  };
}

export function fetchDeribitIndex(): Promise<Observation<DeribitIndex>> {
  const p = provider('deribit-btc-index');
  return governed<DeribitIndex>('derivatives:deribit-btc-index', p.ttlMs, ['Deribit public API', 'NO_DATA'], async () => {
    const raw = await fetchJson(
      'https://www.deribit.com/api/v2/public/get_index_price?index_name=btc_usd',
    );
    const value = parseDeribitIndex('btc_usd', raw);
    return value
      ? {
          value,
          source: 'Deribit public API',
          note: 'BTC index price as Deribit reports it at fetch time — one venue index, never a valuation or investment verdict. Missing fields are UNKNOWN.',
        }
      : null;
  });
}

/* ---------------- DOAJ article search ---------------- */

export interface DoajArticleRow {
  title: string | null;
  year: number | null;
  journalTitle: string | null;
  publisher: string | null;
}

export interface DoajArticleSearch {
  query: string;
  reportedTotal: number | null;
  rows: DoajArticleRow[];
}

/** Pure parser. Author names/affiliations/identifiers dropped. */
export function parseDoajArticleSearch(query: string, raw: unknown): DoajArticleSearch | null {
  if (!isRecord(raw) || !Array.isArray(raw.results)) return null;
  const rows: DoajArticleRow[] = [];
  for (const item of raw.results as unknown[]) {
    if (!isRecord(item) || rows.length >= 5) continue;
    const bib = isRecord(item.bibjson) ? item.bibjson : {};
    const journal = isRecord(bib.journal) ? bib.journal : {};
    rows.push({
      title: str(bib.title),
      year: numStr(bib.year),
      journalTitle: str(journal.title),
      publisher: str(journal.publisher),
    });
  }
  return { query, reportedTotal: num(raw.total), rows };
}

export function fetchDoajArticleSearch(query = 'bitcoin'): Promise<Observation<DoajArticleSearch>> {
  const p = provider('doaj-article-search');
  const q = cleanQuery(query);
  return governed<DoajArticleSearch>(`research:doaj:${(q ?? '').toLowerCase()}`, p.ttlMs, ['DOAJ', 'NO_DATA'], async () => {
    if (!q) return null;
    const raw = await fetchJson(
      `https://doaj.org/api/search/articles/${encodeURIComponent(q)}?pageSize=5`,
    );
    const value = parseDoajArticleSearch(q, raw);
    return value
      ? {
          value,
          source: 'DOAJ',
          note: 'Open-access articles the DOAJ index reports for the query — catalogue metadata only, never a quality verdict. Author details are not carried. Missing fields are UNKNOWN.',
        }
      : null;
  });
}

/* ---------------- MLB teams catalogue ---------------- */

export interface MlbTeamRow {
  name: string | null;
  abbreviation: string | null;
  locationName: string | null;
  leagueName: string | null;
  divisionName: string | null;
  firstYearOfPlay: number | null;
}

export interface MlbTeams {
  reportedCount: number | null;
  rows: MlbTeamRow[];
}

/** Pure parser. Venue/spring-league objects and API links dropped. */
export function parseMlbTeams(raw: unknown): MlbTeams | null {
  if (!isRecord(raw) || !Array.isArray(raw.teams)) return null;
  const rows: MlbTeamRow[] = [];
  for (const item of raw.teams as unknown[]) {
    if (!isRecord(item) || rows.length >= 5) continue;
    const league = isRecord(item.league) ? item.league : {};
    const division = isRecord(item.division) ? item.division : {};
    rows.push({
      name: str(item.name),
      abbreviation: str(item.abbreviation),
      locationName: str(item.locationName),
      leagueName: str(league.name),
      divisionName: str(division.name),
      firstYearOfPlay: numStr(item.firstYearOfPlay),
    });
  }
  return { reportedCount: (raw.teams as unknown[]).length, rows };
}

export function fetchMlbTeams(): Promise<Observation<MlbTeams>> {
  const p = provider('mlb-teams-catalogue');
  return governed<MlbTeams>('sports:mlb-teams', p.ttlMs, ['MLB Stats API', 'NO_DATA'], async () => {
    const raw = await fetchJson('https://statsapi.mlb.com/api/v1/teams?sportId=1');
    const value = parseMlbTeams(raw);
    return value
      ? {
          value,
          source: 'MLB Stats API',
          note: 'MLB teams catalogue as the Stats API reports it — catalogue only, no scores or standings read. Missing fields are UNKNOWN.',
        }
      : null;
  });
}
