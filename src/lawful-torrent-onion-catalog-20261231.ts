/* MTI6 lawful torrent + onion catalog 2026-12-31 (Daniel asked: can we get
 * stuff from torrent seeds, and anything from .onions).
 *
 * ANSWER BAKED IN AS LAW:
 * - Torrents: YES, lawful only — public domain / Creative Commons /
 *   open source / official datasets / Linux ISOs / Archive.org / academic
 *   datasets, each row with official source URL + licence named.
 *   NO pirated movies/music/games/software, no infringing tracker sites,
 *   no magnet links in this catalog. Seed/peer counts UNKNOWN (never
 *   invented, no dated swarm measurement taken). Bots never download or
 *   execute files; Daniel decides, verifies checksum/signature himself.
 * - Onion: catalog ONLY, by name/purpose, from clearnet official pages
 *   stating an onion service exists. NEVER_FETCH: MTI6 bots do not fetch,
 *   resolve, probe, or list actual onion addresses (copycat/phishing
 *   risk — Daniel takes any address only from the operator's own
 *   clearnet page, in Tor Browser himself). No darknet markets, forums,
 *   or contraband. Nothing here was fetched from any onion service.
 * Hookups are in the 113: E:bittorrent, F:tor-onion (REFUSED_FETCH).
 * Honest CATALOG/NOT_CONNECTED, connected/live 0, fallback ends NO_DATA,
 * execution DISABLED, no downloads, no signups. */
export const LAWFUL_TORRENT_ONION_EXECUTION = 'DISABLED' as const;
export function lawfulTorrentOnionCanExecute(): false { return false; }
export const TORRENT_LAW =
  'Lawful content only: public domain, Creative Commons, open source, official datasets, Linux ISOs, Archive.org, academic datasets. No pirated movies/music/games/software and no infringing tracker sites. Bots never download or execute files; Daniel decides and verifies checksum/signature from the official source.';
export const ONION_LAW =
  'NEVER_FETCH: bots never fetch, resolve, or probe any onion service and this catalog lists no onion addresses. Name/purpose only, sourced from clearnet official pages. Daniel takes any address only from the operator own clearnet page and uses Tor Browser himself. No darknet markets, forums, or contraband.';
export const LAWFUL_TORRENT_CATEGORIES = [
  'LINUX_ISO', 'PUBLIC_DOMAIN', 'CREATIVE_COMMONS', 'OPEN_SOURCE',
  'OFFICIAL_DATASET', 'ACADEMIC_DATASET', 'ARCHIVE',
] as const;
export type LawfulTorrentCategory = typeof LAWFUL_TORRENT_CATEGORIES[number];
export const LAWFUL_ONION_CATEGORIES = [
  'NEWS_MIRROR', 'SEARCH', 'WHISTLEBLOWER_TIPS', 'SOFTWARE_PROJECT',
  'CIVIL_LIBERTIES',
] as const;
export type LawfulOnionCategory = typeof LAWFUL_ONION_CATEGORIES[number];

export interface LawfulTorrentRow {
  id: string; name: string; category: LawfulTorrentCategory;
  hookupMethod: 'E:bittorrent'; licence: string; sourceUrl: string;
  seedCount: 'UNKNOWN'; peerCount: 'UNKNOWN';
  note: string; state: 'CATALOG' | 'NOT_CONNECTED';
  fallbacks: string[]; canExecute: false;
}
export interface LawfulOnionRow {
  id: string; name: string; category: LawfulOnionCategory;
  hookupMethod: 'F:tor-onion'; purpose: string;
  clearnetSourceUrl: string; fetchPolicy: 'NEVER_FETCH';
  note: string; state: 'CATALOG' | 'NOT_CONNECTED';
  fallbacks: string[]; canExecute: false;
}
const FB = ['OFFICIAL_CLEARNET_SOURCE', 'NO_DATA'];
type T = [string, LawfulTorrentCategory, string, string, string];
const TORRENT_ROWS: T[] = [
  ['Ubuntu official ISOs', 'LINUX_ISO', 'Free/open-source software (per-package licences; Ubuntu trademark policy applies)', 'https://ubuntu.com/download/alternative-downloads?hl=en-US', 'Official BitTorrent section for Desktop/Server images; TRAP verify SHA256SUMS signature from releases.ubuntu.com, never a third-party torrent site'],
  ['Debian official ISOs', 'LINUX_ISO', 'Free software (DFSG; per-package licences)', 'https://www.debian.org/CD/torrent-cd/', 'Official Debian CD/DVD/live torrent images; TRAP verify SHA512SUMS + signature, unofficial non-free firmware builds are a separate labelled choice'],
  ['Fedora official releases', 'LINUX_ISO', 'Free/open-source software (per-package licences)', 'https://fedoraproject.org/wiki/Distribution/Download/BitTorrent', 'Fedora project torrent tracker for releases; TRAP verify checksum/signature from Fedora, seeding after download is optional and uses bandwidth'],
  ['Linux Mint official ISOs', 'LINUX_ISO', 'Free/open-source software (per-package licences)', 'https://blog.linuxmint.com/?p=4731', 'Official release post torrent links per edition; TRAP anyone can fake an ISO, verify integrity/authenticity per linuxmint.com verify steps'],
  ['Kali Linux official images', 'LINUX_ISO', 'Free/open-source software (per-package licences)', 'https://www.kali.org/docs/introduction/download-official-kali-linux-images/', 'Official images as iso/img or torrent files; TRAP never download Kali from anywhere else, verify SHA256, security tools for lawful testing only'],
  ['Internet Archive item torrents', 'ARCHIVE', 'Varies per item (public domain / Creative Commons / other) — check item rights', 'https://blog.archive.org/2012/08/07/over-1000000-torrents-of-downloadable-books-music-and-movies/', 'Archive generates a torrent per eligible item incl Prelinger, LibriVox, live music; TRAP rights vary per item and restricted lending items have no torrent bypass'],
  ['Academic Torrents collections', 'ACADEMIC_DATASET', 'Per-dataset licence (check each dataset page)', 'https://academictorrents.com/collections.php', 'Research datasets/lectures collections; TRAP some collections contain sensitive/security/medical data with own terms, licence and lawful-use check per dataset before any use'],
  ['OpenStreetMap Planet file', 'OFFICIAL_DATASET', 'ODbL (Open Database License, attribution + share-alike)', 'https://wiki.openstreetmap.org/w/index.php?title=Planet.osm&oldid=2915086', 'Weekly planet.osm PBF/XML with official torrent files and RSS; TRAP huge file (tens of GB compressed), verify md5, ODbL obligations on derived databases'],
  ['Wikimedia data dump torrents', 'OFFICIAL_DATASET', 'CC BY-SA / GFDL for wiki text (per-project terms)', 'https://meta.wikimedia.org/wiki/Data_dump_torrents', 'Unofficial listing of user-created dump torrents (BitTorrent not officially used by Wikimedia); TRAP verify checksum at dumps.wikimedia.org, dumps are huge and not backups'],
  ['LibriVox public domain audiobooks', 'PUBLIC_DOMAIN', 'Public domain dedication (US; check local law elsewhere)', 'https://wiki.librivox.org/index.php?title=How_To_Get_LibriVox_Audio_Files', 'Volunteer recordings of public-domain texts, torrent per book via Internet Archive; TRAP public-domain status is US-based, other countries may differ'],
  ['Blender Sintel open movie', 'CREATIVE_COMMONS', 'CC BY 3.0 (attribution required)', 'https://durian.blender.org/wp-content/content/download.html', 'Blender Foundation open movie with BitTorrent file options; TRAP keep attribution/licence with any reuse, old project page links may move to Blender Studio'],
];
export const LAWFUL_TORRENT_CATALOG: LawfulTorrentRow[] = TORRENT_ROWS.map(
  ([name, category, licence, sourceUrl, note], i) => ({
    id: `lawful-torrent-${i + 1}`, name, category,
    hookupMethod: 'E:bittorrent', licence, sourceUrl,
    seedCount: 'UNKNOWN', peerCount: 'UNKNOWN', note,
    state: 'CATALOG', fallbacks: [...FB], canExecute: false,
  }),
);
type O = [string, LawfulOnionCategory, string, string, string];
const ONION_ROWS: O[] = [
  ['Tor Project onion services', 'SOFTWARE_PROJECT', 'Tor Project own sites/downloads/docs via onion services', 'https://onion.torproject.org/', 'Clearnet index lists onion services run by the Tor Project; NEVER_FETCH by bots, Daniel reads the index himself'],
  ['Debian onion services', 'SOFTWARE_PROJECT', 'Debian websites and package/security archives via onion services', 'https://onion.debian.org/', 'Clearnet index lists onion services run by Debian; NEVER_FETCH by bots, apt-over-Tor is Daniel own setup choice'],
  ['BBC News onion mirror', 'NEWS_MIRROR', 'BBC international news for readers where BBC is blocked/restricted', 'https://www.bbc.com/news/technology-50150981', 'BBC announced its onion mirror on its own clearnet page; NEVER_FETCH by bots, UK-only content/iPlayer not included'],
  ['DuckDuckGo onion search', 'SEARCH', 'Private search reachable inside Tor (Onionize in Tor Browser)', 'https://duckduckgo.com/', 'Default Tor Browser search with onion option; NEVER_FETCH by bots, it is not a darknet index'],
  ['SecureDrop whistleblower system', 'WHISTLEBLOWER_TIPS', 'Open-source anonymous source-to-newsroom submission via onion services', 'https://docs.securedrop.org/en/stable/what_is_securedrop.html', 'Each newsroom runs its own instance; NEVER_FETCH by bots, address only from that newsroom own clearnet page/directory'],
  ['EFF onion sites', 'CIVIL_LIBERTIES', 'EFF, Certbot and Surveillance Self-Defense via onion addresses', 'https://www.eff.org/deeplinks/2023/04/eff-now-has-tor-onions', 'EFF announced onion addresses on its own clearnet site; NEVER_FETCH by bots'],
  ['Guardian onion service', 'NEWS_MIRROR', 'Guardian news via onion service', 'https://forum.torproject.org/t/guardian-launches-tor-onion-service-also-bbc-nytimes/3507', 'Launch noted on Tor Project forum; NEVER_FETCH by bots, confirm current address on Guardian own clearnet site'],
  ['ProPublica SecureDrop tips', 'WHISTLEBLOWER_TIPS', 'Anonymous tips/documents to ProPublica journalists via SecureDrop', 'https://www.propublica.org/tips', 'Tips page on clearnet lists SecureDrop route; NEVER_FETCH by bots, reading mirror status changed over time so tips route only catalogued'],
];
export const LAWFUL_ONION_CATALOG: LawfulOnionRow[] = ONION_ROWS.map(
  ([name, category, purpose, clearnetSourceUrl, note], i) => ({
    id: `lawful-onion-${i + 1}`, name, category,
    hookupMethod: 'F:tor-onion', purpose, clearnetSourceUrl,
    fetchPolicy: 'NEVER_FETCH', note,
    state: 'CATALOG', fallbacks: [...FB], canExecute: false,
  }),
);
export function lawfulTorrentOnionCounts() {
  const byTorrentCategory: Record<string, number> = {};
  for (const r of LAWFUL_TORRENT_CATALOG) byTorrentCategory[r.category] = (byTorrentCategory[r.category] ?? 0) + 1;
  const byOnionCategory: Record<string, number> = {};
  for (const r of LAWFUL_ONION_CATALOG) byOnionCategory[r.category] = (byOnionCategory[r.category] ?? 0) + 1;
  return {
    torrents: LAWFUL_TORRENT_CATALOG.length,
    onions: LAWFUL_ONION_CATALOG.length,
    total: LAWFUL_TORRENT_CATALOG.length + LAWFUL_ONION_CATALOG.length,
    byTorrentCategory, byOnionCategory,
    hookups: ['E:bittorrent', 'F:tor-onion'],
    seedCountsKnown: 0, onionAddressesListed: 0, onionFetched: 0,
    connected: 0, live: 0, execution: LAWFUL_TORRENT_ONION_EXECUTION,
  };
}
const ONION_ADDRESS_RE = /\b[a-z2-7]{16,56}\.onion\b/i;
const BANNED = ['magnet:', 'thepiratebay', '1337x', 'rarbg', 'darknet market', 'contraband for sale'];
export function lawfulTorrentOnionProblems(): string[] {
  const p: string[] = [];
  const all = [...LAWFUL_TORRENT_CATALOG, ...LAWFUL_ONION_CATALOG];
  if (new Set(all.map((r) => r.id)).size !== all.length) p.push('duplicate ids');
  if (new Set(all.map((r) => r.name.toLowerCase())).size !== all.length) p.push('duplicate names');
  for (const r of LAWFUL_TORRENT_CATALOG) {
    if (!LAWFUL_TORRENT_CATEGORIES.includes(r.category)) p.push(`${r.id} bad category`);
    if (!r.licence || r.licence.length < 8) p.push(`${r.id} licence missing`);
    if (!r.sourceUrl.startsWith('https://')) p.push(`${r.id} source not https`);
    if (r.seedCount !== 'UNKNOWN' || r.peerCount !== 'UNKNOWN') p.push(`${r.id} swarm count invented`);
    if (r.hookupMethod !== 'E:bittorrent') p.push(`${r.id} hookup`);
  }
  for (const r of LAWFUL_ONION_CATALOG) {
    if (!LAWFUL_ONION_CATEGORIES.includes(r.category)) p.push(`${r.id} bad category`);
    if (r.fetchPolicy !== 'NEVER_FETCH') p.push(`${r.id} fetch policy`);
    if (!r.clearnetSourceUrl.startsWith('https://')) p.push(`${r.id} clearnet source not https`);
    if (r.hookupMethod !== 'F:tor-onion') p.push(`${r.id} hookup`);
  }
  for (const r of all) {
    const blob = JSON.stringify(r).toLowerCase();
    if (ONION_ADDRESS_RE.test(blob)) p.push(`${r.id} lists an onion address`);
    for (const b of BANNED) if (blob.includes(b)) p.push(`${r.id} banned term ${b}`);
    if (r.fallbacks[r.fallbacks.length - 1] !== 'NO_DATA') p.push(`${r.id} fallback`);
    if (r.canExecute !== false) p.push(`${r.id} canExecute`);
  }
  if (!ONION_LAW.includes('NEVER_FETCH')) p.push('onion law missing NEVER_FETCH');
  if (!TORRENT_LAW.toLowerCase().includes('no pirated')) p.push('torrent law missing piracy ban');
  return p;
}
