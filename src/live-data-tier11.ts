/* API Tier 11 (2026-12-14) — governed keyless fetchers, eleventh
 * wave: Zippopotam postal lookup (Tier 10 documented reserve),
 * GitHub repository search (unauthenticated), Hugging Face model
 * search, Mastodon trending tags (mastodon.social), RainViewer
 * radar frame index, and Kaspa blockDAG info (api.kaspa.org).
 *
 * Panel count discipline: tiers 1-10 = 60 governed keyless
 * providers; this wave makes 66. That panel count is NOT the
 * 89-provider registry / 81-wired count — different surfaces,
 * never conflated.
 *
 * Every endpoint below was LIVE-PROBED keyless from the build
 * environment on 2026-12-14 (with an Origin header, as a browser
 * sends) before any parser was written; all six answered HTTP 200
 * with CORS (Hugging Face reflected the request Origin, the rest
 * CORS *). A shape-verification request confirmed the exact
 * nested fields parsed here. GitHub and Mastodon returned
 * rate-limit headers at probe (GitHub search: limit 10 per
 * minute unauthenticated; Mastodon: limit 300, window not stated
 * in headers) — those exact limits are recorded, not UNKNOWN.
 *
 * Probed and EXCLUDED / not selected this wave (never wired,
 * never claimed; a 429 is a hard stop for that provider — no
 * retry): USGS water instantaneous values (Tier 10 clean reserve;
 * this wave the connection timed out — not wired, documented,
 * a timeout is not a 429 so a future wave may re-probe), Bluesky
 * post search (HTTP 403, no CORS), Library of Congress search
 * (HTTP 503 HTML), Jolpica F1 standings (HTTP 403, no CORS),
 * ReliefWeb reports v1 (HTTP 410 retired), Zenodo records
 * (HTTP 403, no CORS), arXiv query (HTTP 200 XML but NO CORS
 * header — a browser fetch cannot read it), DailyMed drug names
 * (HTTP 200 but no CORS), DOAJ article search (probe timed
 * out), Census ACS (HTTP 200 "Missing Key" page — now
 * key-required, excluded; no signups, no key fetching), IMF
 * DataMapper (HTTP 403 Access Denied, no CORS), CityBikes
 * single network (HTTP 200 + CORS * but ~1.3 MB station list —
 * heavy card, documented reserve). Probed reserves that
 * answered cleanly but were not selected to keep the wave at
 * six: Met Museum v1.1 search (200 + CORS *, object IDs only),
 * V&A Museum search (200 + CORS *; museum-search capability
 * already wired via Cleveland in Tier 10), MLB teams (200 +
 * CORS *, ~23 KB), ChEMBL molecule search (200 + CORS *,
 * ~27 KB), RxNorm drugs (200 + CORS *, ~37 KB nested concept
 * groups — Tier 10 reserve stands), TzKT Tezos head, Stacks
 * Hiro info, MultiversX stats (all 200 + CORS * chain status;
 * Kaspa carried the chain slot this wave). Earlier-wave
 * exclusions stand and were NOT re-probed (Launch Library 2 /
 * OpenAlex / GDELT / Semantic Scholar 429 hard stops; Koios /
 * WHO GHO no CORS; UK Police heavy reserve; DBLP bot wall;
 * Art Institute / Gutendex connection failures; Sui JSON-RPC
 * deprecated; THORChain connection closed; REST Countries
 * deprecated; DexScreener / GeckoTerminal / USGS earthquakes
 * already wired outside the tiers).
 *
 * Selection rule: official/keyless first, no duplication of a
 * capability already wired (Tiers 1-10, weather, FX, price
 * chain, earnings sources, globe layers, bridge quotes, RPC
 * federation). Privacy/identity/score fields are deliberately
 * NOT parsed or carried: GitHub owner objects, avatar and API
 * URLs; Hugging Face internal _id, tag lists and trendingScore
 * (a source score is never carried — no scores law); Mastodon
 * tag URLs; RainViewer tile host and frame paths; Kaspa tip /
 * virtual-parent / pruning-point / sink hashes (count only).
 *
 * Cost classes are EXACT — never a blanket "FREE KEYLESS": all
 * six are FREE_WITH_LIMITS. GitHub's exact unauthenticated
 * search limit (10/minute) and Mastodon's header limit (300,
 * window UNKNOWN) were returned at probe; the other four
 * returned no rate-limit headers, so each exact limit is
 * UNKNOWN, not assumed unlimited.
 *
 * Truthfulness rules (platform law):
 * - Every value rides an Observation from governed(); source
 *   times/periods are carried in the value itself. Fallback is
 *   the governor: STALE-labelled last-known, or NO_DATA.
 * - UNKNOWN is never zero: a field the source did not report is
 *   null, never 0, never derived. String-encoded numbers
 *   (Zippopotam coordinates, Mastodon history counts, Kaspa
 *   counters) parse only when strictly numeric, else null.
 * - Answered-but-empty (zero search hits) is a value, not null,
 *   so stale rows cannot persist past one TTL.
 * - Observation only: nothing here prepares, signs, or executes.
 *   Stars, likes, downloads and tag uses are as reported —
 *   never a quality, safety, or investment verdict.
 */
import { governed, fetchJson, isRecord, num, type Observation } from './live-data-core';

export type Tier11CostClass = 'FREE_WITH_LIMITS';

export interface Tier11Provider {
  id: string;
  name: string;
  provider: string;
  endpoint: string;
  costClass: Tier11CostClass;
  credentialState: 'NONE_REQUIRED';
  probedAt: string;
  probeResult: string;
  ttlMs: number;
  /** Bot discovery lane this provider feeds (review only). */
  discoveryLane: 'GEO' | 'DEV' | 'AI_MODELS' | 'COMMUNITY_SIGNAL' | 'WEATHER_RADAR' | 'CHAIN_OBSERVATION';
}

export const TIER11_PROVIDERS: Tier11Provider[] = [
  {
    id: 'zippopotam-postal-lookup',
    name: 'Zippopotam — postal code lookup',
    provider: 'Zippopotam.us postal API',
    endpoint: 'https://api.zippopotam.us/{country}/{postal}',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-14',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). US 90210 answered country, post code and places (place name, state, latitude/longitude as strings). Place catalogue only — no address or person data is read.',
    ttlMs: 24 * 60 * 60_000,
    discoveryLane: 'GEO',
  },
  {
    id: 'github-repo-search',
    name: 'GitHub — repository search (unauthenticated)',
    provider: 'GitHub REST API (search)',
    endpoint: 'https://api.github.com/search/repositories?q={topic}&per_page=5',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-14',
    probeResult:
      'HTTP 200, CORS *, rate-limit headers returned: x-ratelimit-limit 10 (unauthenticated search requests per minute, exact limit as reported). Query "bitcoin" answered total_count plus items (full_name/description/language/stars/forks/pushed_at); owner objects, avatar and API URLs are not carried. Stars are as reported — never a quality or investment verdict.',
    ttlMs: 60 * 60_000,
    discoveryLane: 'DEV',
  },
  {
    id: 'huggingface-model-search',
    name: 'Hugging Face — model search',
    provider: 'Hugging Face Hub API',
    endpoint: 'https://huggingface.co/api/models?search={topic}&limit=5',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-14',
    probeResult:
      'HTTP 200, CORS reflected the request Origin (valid CORS for the browser fetch), no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Query "llama" answered model rows (id/pipeline_tag/library_name/likes/downloads/createdAt); internal _id, tag lists and trendingScore are not carried — a source score is never carried. Likes/downloads as reported, never a quality verdict.',
    ttlMs: 60 * 60_000,
    discoveryLane: 'AI_MODELS',
  },
  {
    id: 'mastodon-trending-tags',
    name: 'Mastodon — trending tags (mastodon.social)',
    provider: 'Mastodon API (mastodon.social instance)',
    endpoint: 'https://mastodon.social/api/v1/trends/tags?limit=5',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-14',
    probeResult:
      'HTTP 200, CORS *, rate-limit headers returned: x-ratelimit-limit 300 (window not stated in headers, exact window UNKNOWN). Answered tag rows (name plus 7-day history of accounts/uses as strings); tag URLs are not carried. One instance only — never a whole-network claim. Uses are as reported, never a quality verdict.',
    ttlMs: 60 * 60_000,
    discoveryLane: 'COMMUNITY_SIGNAL',
  },
  {
    id: 'rainviewer-radar-frames',
    name: 'RainViewer — radar frame index',
    provider: 'RainViewer public weather-maps API',
    endpoint: 'https://api.rainviewer.com/public/weather-maps.json',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-14',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Answered version, generated time, radar past/nowcast frame lists and satellite infrared list; tile host and frame paths are not carried — frame counts and times only, no tiles fetched, no weather claim at any point.',
    ttlMs: 10 * 60_000,
    discoveryLane: 'WEATHER_RADAR',
  },
  {
    id: 'kaspa-blockdag-info',
    name: 'Kaspa — blockDAG info (api.kaspa.org)',
    provider: 'Kaspa public API (api.kaspa.org)',
    endpoint: 'https://api.kaspa.org/info/blockdag',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-14',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Answered networkName, blockCount/headerCount/virtualDaaScore as strings, difficulty and pastMedianTime; tip, virtual-parent, pruning-point and sink hashes are not carried (tip count only). Node status only — no account or asset data is read.',
    ttlMs: 60_000,
    discoveryLane: 'CHAIN_OBSERVATION',
  },
];

const provider = (id: string): Tier11Provider => {
  const p = TIER11_PROVIDERS.find((x) => x.id === id);
  if (!p) throw new Error(`unknown Tier 11 provider ${id}`);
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

/* ---------------- Zippopotam postal lookup ---------------- */

export interface PostalPlace {
  placeName: string | null;
  state: string | null;
  stateAbbreviation: string | null;
  latitude: number | null;
  longitude: number | null;
}

export interface PostalLookup {
  country: string | null;
  countryAbbreviation: string | null;
  postCode: string | null;
  places: PostalPlace[];
}

/** Pure parser. Coordinates arrive as strings; strict parse only. */
export function parsePostalLookup(raw: unknown): PostalLookup | null {
  if (!isRecord(raw) || !Array.isArray(raw.places)) return null;
  const places: PostalPlace[] = [];
  for (const item of raw.places as unknown[]) {
    if (!isRecord(item) || places.length >= 5) continue;
    places.push({
      placeName: str(item['place name']),
      state: str(item.state),
      stateAbbreviation: str(item['state abbreviation']),
      latitude: numStr(item.latitude),
      longitude: numStr(item.longitude),
    });
  }
  return {
    country: str(raw.country),
    countryAbbreviation: str(raw['country abbreviation']),
    postCode: str(raw['post code']),
    places,
  };
}

export function fetchPostalLookup(country = 'us', postal = '90210'): Promise<Observation<PostalLookup>> {
  const p = provider('zippopotam-postal-lookup');
  const cc = /^[a-z]{2}$/i.test(country.trim()) ? country.trim().toLowerCase() : null;
  const pc = cleanQuery(postal);
  return governed<PostalLookup>(`geo:postal:${cc ?? ''}:${(pc ?? '').toLowerCase()}`, p.ttlMs, ['Zippopotam', 'NO_DATA'], async () => {
    if (!cc || !pc) return null;
    const raw = await fetchJson(`https://api.zippopotam.us/${cc}/${encodeURIComponent(pc)}`);
    const value = parsePostalLookup(raw);
    return value
      ? {
          value,
          source: 'Zippopotam',
          note: 'Places Zippopotam reports for the postal code — place catalogue only, not a verified address. Missing fields are UNKNOWN.',
        }
      : null;
  });
}

/* ---------------- GitHub repository search ---------------- */

export interface GithubRepoRow {
  fullName: string | null;
  description: string | null;
  language: string | null;
  /** Stars as reported; null = UNKNOWN. Never a quality verdict. */
  stars: number | null;
  forks: number | null;
  pushedAt: string | null;
}

export interface GithubRepoSearch {
  query: string;
  reportedTotal: number | null;
  incompleteResults: boolean | null;
  rows: GithubRepoRow[];
}

/** Pure parser. Owner objects / avatar / API URLs dropped. */
export function parseGithubRepoSearch(query: string, raw: unknown): GithubRepoSearch | null {
  if (!isRecord(raw) || !Array.isArray(raw.items)) return null;
  const rows: GithubRepoRow[] = [];
  for (const item of raw.items as unknown[]) {
    if (!isRecord(item) || rows.length >= 5) continue;
    rows.push({
      fullName: str(item.full_name),
      description: str(item.description),
      language: str(item.language),
      stars: num(item.stargazers_count),
      forks: num(item.forks_count),
      pushedAt: str(item.pushed_at),
    });
  }
  return { query, reportedTotal: num(raw.total_count), incompleteResults: bool(raw.incomplete_results), rows };
}

export function fetchGithubRepoSearch(query = 'bitcoin'): Promise<Observation<GithubRepoSearch>> {
  const p = provider('github-repo-search');
  const q = cleanQuery(query);
  return governed<GithubRepoSearch>(`dev:github:${(q ?? '').toLowerCase()}`, p.ttlMs, ['GitHub Search', 'NO_DATA'], async () => {
    if (!q) return null;
    const raw = await fetchJson(
      `https://api.github.com/search/repositories?q=${encodeURIComponent(q)}&per_page=5`,
    );
    const value = parseGithubRepoSearch(q, raw);
    return value
      ? {
          value,
          source: 'GitHub Search',
          note: 'Repositories the GitHub search index reports for the query — catalogue metadata only, stars as reported, never a quality or investment verdict. Owner details are not carried. Missing fields are UNKNOWN.',
        }
      : null;
  });
}

/* ---------------- Hugging Face model search ---------------- */

export interface HfModelRow {
  modelId: string | null;
  pipelineTag: string | null;
  libraryName: string | null;
  /** Likes as reported; null = UNKNOWN. Never a quality verdict. */
  likes: number | null;
  downloads: number | null;
  createdAt: string | null;
}

export interface HfModelSearch {
  query: string;
  rows: HfModelRow[];
}

/** Pure parser. Internal _id / tags / trendingScore dropped. */
export function parseHfModelSearch(query: string, raw: unknown): HfModelSearch | null {
  if (!Array.isArray(raw)) return null;
  const rows: HfModelRow[] = [];
  for (const item of raw as unknown[]) {
    if (!isRecord(item) || rows.length >= 5) continue;
    rows.push({
      modelId: str(item.id) ?? str(item.modelId),
      pipelineTag: str(item.pipeline_tag),
      libraryName: str(item.library_name),
      likes: num(item.likes),
      downloads: num(item.downloads),
      createdAt: str(item.createdAt),
    });
  }
  return { query, rows };
}

export function fetchHfModelSearch(query = 'llama'): Promise<Observation<HfModelSearch>> {
  const p = provider('huggingface-model-search');
  const q = cleanQuery(query);
  return governed<HfModelSearch>(`ai:hf-models:${(q ?? '').toLowerCase()}`, p.ttlMs, ['Hugging Face Hub', 'NO_DATA'], async () => {
    if (!q) return null;
    const raw = await fetchJson(
      `https://huggingface.co/api/models?search=${encodeURIComponent(q)}&limit=5`,
    );
    const value = parseHfModelSearch(q, raw);
    return value
      ? {
          value,
          source: 'Hugging Face Hub',
          note: 'Models the Hugging Face Hub reports for the query — catalogue metadata only, likes/downloads as reported, never a quality verdict. Trending scores and tag lists are not carried. Missing fields are UNKNOWN.',
        }
      : null;
  });
}

/* ---------------- Mastodon trending tags ---------------- */

export interface MastodonTagRow {
  name: string | null;
  /** Latest history day (Unix seconds, string-encoded); null = UNKNOWN. */
  latestDay: number | null;
  latestAccounts: number | null;
  latestUses: number | null;
  /** Sum of reported daily uses in the history window; null if none reported. */
  windowUses: number | null;
}

export interface MastodonTrends {
  rows: MastodonTagRow[];
}

/** Pure parser. Tag URLs dropped; history counts strict-parsed. */
export function parseMastodonTrends(raw: unknown): MastodonTrends | null {
  if (!Array.isArray(raw)) return null;
  const rows: MastodonTagRow[] = [];
  for (const item of raw as unknown[]) {
    if (!isRecord(item) || rows.length >= 5) continue;
    let latestDay: number | null = null;
    let latestAccounts: number | null = null;
    let latestUses: number | null = null;
    let windowUses: number | null = null;
    if (Array.isArray(item.history)) {
      for (const h of item.history as unknown[]) {
        if (!isRecord(h)) continue;
        const uses = numStr(h.uses);
        if (uses !== null) windowUses = (windowUses ?? 0) + uses;
        if (latestDay === null) {
          latestDay = numStr(h.day);
          latestAccounts = numStr(h.accounts);
          latestUses = uses;
        }
      }
    }
    rows.push({ name: str(item.name), latestDay, latestAccounts, latestUses, windowUses });
  }
  return { rows };
}

export function fetchMastodonTrends(): Promise<Observation<MastodonTrends>> {
  const p = provider('mastodon-trending-tags');
  return governed<MastodonTrends>('community:mastodon-trends', p.ttlMs, ['Mastodon (mastodon.social)', 'NO_DATA'], async () => {
    const raw = await fetchJson('https://mastodon.social/api/v1/trends/tags?limit=5');
    const value = parseMastodonTrends(raw);
    return value
      ? {
          value,
          source: 'Mastodon (mastodon.social)',
          note: 'Trending tags on the mastodon.social instance only — community signal, uses as reported, never a whole-network claim or quality verdict. Missing fields are UNKNOWN.',
        }
      : null;
  });
}

/* ---------------- RainViewer radar frame index ---------------- */

export interface RainViewerFrames {
  version: string | null;
  /** Index generation time (Unix seconds); null = UNKNOWN. */
  generated: number | null;
  pastFrameCount: number | null;
  /** Latest past frame time (Unix seconds); null = UNKNOWN. */
  latestPastTime: number | null;
  nowcastFrameCount: number | null;
  infraredFrameCount: number | null;
}

/** Pure parser. Tile host / frame paths dropped — counts/times only. */
export function parseRainViewerFrames(raw: unknown): RainViewerFrames | null {
  if (!isRecord(raw) || !isRecord(raw.radar)) return null;
  const radar = raw.radar;
  const past = Array.isArray(radar.past) ? (radar.past as unknown[]) : null;
  const nowcast = Array.isArray(radar.nowcast) ? (radar.nowcast as unknown[]) : null;
  const satellite = isRecord(raw.satellite) ? raw.satellite : {};
  const infrared = Array.isArray(satellite.infrared) ? (satellite.infrared as unknown[]) : null;
  let latestPastTime: number | null = null;
  if (past) {
    for (const f of past) {
      if (!isRecord(f)) continue;
      const t = num(f.time);
      if (t !== null && (latestPastTime === null || t > latestPastTime)) latestPastTime = t;
    }
  }
  return {
    version: str(raw.version),
    generated: num(raw.generated),
    pastFrameCount: past ? past.length : null,
    latestPastTime,
    nowcastFrameCount: nowcast ? nowcast.length : null,
    infraredFrameCount: infrared ? infrared.length : null,
  };
}

export function fetchRainViewerFrames(): Promise<Observation<RainViewerFrames>> {
  const p = provider('rainviewer-radar-frames');
  return governed<RainViewerFrames>('weather:rainviewer-frames', p.ttlMs, ['RainViewer', 'NO_DATA'], async () => {
    const raw = await fetchJson('https://api.rainviewer.com/public/weather-maps.json');
    const value = parseRainViewerFrames(raw);
    return value
      ? {
          value,
          source: 'RainViewer',
          note: 'Radar frame index RainViewer reports at fetch time — frame counts and times only, no tiles fetched and no weather claim at any point. Missing fields are UNKNOWN.',
        }
      : null;
  });
}

/* ---------------- Kaspa blockDAG info ---------------- */

export interface KaspaBlockdag {
  networkName: string | null;
  /** Block count as reported (string-encoded); null = UNKNOWN. */
  blockCount: number | null;
  headerCount: number | null;
  difficulty: number | null;
  /** Past median time (Unix ms, string-encoded); null = UNKNOWN. */
  pastMedianTimeMs: number | null;
  virtualDaaScore: number | null;
  /** Tip count only — tip hashes never carried. */
  tipCount: number | null;
}

/** Pure parser. All hashes dropped. */
export function parseKaspaBlockdag(raw: unknown): KaspaBlockdag | null {
  if (!isRecord(raw) || !('blockCount' in raw)) return null;
  return {
    networkName: str(raw.networkName),
    blockCount: numStr(raw.blockCount),
    headerCount: numStr(raw.headerCount),
    difficulty: num(raw.difficulty),
    pastMedianTimeMs: numStr(raw.pastMedianTime),
    virtualDaaScore: numStr(raw.virtualDaaScore),
    tipCount: Array.isArray(raw.tipHashes) ? raw.tipHashes.length : null,
  };
}

export function fetchKaspaBlockdag(): Promise<Observation<KaspaBlockdag>> {
  const p = provider('kaspa-blockdag-info');
  return governed<KaspaBlockdag>('crypto:kaspa-blockdag', p.ttlMs, ['Kaspa public API', 'NO_DATA'], async () => {
    const raw = await fetchJson('https://api.kaspa.org/info/blockdag');
    const value = parseKaspaBlockdag(raw);
    return value
      ? {
          value,
          source: 'Kaspa public API',
          note: 'Kaspa blockDAG state as the public API reports it at fetch time. Observation only; hashes are not carried. Missing fields are UNKNOWN.',
        }
      : null;
  });
}
