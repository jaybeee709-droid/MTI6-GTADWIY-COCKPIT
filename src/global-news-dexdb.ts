/**
 * Global News + DEX/CEX database model (Lane H, 2026-12-30).
 *
 * REPO-FIRST: this file builds ONLY what was missing. Already in
 * the repo (cited in NEWS_MODULE_AUDIT / entity `alreadyIn`, not
 * rebuilt here): the per-place news fallback chain + GDELT/RSS
 * fetch (src/local-news.ts), town media rows (src/town-media.ts),
 * Guardian/GNews/NYT fallback-lane records
 * (src/api-fallback-lanes/lane-06-guardian.ts, lane-07-gnews.ts,
 * lane-08-nyt.ts), the news leg of the acquisition registry
 * (src/api-acquisition-registry.ts), DEX venue seeds
 * (src/dex-venues-data.ts), DEX/bridge candidate registries
 * (src/dex-registry.ts, src/bridge-registry.ts), contract roles
 * (src/contract-registry.ts), pool/vault registry
 * (src/pool-vault-registry.ts), and Lane D's 35 DEX/CEX
 * operational areas (src/dex-cex-operational-areas.ts) over the
 * canonical 28 families / 60 majors (src/encyclopedia-core.ts).
 *
 * MISSING, built here:
 *  1. One geo-linked Global News record + filter model
 *     (country/city/subject/source/language/time) with claim
 *     status, source attribution, and licence link-out vs
 *     full-text rules. NEWS IS NOT VERIFIED FACT: a record is a
 *     claim by a named source until independently corroborated,
 *     and even CORROBORATED is never labelled "verified fact".
 *  2. One interconnected DEX/CEX database schema: 20 entity
 *     types under the canonical 28 families / 60 majors, a typed
 *     relations graph between them, and a no-false-location law
 *     for decentralized entities (location null /
 *     NOT_APPLICABLE; a headquarters or physical location only
 *     when evidenced, never inferred from a domain, an IP, a
 *     founder, or a listing venue).
 *
 * Honesty law (unchanged): DISCOVERED != VERIFIED != SUPPORTED
 * != TRANSACTIONALLY_AUTHORIZED; UNKNOWN is never zero and never
 * silently matches a filter; every entity type ships faded +
 * inert + NOT_CONNECTED with canExecute false (availability law:
 * no venue hooked up = no asset works). This module fetches
 * nothing, holds no key, signs nothing, and seeds NO entity or
 * news records — empty registries are NO_DATA, never invented.
 */
import { CANONICAL_60, ENCYCLOPEDIA_FAMILIES } from './encyclopedia-core';
import { DEX_CEX_OPERATIONAL_AREAS } from './dex-cex-operational-areas';

export const GLOBAL_NEWS_DEXDB_DATE = '2026-12-30' as const;
export const GLOBAL_NEWS_DEXDB_CAN_EXECUTE = false as const;
export const GLOBAL_NEWS_DEXDB_WIRED = false as const;
export const NEWS_IS_NOT_VERIFIED_FACT =
  'A news record is a claim by a named source, not a verified fact.' as const;

/* ================================================================
 * PART 1 — GLOBAL NEWS
 * ================================================================ */

/** Audit of news modules already in the repo (repo-first). */
export type NewsModuleStatus =
  | 'ALREADY_IN_KEYLESS'        // wired keyless leg exists
  | 'KEY_STORED_UNTESTED'       // key stored, no dated probe yet
  | 'TAP_QUEUE_NOT_CONNECTED'   // owner sign-up tap still owed
  | 'LINK_OUT_ONLY'
  | 'SKIP';                     // ruled out, never queue

export interface NewsModuleAuditRow {
  id: string;
  label: string;
  path: string;
  status: NewsModuleStatus;
  note: string;
}

export const NEWS_MODULE_AUDIT: readonly NewsModuleAuditRow[] = [
  { id: 'local-news-chain', label: 'Per-place news chain (GDELT + RSS + Patch)',
    path: 'src/local-news.ts', status: 'ALREADY_IN_KEYLESS',
    note: 'localNewsChain/fetchLocalNews: GDELT place query + official RSS catalog, headline+link only, NO_DATA honest; 51 US states+DC / 62 countries / named gaps.' },
  { id: 'town-media', label: 'Town media rows (official-only categories)',
    path: 'src/town-media.ts', status: 'ALREADY_IN_KEYLESS',
    note: 'MediaRow with attribution + licence note; consumed by LivingTownPanel.' },
  { id: 'guardian', label: 'Guardian (guardian.search)',
    path: 'src/api-fallback-lanes/lane-06-guardian.ts', status: 'KEY_STORED_UNTESTED',
    note: 'Key stored in Netlify 2026-12-24 per src/api-acquisition-registry.ts; KEY_STORED is not connected — dated gateway probe still owed, no live claim.' },
  { id: 'gnews', label: 'GNews (gnews.topHeadlines)',
    path: 'src/api-fallback-lanes/lane-07-gnews.ts', status: 'TAP_QUEUE_NOT_CONNECTED',
    note: 'Gateway leg wired, no key yet; email-only free ~100/day, owner tap queue.' },
  { id: 'mediastack', label: 'MediaStack',
    path: 'src/api-acquisition-registry.ts', status: 'TAP_QUEUE_NOT_CONNECTED',
    note: 'Email-only free ~100/mo, thin garnish; in SIGNUP_ORDER after GNews, no sign-up started.' },
  { id: 'nyt', label: 'NYT (nyt.topStories)',
    path: 'src/api-fallback-lanes/lane-08-nyt.ts', status: 'TAP_QUEUE_NOT_CONNECTED',
    note: 'Gateway leg wired, no key; national depth only, never a local substitute.' },
  { id: 'patch-local', label: 'Patch / local paper / TV',
    path: 'src/local-news.ts', status: 'LINK_OUT_ONLY',
    note: 'Official site link-out, no scraping; per-town RSS catalog grows by discovery.' },
  { id: 'newsapi', label: 'NewsAPI.org',
    path: 'src/api-acquisition-registry.ts', status: 'SKIP',
    note: 'Dev-only terms, no production use — never queue.' },
];

/** Subject taxonomy for the filter model (tags, not truth). */
export const NEWS_SUBJECTS = [
  'politics', 'economy', 'markets-crypto', 'weather-climate',
  'disaster', 'health', 'science-tech', 'transport',
  'energy', 'conflict-security', 'crime-justice', 'education',
  'culture-sport', 'environment', 'local-government', 'other',
] as const;
export type NewsSubject = (typeof NEWS_SUBJECTS)[number];

/**
 * Claim status — the only three states a news claim can be in.
 * There is deliberately no VERIFIED state: corroboration is
 * evidence about agreement between sources, not proof of fact.
 */
export type NewsClaimStatus = 'UNVERIFIED' | 'CORROBORATED' | 'DISPUTED';

/**
 * Licence mode decides what may be stored/shown. Default is
 * link-out: headline + attribution + link to the publisher.
 * Full text is stored ONLY under an explicit licence or public
 * domain; UNKNOWN licence means link-out only.
 */
export type NewsLicenceMode =
  | 'LINK_OUT_HEADLINE'
  | 'LICENSED_FULL_TEXT'
  | 'PUBLIC_DOMAIN'
  | 'UNKNOWN_LINK_OUT_ONLY';

export type NewsGeoPrecision = 'CITY' | 'ADMIN1' | 'COUNTRY' | 'REGION' | 'NONE';
/** Why a record is pinned to a place — never silently assumed. */
export type NewsGeoBasis =
  | 'ABOUT_PLACE'     // the story is about this place
  | 'DATELINE'        // reporter dateline in this place
  | 'SOURCE_HQ'       // only the publisher sits there (weakest)
  | 'UNKNOWN';

export interface NewsGeo {
  /** ISO 3166-1 alpha-2, or null when unknown (never guessed). */
  countryCode: string | null;
  countryName: string | null;
  admin1: string | null;
  city: string | null;
  lat: number | null;
  lon: number | null;
  precision: NewsGeoPrecision;
  basis: NewsGeoBasis;
  /** How the geo link was established (feed tag, query, manual). */
  evidence: string;
}

export interface NewsSourceAttribution {
  sourceId: string;          // e.g. 'gdelt', 'guardian', 'rss:bxtimes'
  sourceName: string;        // publisher as named by the feed
  domain: string | null;
  author: string | null;     // null = not stated, never invented
  url: string;               // canonical article URL (link-out)
}

export interface NewsCorroboration {
  /** Independent sources agreeing; null = UNKNOWN, never 0-as-fact. */
  independentSourceCount: number | null;
  corroboratingUrls: readonly string[];
  disputingUrls: readonly string[];
  assessedAt: string | null; // ISO time of last assessment
  assessor: string | null;   // who/what assessed (bot id or 'owner')
}

export interface NewsLicence {
  mode: NewsLicenceMode;
  licenceName: string | null;
  licenceUrl: string | null;
}

export interface GlobalNewsRecord {
  id: string;
  headline: string;
  /** Feed-provided summary only; null when the feed gave none. */
  summary: string | null;
  /** Non-null ONLY when licence mode allows full text. */
  fullText: string | null;
  geo: NewsGeo;
  subjects: readonly NewsSubject[];
  source: NewsSourceAttribution;
  /** BCP-47 language tag, or null when the feed did not state it. */
  language: string | null;
  publishedAt: string | null; // ISO; null = UNKNOWN time
  fetchedAt: string | null;   // ISO; null = not fetched by us
  claimStatus: NewsClaimStatus;
  corroboration: NewsCorroboration;
  licence: NewsLicence;
  canExecute: false;
}

/** Honest seed: no records until a wired leg actually fetches. */
export const GLOBAL_NEWS_RECORDS: readonly GlobalNewsRecord[] = [];

export function newsFullTextAllowed(mode: NewsLicenceMode): boolean {
  return mode === 'LICENSED_FULL_TEXT' || mode === 'PUBLIC_DOMAIN';
}

/** Display label — never "verified fact", by construction. */
export function newsClaimLabel(status: NewsClaimStatus): string {
  switch (status) {
    case 'CORROBORATED': return 'Corroborated by independent sources — still a reported claim';
    case 'DISPUTED': return 'Disputed — sources disagree, read both sides';
    default: return 'Unverified report — one source, not established fact';
  }
}

export interface NewsRecordInput {
  id: string;
  headline: string;
  url: string;
  sourceId: string;
  sourceName: string;
  summary?: string | null;
  fullText?: string | null;
  geo?: Partial<NewsGeo>;
  subjects?: readonly NewsSubject[];
  domain?: string | null;
  author?: string | null;
  language?: string | null;
  publishedAt?: string | null;
  fetchedAt?: string | null;
  claimStatus?: NewsClaimStatus;
  corroboration?: Partial<NewsCorroboration>;
  licence?: Partial<NewsLicence>;
}

/**
 * Normalize a raw feed item into a record. Safe defaults:
 * claim UNVERIFIED, licence UNKNOWN_LINK_OUT_ONLY (full text
 * dropped), geo NONE/UNKNOWN (never pinned by guesswork).
 */
export function normalizeNewsRecord(input: NewsRecordInput): GlobalNewsRecord {
  const licence: NewsLicence = {
    mode: input.licence?.mode ?? 'UNKNOWN_LINK_OUT_ONLY',
    licenceName: input.licence?.licenceName ?? null,
    licenceUrl: input.licence?.licenceUrl ?? null,
  };
  return {
    id: input.id,
    headline: input.headline,
    summary: input.summary ?? null,
    fullText: newsFullTextAllowed(licence.mode) ? (input.fullText ?? null) : null,
    geo: {
      countryCode: input.geo?.countryCode ?? null,
      countryName: input.geo?.countryName ?? null,
      admin1: input.geo?.admin1 ?? null,
      city: input.geo?.city ?? null,
      lat: input.geo?.lat ?? null,
      lon: input.geo?.lon ?? null,
      precision: input.geo?.precision ?? 'NONE',
      basis: input.geo?.basis ?? 'UNKNOWN',
      evidence: input.geo?.evidence ?? 'not stated by feed',
    },
    subjects: input.subjects ?? [],
    source: {
      sourceId: input.sourceId,
      sourceName: input.sourceName,
      domain: input.domain ?? null,
      author: input.author ?? null,
      url: input.url,
    },
    language: input.language ?? null,
    publishedAt: input.publishedAt ?? null,
    fetchedAt: input.fetchedAt ?? null,
    claimStatus: input.claimStatus ?? 'UNVERIFIED',
    corroboration: {
      independentSourceCount: input.corroboration?.independentSourceCount ?? null,
      corroboratingUrls: input.corroboration?.corroboratingUrls ?? [],
      disputingUrls: input.corroboration?.disputingUrls ?? [],
      assessedAt: input.corroboration?.assessedAt ?? null,
      assessor: input.corroboration?.assessor ?? null,
    },
    licence,
    canExecute: false,
  };
}

export interface NewsFilter {
  countryCode?: string;
  city?: string;
  subject?: NewsSubject;
  sourceId?: string;
  language?: string;
  claimStatus?: NewsClaimStatus;
  /** ISO bounds on publishedAt; UNKNOWN time never matches. */
  publishedFrom?: string;
  publishedTo?: string;
}

const eqCi = (a: string | null, b: string) =>
  a !== null && a.toLowerCase() === b.toLowerCase();

/**
 * Pure filter. A set filter only matches records that actually
 * carry that value — unknown country/city/language/time is
 * excluded, never treated as a wildcard or as zero.
 */
export function filterNews(
  records: readonly GlobalNewsRecord[],
  filter: NewsFilter,
): GlobalNewsRecord[] {
  return records.filter((r) => {
    if (filter.countryCode && !eqCi(r.geo.countryCode, filter.countryCode)) return false;
    if (filter.city && !eqCi(r.geo.city, filter.city)) return false;
    if (filter.subject && !r.subjects.includes(filter.subject)) return false;
    if (filter.sourceId && r.source.sourceId !== filter.sourceId) return false;
    if (filter.language && !eqCi(r.language, filter.language)) return false;
    if (filter.claimStatus && r.claimStatus !== filter.claimStatus) return false;
    if (filter.publishedFrom || filter.publishedTo) {
      if (!r.publishedAt) return false;
      const t = Date.parse(r.publishedAt);
      if (Number.isNaN(t)) return false;
      if (filter.publishedFrom && t < Date.parse(filter.publishedFrom)) return false;
      if (filter.publishedTo && t > Date.parse(filter.publishedTo)) return false;
    }
    return true;
  });
}

/** Derived counts for a record set — computed, never hand-typed. */
export function newsCounts(records: readonly GlobalNewsRecord[]) {
  const by = <K extends string>(key: (r: GlobalNewsRecord) => K | null) => {
    const out: Record<string, number> = {};
    for (const r of records) {
      const k = key(r);
      if (k !== null) out[k] = (out[k] ?? 0) + 1;
    }
    return out;
  };
  return {
    total: records.length,
    byClaimStatus: by((r) => r.claimStatus),
    byCountry: by((r) => r.geo.countryCode),
    byLanguage: by((r) => r.language),
    bySource: by((r) => r.source.sourceId),
    unknownGeo: records.filter((r) => r.geo.precision === 'NONE').length,
    unknownTime: records.filter((r) => r.publishedAt === null).length,
    fullTextStored: records.filter((r) => r.fullText !== null).length,
  };
}

/** Per-record honesty validator: empty array means clean. */
export function newsRecordProblems(r: GlobalNewsRecord): string[] {
  const p: string[] = [];
  if (!r.id || !r.headline) p.push(`${r.id || '?'}: missing id/headline`);
  if (!r.source.sourceName || !r.source.sourceId) {
    p.push(`${r.id}: source attribution required (news is a claim by someone)`);
  }
  if (!r.source.url.startsWith('https://')) p.push(`${r.id}: article url must be https link-out`);
  if (r.fullText !== null && !newsFullTextAllowed(r.licence.mode)) {
    p.push(`${r.id}: full text stored without licence (mode ${r.licence.mode})`);
  }
  if (r.licence.mode === 'LICENSED_FULL_TEXT' && !r.licence.licenceName) {
    p.push(`${r.id}: LICENSED_FULL_TEXT needs a named licence`);
  }
  if (r.claimStatus === 'CORROBORATED') {
    const n = r.corroboration.independentSourceCount;
    if (n === null || n < 2) p.push(`${r.id}: CORROBORATED needs >=2 independent sources`);
    if (r.corroboration.corroboratingUrls.length === 0) {
      p.push(`${r.id}: CORROBORATED needs corroborating urls as evidence`);
    }
  }
  if (r.claimStatus === 'DISPUTED' && r.corroboration.disputingUrls.length === 0) {
    p.push(`${r.id}: DISPUTED needs disputing urls as evidence`);
  }
  if (r.geo.precision === 'NONE' && (r.geo.lat !== null || r.geo.lon !== null)) {
    p.push(`${r.id}: precision NONE must not carry coordinates`);
  }
  if ((r.geo.lat === null) !== (r.geo.lon === null)) {
    p.push(`${r.id}: lat/lon must be both present or both null`);
  }
  if (r.geo.lat !== null && (r.geo.lat < -90 || r.geo.lat > 90)) p.push(`${r.id}: lat out of range`);
  if (r.geo.lon !== null && (r.geo.lon < -180 || r.geo.lon > 180)) p.push(`${r.id}: lon out of range`);
  if (r.geo.city && !r.geo.countryCode && !r.geo.countryName) {
    p.push(`${r.id}: city pinned without a country`);
  }
  if (r.geo.countryCode && !/^[A-Z]{2}$/.test(r.geo.countryCode)) {
    p.push(`${r.id}: countryCode must be ISO alpha-2 uppercase or null`);
  }
  if (r.publishedAt && Number.isNaN(Date.parse(r.publishedAt))) {
    p.push(`${r.id}: publishedAt not a valid ISO time`);
  }
  for (const s of r.subjects) {
    if (!NEWS_SUBJECTS.includes(s)) p.push(`${r.id}: unknown subject ${s}`);
  }
  if (r.canExecute !== false) p.push(`${r.id}: canExecute must be false`);
  return p;
}

/* ================================================================
 * PART 2 — DEX/CEX DATABASE: 20 INTERCONNECTED ENTITY TYPES
 * ================================================================ */

export const DEXDB_ENTITY_TYPES = [
  'network', 'token', 'exchange', 'dex-venue', 'pool', 'pair',
  'strategy', 'bot', 'risk', 'incident', 'oracle', 'bridge',
  'validator', 'miner', 'governance', 'insurance', 'rwa',
  'nft', 'identity', 'portfolio',
] as const;
export type DexDbEntityType = (typeof DEXDB_ENTITY_TYPES)[number];

/**
 * Location law per type. Decentralized things have no physical
 * location: pinning a DEX, pool, token, or bridge to a city on
 * the globe would be a false claim. A location may exist only
 * as an evidenced HQ (centralized operator), an evidenced
 * physical asset (RWA), or an operator's own declaration
 * (validator/miner) — never inferred.
 */
export type DexDbLocationPolicy =
  | 'NOT_APPLICABLE_DECENTRALIZED'
  | 'HQ_ONLY_IF_EVIDENCED'
  | 'PHYSICAL_ASSET_ONLY_IF_EVIDENCED'
  | 'OPERATOR_DECLARED_ONLY';

export interface DexDbRelationSpec {
  relation: string;
  toType: DexDbEntityType;
  cardinality: 'ONE' | 'MANY';
  note: string;
}

export interface DexDbEntityTypeSpec {
  type: DexDbEntityType;
  label: string;
  /** Lane D operational area this type navigates under. */
  areaId: string;
  /** Canonical family ids (28); adjacent-only where noted in gap. */
  familyIds: readonly string[];
  /** Canonical major ids (60); empty = honest taxonomy gap. */
  majorIds: readonly string[];
  /** Fields that identify a record of this type. */
  identityFields: readonly string[];
  relations: readonly DexDbRelationSpec[];
  locationPolicy: DexDbLocationPolicy;
  /** Where this entity already lives in the repo (already-in). */
  alreadyIn: string;
  /** Gap statement, or 'NONE'. */
  gap: string;
  state: 'NOT_CONNECTED';
  faded: true;
  inert: true;
  canExecute: false;
}

const base = { state: 'NOT_CONNECTED', faded: true, inert: true, canExecute: false } as const;
const rel = (
  relation: string, toType: DexDbEntityType,
  cardinality: 'ONE' | 'MANY', note: string,
): DexDbRelationSpec => ({ relation, toType, cardinality, note });

export const DEXDB_ENTITY_SPECS: readonly DexDbEntityTypeSpec[] = [
  { ...base, type: 'network', label: 'Network / Chain', areaId: 'networks',
    familyIds: ['family-mining-nodes-validators', 'family-modular-zk'], majorIds: [],
    identityFields: ['chainId', 'name', 'nativeTokenId'],
    relations: [
      rel('secured_by', 'validator', 'MANY', 'PoS validator set, when evidenced'),
      rel('secured_by', 'miner', 'MANY', 'PoW miners/pools, when evidenced'),
      rel('hosts', 'token', 'MANY', 'tokens issued/deployed on the network'),
      rel('hosts', 'dex-venue', 'MANY', 'venues deployed on the network'),
      rel('connected_by', 'bridge', 'MANY', 'bridges spanning this network'),
    ],
    locationPolicy: 'NOT_APPLICABLE_DECENTRALIZED',
    alreadyIn: 'Workspace networks + rpc-infrastructure; contract-registry BLOCKSCOUT_NETWORKS; Lane D networks area (WORKSPACE_ONLY_GAP).',
    gap: 'DISCOVERED gap: no canonical networks family/major; cross-cutting registry entity.' },
  { ...base, type: 'token', label: 'Token / Asset', areaId: 'tokens',
    familyIds: ['family-wallet-asset-operations', 'family-stablecoins'],
    majorIds: ['major-hold-store-assets', 'major-transfer-assets', 'major-wrap-unwrap-assets'],
    identityFields: ['networkId', 'contractAddress', 'symbol'],
    relations: [
      rel('issued_on', 'network', 'ONE', 'issuing/deployment network'),
      rel('traded_in', 'pair', 'MANY', 'pairs quoting this token'),
      rel('listed_on', 'exchange', 'MANY', 'CEX listings, evidenced per venue'),
      rel('governed_by', 'governance', 'ONE', 'issuing protocol governance, if any'),
      rel('backed_by', 'rwa', 'MANY', 'RWA backing where claimed + evidenced'),
    ],
    locationPolicy: 'NOT_APPLICABLE_DECENTRALIZED',
    alreadyIn: 'src/coin-catalog-data.ts, src/asset-universe-data.ts; Lane D tokens area ALREADY_IN.',
    gap: 'Stablecoins family has no canonical major; token identity keyed by network+contract, symbol alone never identifies.' },
  { ...base, type: 'exchange', label: 'Exchange (CEX)', areaId: 'exchanges',
    familyIds: ['family-trading-markets'], majorIds: [],
    identityFields: ['name', 'operatorLegalName'],
    relations: [
      rel('lists', 'token', 'MANY', 'listed assets, evidenced per listing'),
      rel('offers', 'pair', 'MANY', 'spot/derivative pairs offered'),
      rel('subject_to', 'incident', 'MANY', 'hacks/outages/halts affecting it'),
      rel('covered_by', 'insurance', 'MANY', 'custody/insurance cover where evidenced'),
    ],
    locationPolicy: 'HQ_ONLY_IF_EVIDENCED',
    alreadyIn: 'CEX Intelligence workspace (NOT IMPLEMENTED / NO CANONICAL FEED there); Lane D exchanges area WORKSPACE_ONLY_GAP.',
    gap: 'DISCOVERED gap: no canonical exchanges major — venues are entities, not activities. HQ only with evidence; incorporation != operations.' },
  { ...base, type: 'dex-venue', label: 'DEX Venue', areaId: 'exchanges',
    familyIds: ['family-trading-markets', 'family-swaps-routing'],
    majorIds: ['major-token-swapping', 'major-decentralized-market-making'],
    identityFields: ['name', 'factoryContract', 'networkId'],
    relations: [
      rel('deployed_on', 'network', 'MANY', 'networks with live deployments'),
      rel('hosts', 'pool', 'MANY', 'pools created on the venue'),
      rel('governed_by', 'governance', 'ONE', 'protocol DAO/governance, if any'),
      rel('subject_to', 'incident', 'MANY', 'exploits/outages affecting it'),
    ],
    locationPolicy: 'NOT_APPLICABLE_DECENTRALIZED',
    alreadyIn: 'src/dex-venues-data.ts (24 DISCOVERED venue seeds), src/dex-registry.ts candidate store.',
    gap: 'Venue seeds are DISCOVERED, not VERIFIED; a foundation HQ never makes the protocol itself located.' },
  { ...base, type: 'pool', label: 'Pool', areaId: 'lp',
    familyIds: ['family-liquidity'],
    majorIds: ['major-standard-liquidity-provision', 'major-concentrated-liquidity-provision'],
    identityFields: ['networkId', 'poolContract', 'venueId'],
    relations: [
      rel('belongs_to', 'dex-venue', 'ONE', 'venue that created the pool'),
      rel('contains', 'token', 'MANY', 'reserve tokens'),
      rel('prices', 'pair', 'ONE', 'pair the pool prices'),
      rel('priced_by', 'oracle', 'MANY', 'oracles reading/feeding the pool, if any'),
    ],
    locationPolicy: 'NOT_APPLICABLE_DECENTRALIZED',
    alreadyIn: 'src/pool-vault-registry.ts; contract-registry POOL role; Lane D lp area ALREADY_IN.',
    gap: 'NONE' },
  { ...base, type: 'pair', label: 'Pair / Market', areaId: 'trading',
    familyIds: ['family-trading-markets'], majorIds: ['major-spot-trading'],
    identityFields: ['baseTokenId', 'quoteTokenId', 'venueId'],
    relations: [
      rel('base', 'token', 'ONE', 'base asset'),
      rel('quote', 'token', 'ONE', 'quote asset'),
      rel('traded_on', 'exchange', 'MANY', 'CEX venues offering the pair'),
      rel('traded_on', 'dex-venue', 'MANY', 'DEX venues offering the pair'),
      rel('liquidity_in', 'pool', 'MANY', 'pools supplying its liquidity'),
    ],
    locationPolicy: 'NOT_APPLICABLE_DECENTRALIZED',
    alreadyIn: 'Trading workspace + ticker/candle legs (src/dex-cex-screen-functions.ts); Lane D trading ALREADY_IN.',
    gap: 'NONE' },
  { ...base, type: 'strategy', label: 'Strategy', areaId: 'trading',
    familyIds: ['family-trading-markets', 'family-arbitrage', 'family-farming-yield'],
    majorIds: ['major-algorithmic-strategy-trading', 'major-cross-dex-arbitrage', 'major-yield-farming-liquidity-mining'],
    identityFields: ['name', 'familyId', 'majorId'],
    relations: [
      rel('targets', 'pair', 'MANY', 'pairs/markets it operates on'),
      rel('uses', 'pool', 'MANY', 'pools it supplies/reads'),
      rel('run_by', 'bot', 'MANY', 'bots assigned to run it (paper first)'),
      rel('exposed_to', 'risk', 'MANY', 'named risks with caps/stops'),
    ],
    locationPolicy: 'NOT_APPLICABLE_DECENTRALIZED',
    alreadyIn: 'src/strategy-box.ts, docs/strategy-registry.schema.json; paper engines; Lane D trading/arbitrage/yield ALREADY_IN.',
    gap: 'NONE' },
  { ...base, type: 'bot', label: 'Bot / Worker', areaId: 'trading',
    familyIds: ['family-trading-markets'], majorIds: ['major-algorithmic-strategy-trading'],
    identityFields: ['botId', 'tribeOrAngelId', 'purpose'],
    relations: [
      rel('runs', 'strategy', 'MANY', 'strategies assigned (prepare-only)'),
      rel('watches', 'pair', 'MANY', 'markets observed'),
      rel('bounded_by', 'risk', 'MANY', 'ceilings/caps/stops from Bot DNA'),
      rel('reports_to', 'portfolio', 'ONE', 'portfolio it prepares for; owner approves/signs'),
    ],
    locationPolicy: 'NOT_APPLICABLE_DECENTRALIZED',
    alreadyIn: 'Bot DNA / Tool Router model; WORKERS ACTIVE = fresh heartbeats only, ships 0/NOT_CONNECTED.',
    gap: 'Bot records are identities + permissions, never live workers without a fresh heartbeat.' },
  { ...base, type: 'risk', label: 'Risk', areaId: 'risk',
    familyIds: ['family-insurance-risk'], majorIds: ['major-insurance-risk-underwriting'],
    identityFields: ['kind', 'scopeEntityId'],
    relations: [
      rel('threatens', 'token', 'MANY', 'assets exposed'),
      rel('threatens', 'pool', 'MANY', 'pools exposed'),
      rel('threatens', 'bridge', 'MANY', 'bridges exposed'),
      rel('mitigated_by', 'insurance', 'MANY', 'cover that mitigates it, if any'),
      rel('realized_in', 'incident', 'MANY', 'incidents where it materialized'),
    ],
    locationPolicy: 'NOT_APPLICABLE_DECENTRALIZED',
    alreadyIn: 'src/cost-risk-data.ts, src/risk-command.ts, src/trading-risk-inventory.ts; Lane D risk WORKSPACE_ONLY_GAP.',
    gap: 'DISCOVERED gap: no canonical risk major of its own; underwriting major is adjacent. Risk is multidimensional, never one score.' },
  { ...base, type: 'incident', label: 'Incident', areaId: 'security',
    familyIds: ['family-insurance-risk'], majorIds: [],
    identityFields: ['date', 'affectedEntityId', 'kind'],
    relations: [
      rel('affected', 'exchange', 'MANY', 'venues affected'),
      rel('affected', 'dex-venue', 'MANY', 'protocols affected'),
      rel('affected', 'bridge', 'MANY', 'bridges affected'),
      rel('affected', 'token', 'MANY', 'assets affected'),
      rel('realizes', 'risk', 'MANY', 'risks that materialized'),
    ],
    locationPolicy: 'NOT_APPLICABLE_DECENTRALIZED',
    alreadyIn: 'Lane D security area WORKSPACE_ONLY_GAP; dated warning records in research docs (verification-pending until sourced).',
    gap: 'DISCOVERED gap: no canonical incident/security major. An incident claim follows news claim-status law until corroborated.' },
  { ...base, type: 'oracle', label: 'Oracle', areaId: 'oracles',
    familyIds: ['family-prediction-oracles'], majorIds: ['major-prediction-oracle-markets'],
    identityFields: ['name', 'networkId', 'feedContract'],
    relations: [
      rel('feeds', 'pool', 'MANY', 'pools consuming the feed'),
      rel('feeds', 'dex-venue', 'MANY', 'venues consuming the feed'),
      rel('prices', 'token', 'MANY', 'assets priced'),
      rel('operated_by', 'validator', 'MANY', 'node operators, when evidenced'),
    ],
    locationPolicy: 'NOT_APPLICABLE_DECENTRALIZED',
    alreadyIn: 'Lane D oracles area ALREADY_IN; contract-registry ORACLE role.',
    gap: 'NONE' },
  { ...base, type: 'bridge', label: 'Bridge', areaId: 'routing',
    familyIds: ['family-cross-chain'],
    majorIds: ['major-bridging', 'major-cross-chain-routing-settlement'],
    identityFields: ['name', 'sourceNetworkId', 'destNetworkId'],
    relations: [
      rel('spans', 'network', 'MANY', 'networks connected (chain span is the evidence)'),
      rel('carries', 'token', 'MANY', 'assets carried/wrapped'),
      rel('subject_to', 'incident', 'MANY', 'bridge exploits/halts'),
      rel('exposed_to', 'risk', 'MANY', 'named bridge risks'),
    ],
    locationPolicy: 'NOT_APPLICABLE_DECENTRALIZED',
    alreadyIn: 'src/bridge-registry.ts candidate store (born UNVERIFIED); Lane D routing ALREADY_IN.',
    gap: 'NONE' },
  { ...base, type: 'validator', label: 'Validator', areaId: 'validators',
    familyIds: ['family-mining-nodes-validators'],
    majorIds: ['major-validator-operation', 'major-node-operation'],
    identityFields: ['networkId', 'validatorAddress', 'operatorName'],
    relations: [
      rel('secures', 'network', 'MANY', 'networks validated'),
      rel('operates', 'oracle', 'MANY', 'oracle nodes operated, if evidenced'),
      rel('governs', 'governance', 'MANY', 'governance seats held, if evidenced'),
    ],
    locationPolicy: 'OPERATOR_DECLARED_ONLY',
    alreadyIn: 'Lane D validators area ALREADY_IN; staking/restaking majors.',
    gap: 'Operator location only if the operator declares it — never inferred from IP, ASN, or relay geography.' },
  { ...base, type: 'miner', label: 'Miner', areaId: 'mining',
    familyIds: ['family-mining-nodes-validators'], majorIds: ['major-mining-proof-of-work'],
    identityFields: ['networkId', 'poolName', 'operatorName'],
    relations: [
      rel('secures', 'network', 'MANY', 'PoW networks mined'),
      rel('earns', 'token', 'MANY', 'reward assets (prepare-only accounting)'),
    ],
    locationPolicy: 'OPERATOR_DECLARED_ONLY',
    alreadyIn: 'src/mining-catalogue.ts + weekly mining discovery sweep (research-only); Lane D mining ALREADY_IN.',
    gap: 'Hashrate geography is an estimate, not a location; declared facility only, evidenced.' },
  { ...base, type: 'governance', label: 'Governance / DAO', areaId: 'governance',
    familyIds: ['family-governance-dao'],
    majorIds: ['major-governance-participation', 'major-gauge-incentive-markets'],
    identityFields: ['name', 'governanceTokenId'],
    relations: [
      rel('governs', 'dex-venue', 'MANY', 'protocols governed'),
      rel('governs', 'token', 'MANY', 'assets governed'),
      rel('controls', 'insurance', 'MANY', 'treasury/cover controlled, if any'),
      rel('voted_by', 'identity', 'MANY', 'delegate/voter identities, public only'),
    ],
    locationPolicy: 'NOT_APPLICABLE_DECENTRALIZED',
    alreadyIn: 'Lane D governance area ALREADY_IN; contract-registry GOVERNANCE/TIMELOCK roles.',
    gap: 'A DAO has no HQ pin; a foundation address is the foundation, not the DAO.' },
  { ...base, type: 'insurance', label: 'Insurance / Cover', areaId: 'insurance',
    familyIds: ['family-insurance-risk'], majorIds: ['major-insurance-risk-underwriting'],
    identityFields: ['name', 'underwriterEntityId'],
    relations: [
      rel('covers', 'exchange', 'MANY', 'venues covered'),
      rel('covers', 'dex-venue', 'MANY', 'protocols covered'),
      rel('covers', 'risk', 'MANY', 'risks covered'),
      rel('pays_on', 'incident', 'MANY', 'incidents claimed/paid, evidenced'),
    ],
    locationPolicy: 'HQ_ONLY_IF_EVIDENCED',
    alreadyIn: 'Lane D insurance area ALREADY_IN.',
    gap: 'On-chain cover pools are decentralized (location null); only a licensed underwriter entity may carry an evidenced HQ.' },
  { ...base, type: 'rwa', label: 'RWA (Real-World Asset)', areaId: 'rwa',
    familyIds: ['family-rwa-structured-credit'],
    majorIds: ['major-real-world-asset-finance', 'major-structured-credit-tranche-finance'],
    identityFields: ['name', 'issuerEntityId', 'assetKind'],
    relations: [
      rel('tokenized_as', 'token', 'MANY', 'tokens representing the asset'),
      rel('issued_by', 'exchange', 'MANY', 'issuing platforms, evidenced'),
      rel('covered_by', 'insurance', 'MANY', 'cover on the underlying, if any'),
      rel('exposed_to', 'risk', 'MANY', 'custody/legal/valuation risks'),
    ],
    locationPolicy: 'PHYSICAL_ASSET_ONLY_IF_EVIDENCED',
    alreadyIn: 'Lane D rwa area ALREADY_IN.',
    gap: 'The one type whose underlying may physically sit somewhere — pin only with custody/deed evidence, never the issuer marketing address.' },
  { ...base, type: 'nft', label: 'NFT / Collection', areaId: 'nft',
    familyIds: ['family-nftfi'], majorIds: ['major-nft-fi'],
    identityFields: ['networkId', 'contractAddress', 'collectionName'],
    relations: [
      rel('issued_on', 'network', 'ONE', 'issuing network'),
      rel('traded_on', 'dex-venue', 'MANY', 'marketplaces (DEX venues) listing it'),
      rel('held_in', 'portfolio', 'MANY', 'portfolios holding it (NO_DATA unconnected)'),
      rel('governed_by', 'governance', 'ONE', 'collection DAO, if any'),
    ],
    locationPolicy: 'NOT_APPLICABLE_DECENTRALIZED',
    alreadyIn: 'Lane D nft area ALREADY_IN.',
    gap: 'NONE' },
  { ...base, type: 'identity', label: 'Identity', areaId: 'identity',
    familyIds: ['family-privacy-identity'], majorIds: [],
    identityFields: ['kind', 'publicHandleOrAddress'],
    relations: [
      rel('holds', 'portfolio', 'MANY', 'portfolios owned (owner-gated visibility)'),
      rel('votes_in', 'governance', 'MANY', 'governance participation, public only'),
      rel('operates', 'validator', 'MANY', 'validators operated, if evidenced'),
      rel('operates', 'miner', 'MANY', 'mining operations, if evidenced'),
    ],
    locationPolicy: 'NOT_APPLICABLE_DECENTRALIZED',
    alreadyIn: 'src/identity/ + Lane D identity area FAMILY_ONLY_GAP.',
    gap: 'DISCOVERED gap: privacy-identity family has no canonical major. No person tracking: public handles/addresses only, never a home pin.' },
  { ...base, type: 'portfolio', label: 'Portfolio / Positions', areaId: 'portfolio',
    familyIds: ['family-wallet-asset-operations'], majorIds: [],
    identityFields: ['ownerIdentityId', 'label'],
    relations: [
      rel('holds', 'token', 'MANY', 'token positions (NO_DATA unconnected, never $0)'),
      rel('holds', 'nft', 'MANY', 'NFT positions'),
      rel('supplies', 'pool', 'MANY', 'LP positions'),
      rel('exposed_to', 'risk', 'MANY', 'portfolio-level risks/caps'),
      rel('prepared_by', 'bot', 'MANY', 'bots preparing actions; owner approves/signs'),
    ],
    locationPolicy: 'NOT_APPLICABLE_DECENTRALIZED',
    alreadyIn: 'Crypto Portfolio + Positions workspaces; balances NO_DATA_BY_DESIGN; Lane D portfolio WORKSPACE_ONLY_GAP.',
    gap: 'DISCOVERED gap: no canonical portfolio major; cross-cutting view over holdings.' },
];

export interface DexDbEntityLocation {
  kind: 'HQ' | 'PHYSICAL_ASSET' | 'OPERATOR_DECLARED';
  countryCode: string;
  city: string | null;
  /** Evidence for the location claim — required, dated. */
  evidenceUrl: string;
  evidenceDate: string;
}

export interface DexDbEntityRelation {
  relation: string;
  toType: DexDbEntityType;
  toId: string;
  evidence: string;
}

export interface DexDbEntityRecord {
  id: string;
  type: DexDbEntityType;
  name: string;
  truthState: 'DISCOVERED' | 'UNVERIFIED' | 'VERIFIED' | 'SUPPORTED';
  /** null = no physical location / not applicable (the default). */
  location: DexDbEntityLocation | null;
  relations: readonly DexDbEntityRelation[];
  state: 'NOT_CONNECTED';
  faded: true;
  inert: true;
  canExecute: false;
}

/** Honest seed: schema only; records arrive via discovery gates. */
export const DEXDB_ENTITY_RECORDS: readonly DexDbEntityRecord[] = [];

const specByType = new Map(DEXDB_ENTITY_SPECS.map((s) => [s.type, s]));

/** Typed neighbours of a type in the relations graph. */
export function dexDbNeighbours(type: DexDbEntityType): DexDbEntityType[] {
  const out = new Set<DexDbEntityType>();
  for (const s of DEXDB_ENTITY_SPECS) {
    for (const r of s.relations) {
      if (s.type === type) out.add(r.toType);
      if (r.toType === type) out.add(s.type);
    }
  }
  return [...out];
}

/** Per-record validator incl. the no-false-location law. */
export function dexDbEntityProblems(r: DexDbEntityRecord): string[] {
  const p: string[] = [];
  const spec = specByType.get(r.type);
  if (!spec) return [`${r.id}: unknown entity type ${r.type}`];
  if (!r.id || !r.name) p.push(`${r.id || '?'}: missing id/name`);
  if (r.location !== null) {
    if (spec.locationPolicy === 'NOT_APPLICABLE_DECENTRALIZED') {
      p.push(`${r.id}: ${r.type} is decentralized — location must be null/not-applicable`);
    }
    if (!r.location.evidenceUrl.startsWith('https://') || !r.location.evidenceDate) {
      p.push(`${r.id}: location needs dated https evidence (HQ only if evidenced)`);
    }
    if (!/^[A-Z]{2}$/.test(r.location.countryCode)) {
      p.push(`${r.id}: location countryCode must be ISO alpha-2`);
    }
    const want = spec.locationPolicy === 'HQ_ONLY_IF_EVIDENCED' ? 'HQ'
      : spec.locationPolicy === 'PHYSICAL_ASSET_ONLY_IF_EVIDENCED' ? 'PHYSICAL_ASSET'
      : spec.locationPolicy === 'OPERATOR_DECLARED_ONLY' ? 'OPERATOR_DECLARED' : null;
    if (want && r.location.kind !== want) {
      p.push(`${r.id}: location kind ${r.location.kind} != policy ${want}`);
    }
  }
  for (const reln of r.relations) {
    const allowed = spec.relations.some(
      (s) => s.relation === reln.relation && s.toType === reln.toType);
    if (!allowed) p.push(`${r.id}: relation ${reln.relation} -> ${reln.toType} not in schema`);
    if (!reln.evidence) p.push(`${r.id}: relation ${reln.relation} needs evidence`);
  }
  if (r.state !== 'NOT_CONNECTED' || !r.faded || !r.inert) {
    p.push(`${r.id}: unhooked entity must be faded/inert/NOT_CONNECTED`);
  }
  if (r.canExecute !== false) p.push(`${r.id}: canExecute must be false`);
  return p;
}

/** Graph-level validator: relation targets must exist in the set. */
export function dexDbGraphProblems(records: readonly DexDbEntityRecord[]): string[] {
  const p: string[] = [];
  const byKey = new Map(records.map((r) => [`${r.type}:${r.id}`, r]));
  const seen = new Set<string>();
  for (const r of records) {
    const key = `${r.type}:${r.id}`;
    if (seen.has(key)) p.push(`duplicate entity ${key}`);
    seen.add(key);
    p.push(...dexDbEntityProblems(r));
    for (const reln of r.relations) {
      if (!byKey.has(`${reln.toType}:${reln.toId}`)) {
        p.push(`${key}: relation ${reln.relation} target ${reln.toType}:${reln.toId} not in graph (dangling)`);
      }
    }
  }
  return p;
}

/** Derived summary — counts computed, never hand-typed. */
export function globalNewsDexDbSummary() {
  const relationEdges = DEXDB_ENTITY_SPECS.reduce((n, s) => n + s.relations.length, 0);
  const byPolicy = (pol: DexDbLocationPolicy) =>
    DEXDB_ENTITY_SPECS.filter((s) => s.locationPolicy === pol).length;
  const byAudit = (st: NewsModuleStatus) =>
    NEWS_MODULE_AUDIT.filter((a) => a.status === st).length;
  return {
    date: GLOBAL_NEWS_DEXDB_DATE,
    wired: 0,
    canExecute: GLOBAL_NEWS_DEXDB_CAN_EXECUTE,
    news: {
      auditRows: NEWS_MODULE_AUDIT.length,
      alreadyInKeyless: byAudit('ALREADY_IN_KEYLESS'),
      keyStoredUntested: byAudit('KEY_STORED_UNTESTED'),
      tapQueueNotConnected: byAudit('TAP_QUEUE_NOT_CONNECTED'),
      linkOutOnly: byAudit('LINK_OUT_ONLY'),
      skip: byAudit('SKIP'),
      subjects: NEWS_SUBJECTS.length,
      seededRecords: GLOBAL_NEWS_RECORDS.length,
    },
    dexdb: {
      entityTypes: DEXDB_ENTITY_SPECS.length,
      relationEdges,
      noLocationTypes: byPolicy('NOT_APPLICABLE_DECENTRALIZED'),
      hqOnlyIfEvidenced: byPolicy('HQ_ONLY_IF_EVIDENCED'),
      physicalAssetOnlyIfEvidenced: byPolicy('PHYSICAL_ASSET_ONLY_IF_EVIDENCED'),
      operatorDeclaredOnly: byPolicy('OPERATOR_DECLARED_ONLY'),
      typesWithCanonicalMajor: DEXDB_ENTITY_SPECS.filter((s) => s.majorIds.length > 0).length,
      typesWithTaxonomyGap: DEXDB_ENTITY_SPECS.filter((s) => s.majorIds.length === 0).length,
      seededRecords: DEXDB_ENTITY_RECORDS.length,
    },
  };
}

/** Schema honesty validator: empty array means clean. */
export function globalNewsDexDbProblems(): string[] {
  const p: string[] = [];
  if (ENCYCLOPEDIA_FAMILIES.length !== 28) p.push(`canonical families ${ENCYCLOPEDIA_FAMILIES.length} != 28`);
  if (CANONICAL_60.length !== 60) p.push(`canonical majors ${CANONICAL_60.length} != 60`);
  if (DEX_CEX_OPERATIONAL_AREAS.length !== 35) p.push(`Lane D areas ${DEX_CEX_OPERATIONAL_AREAS.length} != 35`);
  if (DEXDB_ENTITY_SPECS.length !== 20) p.push(`entity types ${DEXDB_ENTITY_SPECS.length} != 20`);
  const familyIds = new Set(ENCYCLOPEDIA_FAMILIES.map((f) => f.id));
  const majorById = new Map(CANONICAL_60.map((m) => [m.id, m]));
  const areaIds = new Set(DEX_CEX_OPERATIONAL_AREAS.map((a) => a.id));
  const seen = new Set<string>();
  for (const s of DEXDB_ENTITY_SPECS) {
    if (seen.has(s.type)) p.push(`duplicate entity type ${s.type}`);
    seen.add(s.type);
    if (!DEXDB_ENTITY_TYPES.includes(s.type)) p.push(`${s.type}: not in the 20 entity types`);
    if (!areaIds.has(s.areaId)) p.push(`${s.type}: unknown Lane D area ${s.areaId}`);
    if (!s.alreadyIn || !s.gap || s.identityFields.length === 0) {
      p.push(`${s.type}: missing alreadyIn/gap/identityFields`);
    }
    for (const f of s.familyIds) if (!familyIds.has(f)) p.push(`${s.type}: unknown family ${f}`);
    for (const m of s.majorIds) {
      const major = majorById.get(m);
      if (!major) p.push(`${s.type}: unknown major ${m}`);
      else if (!s.familyIds.includes(major.family)) {
        p.push(`${s.type}: major ${m} family ${major.family} not in familyIds`);
      }
    }
    if (s.majorIds.length === 0 && !s.gap.startsWith('DISCOVERED gap')) {
      p.push(`${s.type}: no canonical major must be a DISCOVERED gap`);
    }
    if (s.relations.length < 2) p.push(`${s.type}: needs >=2 typed relations (interconnected)`);
    for (const r of s.relations) {
      if (!DEXDB_ENTITY_TYPES.includes(r.toType)) p.push(`${s.type}: relation to unknown type ${r.toType}`);
      if (r.toType === s.type) p.push(`${s.type}: self-relation ${r.relation} not allowed`);
    }
    if (s.state !== 'NOT_CONNECTED' || !s.faded || !s.inert || s.canExecute !== false) {
      p.push(`${s.type}: must ship faded/inert/NOT_CONNECTED, canExecute false`);
    }
  }
  for (const t of DEXDB_ENTITY_TYPES) if (!seen.has(t)) p.push(`missing entity type ${t}`);
  // Relations graph must be one connected component (undirected).
  const reached = new Set<DexDbEntityType>([DEXDB_ENTITY_TYPES[0]]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const t of [...reached]) {
      for (const n of dexDbNeighbours(t)) {
        if (!reached.has(n)) { reached.add(n); grew = true; }
      }
    }
  }
  if (reached.size !== DEXDB_ENTITY_TYPES.length) {
    p.push(`relations graph not connected: ${reached.size}/${DEXDB_ENTITY_TYPES.length} types reached`);
  }
  // News audit honesty.
  const auditIds = new Set<string>();
  for (const a of NEWS_MODULE_AUDIT) {
    if (auditIds.has(a.id)) p.push(`duplicate news audit id ${a.id}`);
    auditIds.add(a.id);
    if (!a.path.startsWith('src/')) p.push(`${a.id}: audit path must cite a src module`);
  }
  const guardian = NEWS_MODULE_AUDIT.find((a) => a.id === 'guardian');
  if (!guardian || guardian.status !== 'KEY_STORED_UNTESTED') {
    p.push('guardian must stay KEY_STORED_UNTESTED until a dated probe lands');
  }
  for (const id of ['gnews', 'mediastack']) {
    const row = NEWS_MODULE_AUDIT.find((a) => a.id === id);
    if (!row || row.status !== 'TAP_QUEUE_NOT_CONNECTED') {
      p.push(`${id} must stay TAP_QUEUE_NOT_CONNECTED until owner tap + probe`);
    }
  }
  if (GLOBAL_NEWS_RECORDS.length !== 0) p.push('news seed must stay empty until a wired leg fetches');
  if (DEXDB_ENTITY_RECORDS.length !== 0) p.push('entity seed must stay empty until discovery gates admit records');
  return p;
}
