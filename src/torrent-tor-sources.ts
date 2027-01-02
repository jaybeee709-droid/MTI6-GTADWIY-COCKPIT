/* MTI6 Lane G torrent + Tor source categories (2027-01-02).
 *
 * Repo-first: the lawful examples already exist and are NOT rebuilt
 * here — src/lawful-torrent-onion-catalog-20261231.ts holds 11 torrent
 * + 8 onion rows (licence + official https source each, seed/peer
 * UNKNOWN, no magnet links, onion NEVER_FETCH, no onion addresses).
 * Hookup methods E:bittorrent / E:ipfs / F:tor-onion and the zero-
 * hookup IPFS-Kubo / WebTorrent provider rows also already exist.
 *
 * What this module adds is the CATEGORY layer over that catalog:
 * one row per lawful source category (torrent / IPFS / WebTorrent
 * metadata, Tor official onion), each mapped to the Universal
 * Connector (provider category + connection family + auth class
 * A-G, validated by profileProblems), with hash-metadata-only rules
 * and honest wired/catalog/faded/gap counts. Example counts are
 * DERIVED from the Dec 31 catalog, never restated by hand.
 *
 * Law, unchanged: public-domain / open datasets only; hash metadata
 * only (infohash/CID recorded as UNKNOWN until verified from the
 * official source — no magnet links, ever, for anything); no
 * downloading untrusted payloads in app, bots never download or
 * execute files; Tor rows are official onion services of public
 * agencies / news / platforms catalogued by name with a clearnet
 * official source, link-out only for the owner in Tor Browser —
 * bots NEVER_FETCH, no onion address listed, no darknet markets or
 * private services. Faded until verified. Execution DISABLED.
 * Erasable TS only. */

import {
  LAWFUL_TORRENT_CATALOG, LAWFUL_ONION_CATALOG,
  LAWFUL_TORRENT_CATEGORIES, LAWFUL_ONION_CATEGORIES,
  lawfulTorrentOnionProblems,
} from './lawful-torrent-onion-catalog-20261231.ts';
import {
  PROVIDER_CATEGORIES, profileProblems,
  type AuthClass, type ConnectionFamily, type UniversalConnectorProfile,
} from './universal-connector-registry.ts';

export const TORRENT_TOR_EXECUTION = 'DISABLED' as const;
export function torrentTorCanExecute(): false { return false; }

export const TORRENT_TOR_LAW = [
  'Lawful only: public-domain, Creative Commons, open-source, official and academic datasets, open archives. No pirated or private content, no infringing tracker/index sites.',
  'Hash metadata only: an infohash or CID may be catalogued only after verification against the official source page, with licence, source and date attached. No magnet links are listed for anything. Until verified the hash is UNKNOWN_NOT_RECORDED.',
  'No payloads in app: MTI6 never downloads, seeds, pins, or executes torrent/IPFS/WebTorrent content. The owner decides, outside the app, and verifies checksum/signature from the official source.',
  'Tor link-out only: official onion services of public agencies, newsrooms and platforms, catalogued by name from clearnet official pages. Bots NEVER_FETCH any onion service and no onion address is listed; the owner takes any address only from the operator clearnet page and uses Tor Browser himself. No darknet markets, forums, or private services.',
  'Faded until verified: a category is bright only with a dated verification (licence + source + hash/address provenance). Nothing here is wired, connected, or live.',
] as const;

/* ---- Hash-metadata-only record shape ----
 * The only torrent/IPFS data MTI6 may ever hold. Every value starts
 * UNKNOWN_NOT_RECORDED and may be filled only from the official
 * source page (never a tracker/index), with licence + date. There
 * is deliberately no magnet, tracker, peer, or payload field. */
export interface HashMetadataRecord {
  kind: 'BITTORRENT_INFOHASH' | 'IPFS_CID' | 'WEBTORRENT_INFOHASH';
  hash: 'UNKNOWN_NOT_RECORDED';        // filled only when verified, see below
  licence: string;                      // per-item licence, travels with data
  officialSourceUrl: string;            // https page the hash was verified on
  verifiedAt: string | null;            // ISO date, null = unverified = faded
  fileCount: 'UNKNOWN_NOT_RECORDED';
  totalBytes: 'UNKNOWN_NOT_RECORDED';
  seedCount: 'UNKNOWN';                 // swarm counts never invented
  peerCount: 'UNKNOWN';
  magnet: 'NEVER_LISTED';
  payload: 'NEVER_DOWNLOADED_IN_APP';
}
export const HASH_METADATA_RULES = [
  'Verify the hash on the official source page itself; a third-party index listing is not verification.',
  'Licence, official source and verification date are mandatory before a hash leaves UNKNOWN_NOT_RECORDED.',
  'A hash proves content identity only — never licence, safety, or that the content is lawful to use.',
  'No magnet links, tracker URLs, peer lists, or payload bytes are stored, displayed, or fetched.',
  'IPFS pinning and WebTorrent seeding are writes with cost/bandwidth and IP exposure: owner ruling, never automatic.',
] as const;

/* ---- Source category rows ---- */
export type TorrentTorLane = 'TORRENT' | 'IPFS_WEBTORRENT' | 'TOR_ONION';
export type TorrentTorState = 'CATALOG' | 'FADED' | 'GAP';
export interface TorrentTorSource {
  id: string;
  lane: TorrentTorLane;
  category: string;            // Dec 31 category id, or new category id
  label: string;
  state: TorrentTorState;      // CATALOG = verified examples on record
  wired: false;                // nothing in this lane is ever wired today
  examples: string[];          // derived from Dec 31 catalog, or named target
  licenceLabel: string;
  officialSourceUrl: string;   // clearnet https only, never an onion address
  cataloguedAt: string;        // ISO date this row entered the catalog
  verificationOwed: string | null; // non-null on every FADED/GAP row
  hashKind: 'INFOHASH' | 'CID' | 'NONE_ONION_LINK_OUT';
  fetchPolicy: 'METADATA_ONLY_NO_PAYLOAD' | 'NEVER_FETCH_LINK_OUT_ONLY';
  hookupMethod: 'E:bittorrent' | 'E:ipfs' | 'F:tor-onion';
  /* Universal Connector mapping */
  providerCategory: string;    // one of PROVIDER_CATEGORIES ids
  family: ConnectionFamily;
  authClass: AuthClass;
  fallbacks: string[];
  canExecute: false;
}
const FB = ['OFFICIAL_CLEARNET_SOURCE', 'NO_DATA'];
const torrentExamples = (cat: string): string[] =>
  LAWFUL_TORRENT_CATALOG.filter((r) => r.category === cat).map((r) => r.name);
const onionExamples = (cat: string): string[] =>
  LAWFUL_ONION_CATALOG.filter((r) => r.category === cat).map((r) => r.name);
const firstTorrentUrl = (cat: string): string =>
  LAWFUL_TORRENT_CATALOG.find((r) => r.category === cat)?.sourceUrl
  ?? 'https://opensource.org/';
const firstOnionUrl = (cat: string): string =>
  LAWFUL_ONION_CATALOG.find((r) => r.category === cat)?.clearnetSourceUrl
  ?? 'https://onion.torproject.org/';

type RowSpec = Pick<TorrentTorSource,
  'id' | 'lane' | 'category' | 'label' | 'licenceLabel' | 'providerCategory'> &
  Partial<TorrentTorSource>;
const row = (s: RowSpec): TorrentTorSource => {
  const isOnion = s.lane === 'TOR_ONION';
  const examples = s.examples ?? (isOnion
    ? onionExamples(s.category) : torrentExamples(s.category));
  const state: TorrentTorState = s.state
    ?? (examples.length ? 'CATALOG' : 'GAP');
  return {
    state, wired: false, examples,
    officialSourceUrl: s.officialSourceUrl ?? (isOnion
      ? firstOnionUrl(s.category) : firstTorrentUrl(s.category)),
    cataloguedAt: s.cataloguedAt ?? '2026-12-31',
    verificationOwed: s.verificationOwed
      ?? (state === 'CATALOG' ? null
        : 'No verified lawful example on record yet; add only with licence, official source and date.'),
    hashKind: s.hashKind ?? (isOnion ? 'NONE_ONION_LINK_OUT' : 'INFOHASH'),
    fetchPolicy: s.fetchPolicy ?? (isOnion
      ? 'NEVER_FETCH_LINK_OUT_ONLY' : 'METADATA_ONLY_NO_PAYLOAD'),
    hookupMethod: s.hookupMethod ?? (isOnion ? 'F:tor-onion' : 'E:bittorrent'),
    family: s.family ?? (isOnion ? 'MANUAL_IMPORT' : 'FILE_DATASET'),
    authClass: s.authClass ?? (isOnion ? 'G' : 'A'),
    fallbacks: [...FB], canExecute: false,
    id: s.id, lane: s.lane, category: s.category, label: s.label,
    licenceLabel: s.licenceLabel, providerCategory: s.providerCategory,
  };
};

/* Torrent categories: the 7 Dec 31 categories, counts derived.
 * OPEN_SOURCE has no Dec 31 example, so it lands GAP honestly. */
const TORRENT_ROWS: TorrentTorSource[] = [
  row({ id: 'torrent-linux-iso', lane: 'TORRENT', category: 'LINUX_ISO',
    label: 'Official Linux ISO torrents (Ubuntu/Debian/Fedora/Mint/Kali class)',
    licenceLabel: 'Free/open-source software, per-package licences; verify signed checksums',
    providerCategory: 'code-dev' }),
  row({ id: 'torrent-public-domain', lane: 'TORRENT', category: 'PUBLIC_DOMAIN',
    label: 'Public-domain works via torrent (LibriVox class)',
    licenceLabel: 'Public domain dedication (US; check local law elsewhere)',
    providerCategory: 'knowledge-education' }),
  row({ id: 'torrent-creative-commons', lane: 'TORRENT', category: 'CREATIVE_COMMONS',
    label: 'Creative Commons open media (Blender open-movie class)',
    licenceLabel: 'CC licence per work, attribution travels with reuse',
    providerCategory: 'knowledge-education' }),
  row({ id: 'torrent-open-source', lane: 'TORRENT', category: 'OPEN_SOURCE',
    label: 'Open-source release torrents beyond Linux ISOs',
    licenceLabel: 'Per-project open-source licence, to be named per example',
    providerCategory: 'code-dev' }),
  row({ id: 'torrent-official-dataset', lane: 'TORRENT', category: 'OFFICIAL_DATASET',
    label: 'Official dataset torrents (OSM Planet, Wikimedia dumps class)',
    licenceLabel: 'ODbL for OSM; CC BY-SA/GFDL for wiki text; per-dataset terms',
    providerCategory: 'maps-geo' }),
  row({ id: 'torrent-academic-dataset', lane: 'TORRENT', category: 'ACADEMIC_DATASET',
    label: 'Academic Torrents research datasets',
    licenceLabel: 'Per-dataset licence; sensitive collections carry own terms',
    providerCategory: 'knowledge-education' }),
  row({ id: 'torrent-open-archive', lane: 'TORRENT', category: 'ARCHIVE',
    label: 'Open archive item torrents (Internet Archive class)',
    licenceLabel: 'Varies per item (public domain / CC / other) — check item rights',
    providerCategory: 'knowledge-education' }),
];

/* IPFS / WebTorrent: metadata catalog only. Repo state today is
 * mention + zero-hookup provider rows, no verified CID/infohash,
 * so both rows are FADED until a lawful dataset is verified. */
const IPFS_WEBTORRENT_ROWS: TorrentTorSource[] = [
  row({ id: 'ipfs-open-dataset-metadata', lane: 'IPFS_WEBTORRENT',
    category: 'IPFS_OPEN_DATASET', state: 'FADED', examples: [],
    label: 'IPFS public-domain/open dataset CID metadata catalog',
    licenceLabel: 'Per-dataset licence, named before any CID is recorded',
    officialSourceUrl: 'https://docs.ipfs.tech/',
    cataloguedAt: '2027-01-02', hashKind: 'CID', hookupMethod: 'E:ipfs',
    providerCategory: 'government-open-data',
    verificationOwed: 'No CID verified in repo (E:ipfs is MENTION_ONLY, Kubo row is zero-hookup). Verify a lawful open dataset CID on its official page, with licence and date; gateway reads and pinning stay gated.' }),
  row({ id: 'webtorrent-open-media-metadata', lane: 'IPFS_WEBTORRENT',
    category: 'WEBTORRENT_OPEN_MEDIA', state: 'FADED', examples: [],
    label: 'WebTorrent lawful open-media infohash metadata catalog',
    licenceLabel: 'Per-work open licence, named before any infohash is recorded',
    officialSourceUrl: 'https://webtorrent.io/docs/',
    cataloguedAt: '2027-01-02', hookupMethod: 'E:bittorrent',
    providerCategory: 'knowledge-education',
    verificationOwed: 'No infohash verified in repo (WebTorrent row is zero-hookup, browser WebRTC peers only, IP exposed). Verify a lawful open-media infohash on its official page; no in-browser payload streaming is wired.' }),
];

/* Tor categories: the 5 Dec 31 categories (derived), plus public-
 * agency and major-platform official onion services and an open-
 * dataset onion mirror gap. New named services are FADED: known
 * official, but current clearnet announcement + date must be
 * verified before promotion to CATALOG. No address is ever listed. */
const TOR_ROWS: TorrentTorSource[] = [
  row({ id: 'tor-news-mirror', lane: 'TOR_ONION', category: 'NEWS_MIRROR',
    label: 'News onion mirrors (BBC/Guardian class)',
    licenceLabel: 'Publisher terms; reading mirror only, link-out',
    providerCategory: 'news-media' }),
  row({ id: 'tor-search', lane: 'TOR_ONION', category: 'SEARCH',
    label: 'Onion search (DuckDuckGo class)',
    licenceLabel: 'Provider terms; not a darknet index',
    providerCategory: 'security-identity' }),
  row({ id: 'tor-whistleblower-tips', lane: 'TOR_ONION', category: 'WHISTLEBLOWER_TIPS',
    label: 'Whistleblower tip onion services (SecureDrop/ProPublica class)',
    licenceLabel: 'Newsroom terms; address only from newsroom clearnet page',
    providerCategory: 'news-media' }),
  row({ id: 'tor-software-project', lane: 'TOR_ONION', category: 'SOFTWARE_PROJECT',
    label: 'Software project onion services (Tor Project/Debian class)',
    licenceLabel: 'Project terms; clearnet index names the services',
    providerCategory: 'code-dev' }),
  row({ id: 'tor-civil-liberties', lane: 'TOR_ONION', category: 'CIVIL_LIBERTIES',
    label: 'Civil-liberties onion sites (EFF class)',
    licenceLabel: 'Publisher terms; announced on clearnet site',
    providerCategory: 'security-identity' }),
  row({ id: 'tor-public-agency', lane: 'TOR_ONION', category: 'PUBLIC_AGENCY',
    state: 'FADED', examples: ['CIA official onion site (named target, unverified)'],
    label: 'Public agency official onion services (CIA class)',
    licenceLabel: 'Agency terms; public information service only',
    officialSourceUrl: 'https://www.cia.gov/',
    cataloguedAt: '2027-01-02', providerCategory: 'government-open-data',
    verificationOwed: 'Known official service, but no dated clearnet announcement is on record in repo. Verify the current official announcement page and date on cia.gov before CATALOG; address only from that page, never listed here.' }),
  row({ id: 'tor-major-platform', lane: 'TOR_ONION', category: 'MAJOR_PLATFORM',
    state: 'FADED', examples: ['Facebook official onion site (named target, unverified)'],
    label: 'Major platform official onion services (Facebook class)',
    licenceLabel: 'Platform terms; owner account use is his own Tor Browser choice',
    officialSourceUrl: 'https://www.facebook.com/',
    cataloguedAt: '2027-01-02', providerCategory: 'communication-social',
    verificationOwed: 'Known official service, but no dated clearnet announcement is on record in repo. Verify the current official announcement and date before CATALOG; address only from the operator page, never listed here.' }),
  row({ id: 'tor-open-dataset-mirror', lane: 'TOR_ONION', category: 'OPEN_DATASET_MIRROR',
    state: 'GAP', examples: [],
    label: 'Open dataset / public archive onion mirrors',
    licenceLabel: 'Per-dataset open licence, to be named per example',
    officialSourceUrl: 'https://onion.torproject.org/',
    cataloguedAt: '2027-01-02', providerCategory: 'government-open-data',
    verificationOwed: 'No verified official dataset onion mirror on record. Add only from the dataset operator clearnet page, with licence and date.' }),
];

export const TORRENT_TOR_SOURCES: TorrentTorSource[] = [
  ...TORRENT_ROWS, ...IPFS_WEBTORRENT_ROWS, ...TOR_ROWS,
];

/* ---- Universal Connector profiles, one per category row ----
 * Auth A (public, no key) + FILE_DATASET for torrent/IPFS/WebTorrent
 * metadata; auth G (manual import / owner link-out) + MANUAL_IMPORT
 * for Tor, per the registry rule that G is the manual-import class.
 * Status is CATALOG_ONLY / LINK_OUT_ONLY: faded by design, bright
 * only after dated verification this module does not claim. */
export const TORRENT_TOR_PROFILES: UniversalConnectorProfile[] =
  TORRENT_TOR_SOURCES.map((r) => ({
    id: `torrent-tor-${r.id}`,
    provider: r.label,
    officialSite: r.officialSourceUrl,
    docs: null, repo: null,
    category: r.providerCategory,
    family: r.family,
    capabilities: r.lane === 'TOR_ONION'
      ? ['official-onion-catalog-by-name', 'owner-link-out-only']
      : ['lawful-hash-metadata-catalog', 'licence-source-date-labels'],
    coverage: r.examples.length
      ? `Catalogued examples: ${r.examples.join('; ')}`
      : 'No verified example yet — UNKNOWN, never implied coverage',
    authClass: r.authClass,
    licence: r.state === 'CATALOG' ? 'OPEN_LICENCE' : 'UNKNOWN_NOT_RECORDED',
    commercialUse: 'UNKNOWN_NOT_RECORDED',
    rateLimits: 'Unmeasured; nothing is fetched, so no quota is consumed',
    freshness: 'STATIC',
    permissions: r.lane === 'TOR_ONION'
      ? ['catalog by name only; owner link-out in Tor Browser']
      : ['hash metadata only; no download, seed, pin, or execute'],
    fallbacks: ['official clearnet source', 'NO_DATA'],
    health: 'UNMEASURED', healthCheckedAt: null,
    securityNotes: r.lane === 'TOR_ONION'
      ? 'NEVER_FETCH: bots never fetch/resolve/probe onion services; no address listed (copycat/phishing risk).'
      : 'Untrusted payloads are never downloaded in app; hash proves identity, not licence or safety.',
    status: r.lane === 'TOR_ONION' ? 'LINK_OUT_ONLY' : 'CATALOG_ONLY',
    networkState: 'No network leg wired (wired 0)',
    applicationState: `${r.state} category row, catalogued ${r.cataloguedAt}; not connected, not live`,
    envName: null,
    noApiPath: r.lane === 'TOR_ONION' ? 'LINK_OUT' : 'CATALOG_ONLY',
    gateNote: r.verificationOwed
      ?? 'Faded by design: catalog/metadata only; bright needs dated per-item verification (licence + source + hash provenance).',
    claimsLiveApi: false,
  }));

export function torrentTorSourceCounts(
  rows: TorrentTorSource[] = TORRENT_TOR_SOURCES,
) {
  const by = (f: (r: TorrentTorSource) => boolean) => rows.filter(f).length;
  const wired = by((r) => (r.wired as boolean) === true);
  const catalog = by((r) => r.state === 'CATALOG');
  const faded = by((r) => r.state === 'FADED');
  const gap = by((r) => r.state === 'GAP');
  return {
    total: rows.length, wired, catalog, faded, gap,
    partsSum: wired + catalog + faded + gap,
    torrentCategories: by((r) => r.lane === 'TORRENT'),
    ipfsWebtorrentCategories: by((r) => r.lane === 'IPFS_WEBTORRENT'),
    torCategories: by((r) => r.lane === 'TOR_ONION'),
    cataloguedTorrentExamples: LAWFUL_TORRENT_CATALOG.length,
    cataloguedOnionExamples: LAWFUL_ONION_CATALOG.length,
    magnetLinksListed: 0, onionAddressesListed: 0,
    payloadsDownloaded: 0, onionFetched: 0,
    connected: 0, live: 0, execution: TORRENT_TOR_EXECUTION,
  };
}

const ONION_ADDRESS_RE = /\b[a-z2-7]{16,56}\.onion\b/i;
const BANNED = ['magnet:', 'thepiratebay', '1337x', 'rarbg',
  'darknet market', 'contraband for sale', 'seedbox'];
export function torrentTorSourceProblems(
  rows: TorrentTorSource[] = TORRENT_TOR_SOURCES,
  profiles: UniversalConnectorProfile[] = TORRENT_TOR_PROFILES,
): string[] {
  const p: string[] = [];
  p.push(...lawfulTorrentOnionProblems().map((x) => `dec31-catalog: ${x}`));
  if (new Set(rows.map((r) => r.id)).size !== rows.length) p.push('duplicate ids');
  const cats = new Set(PROVIDER_CATEGORIES.map((c) => c.id));
  for (const r of rows) {
    if (r.wired !== false || r.canExecute !== false) p.push(`${r.id} wired/execute`);
    if (!cats.has(r.providerCategory)) p.push(`${r.id} unknown provider category`);
    if (!r.officialSourceUrl.startsWith('https://')) p.push(`${r.id} source not https clearnet`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(r.cataloguedAt)) p.push(`${r.id} cataloguedAt date`);
    if (!r.licenceLabel || r.licenceLabel.length < 8) p.push(`${r.id} licence label`);
    if (r.fallbacks[r.fallbacks.length - 1] !== 'NO_DATA') p.push(`${r.id} fallback`);
    if (r.state === 'CATALOG' && !r.examples.length) p.push(`${r.id} CATALOG without examples`);
    if (r.state === 'GAP' && r.examples.length) p.push(`${r.id} GAP with examples`);
    if (r.state !== 'CATALOG' && !r.verificationOwed) p.push(`${r.id} faded/gap without verification owed`);
    if (r.lane === 'TOR_ONION') {
      if (r.fetchPolicy !== 'NEVER_FETCH_LINK_OUT_ONLY') p.push(`${r.id} onion fetch policy`);
      if (r.hashKind !== 'NONE_ONION_LINK_OUT') p.push(`${r.id} onion hash kind`);
      if (r.authClass !== 'G' || r.family !== 'MANUAL_IMPORT') p.push(`${r.id} onion auth/family must be G/MANUAL_IMPORT`);
      if (r.hookupMethod !== 'F:tor-onion') p.push(`${r.id} onion hookup`);
    } else {
      if (r.fetchPolicy !== 'METADATA_ONLY_NO_PAYLOAD') p.push(`${r.id} payload policy`);
      if (r.authClass !== 'A' || r.family !== 'FILE_DATASET') p.push(`${r.id} torrent auth/family must be A/FILE_DATASET`);
    }
    const blob = JSON.stringify(r).toLowerCase();
    if (ONION_ADDRESS_RE.test(blob)) p.push(`${r.id} lists an onion address`);
    for (const b of BANNED) if (blob.includes(b)) p.push(`${r.id} banned term ${b}`);
  }
  /* Derived-example honesty: Dec 31 categories must match exactly. */
  for (const cat of LAWFUL_TORRENT_CATEGORIES) {
    const r = rows.find((x) => x.lane === 'TORRENT' && x.category === cat);
    if (!r) { p.push(`torrent category ${cat} missing`); continue; }
    if (JSON.stringify(r.examples) !== JSON.stringify(torrentExamples(cat)))
      p.push(`${r.id} examples drifted from Dec 31 catalog`);
  }
  for (const cat of LAWFUL_ONION_CATEGORIES) {
    const r = rows.find((x) => x.lane === 'TOR_ONION' && x.category === cat);
    if (!r) { p.push(`onion category ${cat} missing`); continue; }
    if (JSON.stringify(r.examples) !== JSON.stringify(onionExamples(cat)))
      p.push(`${r.id} examples drifted from Dec 31 catalog`);
  }
  if (profiles.length !== rows.length) p.push('one Universal Connector profile per row');
  for (const prof of profiles) p.push(...profileProblems(prof));
  const c = torrentTorSourceCounts(rows);
  if (c.wired !== 0) p.push('wired must be 0');
  if (c.partsSum !== c.total) p.push('wired+catalog+faded+gap must sum to total');
  if (!TORRENT_TOR_LAW.join(' ').includes('NEVER_FETCH')) p.push('law missing NEVER_FETCH');
  if (!HASH_METADATA_RULES.join(' ').includes('No magnet links')) p.push('hash rules missing magnet ban');
  if (torrentTorCanExecute() !== false) p.push('execution must stay DISABLED');
  return p;
}
