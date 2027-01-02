// Lane G torrent + Tor source categories test (Jan 2, 2027).
// Plain node, type-strip import pattern as nyc-whole-coverage-test.
import { readFileSync } from 'node:fs';
import * as T from '../src/torrent-tor-sources.ts';
import {
  LAWFUL_TORRENT_CATALOG, LAWFUL_ONION_CATALOG,
} from '../src/lawful-torrent-onion-catalog-20261231.ts';
import { PROVIDER_CATEGORIES, AUTH_CLASSES, profileProblems }
  from '../src/universal-connector-registry.ts';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}`); };

check('problems() empty', T.torrentTorSourceProblems().length === 0);
const c = T.torrentTorSourceCounts();
console.log(JSON.stringify(c));
for (const r of T.TORRENT_TOR_SOURCES)
  console.log(r.id, r.lane, r.state, `examples=${r.examples.length}`,
    `${r.providerCategory}/${r.family}/auth-${r.authClass}`);

check('counts wired0 + catalog11 + faded4 + gap2 = total17',
  c.wired === 0 && c.catalog === 11 && c.faded === 4 && c.gap === 2
  && c.total === 17 && c.partsSum === c.total);
check('lanes: torrent7 + ipfs/webtorrent2 + tor8 = 17',
  c.torrentCategories === 7 && c.ipfsWebtorrentCategories === 2
  && c.torCategories === 8);
check('examples derived from Dec31 catalog (11 torrent + 8 onion, not restated)',
  c.cataloguedTorrentExamples === LAWFUL_TORRENT_CATALOG.length
  && c.cataloguedOnionExamples === LAWFUL_ONION_CATALOG.length
  && T.TORRENT_TOR_SOURCES.filter((r) => r.lane === 'TORRENT')
    .reduce((n, r) => n + r.examples.length, 0) === 11
  && T.TORRENT_TOR_SOURCES.filter((r) => r.cataloguedAt === '2026-12-31'
    && r.lane === 'TOR_ONION')
    .reduce((n, r) => n + r.examples.length, 0) === 8);
check('named lawful examples present: IA/Wikimedia/OSM/Academic + ProPublica',
  ['Internet Archive item torrents', 'Wikimedia data dump torrents',
   'OpenStreetMap Planet file', 'Academic Torrents collections',
   'ProPublica SecureDrop tips']
    .every((n) => T.TORRENT_TOR_SOURCES.some((r) => r.examples.includes(n))));
check('OPEN_SOURCE torrent category is honest GAP (0 examples)',
  (() => { const r = T.TORRENT_TOR_SOURCES.find((x) => x.id === 'torrent-open-source');
    return r.state === 'GAP' && r.examples.length === 0 && !!r.verificationOwed; })());
check('IPFS + WebTorrent metadata rows FADED, hash kinds CID/INFOHASH, no payload',
  ['ipfs-open-dataset-metadata', 'webtorrent-open-media-metadata'].every((id) => {
    const r = T.TORRENT_TOR_SOURCES.find((x) => x.id === id);
    return r.state === 'FADED' && r.examples.length === 0
      && r.fetchPolicy === 'METADATA_ONLY_NO_PAYLOAD' && !!r.verificationOwed;
  })
  && T.TORRENT_TOR_SOURCES.find((x) => x.id === 'ipfs-open-dataset-metadata').hashKind === 'CID');
check('CIA + Facebook official onion FADED until dated clearnet verification',
  ['tor-public-agency', 'tor-major-platform'].every((id) => {
    const r = T.TORRENT_TOR_SOURCES.find((x) => x.id === id);
    return r.state === 'FADED' && r.fetchPolicy === 'NEVER_FETCH_LINK_OUT_ONLY'
      && r.verificationOwed.includes('clearnet')
      && r.officialSourceUrl.startsWith('https://');
  }));
check('no magnet links, no onion addresses, no payloads/fetches anywhere',
  !JSON.stringify(T.TORRENT_TOR_SOURCES).toLowerCase().includes('magnet:')
  && !/\b[a-z2-7]{16,56}\.onion\b/i.test(JSON.stringify(T.TORRENT_TOR_SOURCES))
  && c.magnetLinksListed === 0 && c.onionAddressesListed === 0
  && c.payloadsDownloaded === 0 && c.onionFetched === 0
  && c.connected === 0 && c.live === 0);
check('hash-metadata-only rules: UNKNOWN until verified, licence/source/date required',
  T.HASH_METADATA_RULES.join(' ').includes('No magnet links')
  && T.HASH_METADATA_RULES.join(' ').includes('UNKNOWN_NOT_RECORDED')
  && T.TORRENT_TOR_LAW.join(' ').includes('NEVER_FETCH')
  && T.TORRENT_TOR_LAW.join(' ').toLowerCase().includes('no pirated'));
check('Universal Connector mapping: 17 profiles, all profileProblems clean',
  T.TORRENT_TOR_PROFILES.length === 17
  && T.TORRENT_TOR_PROFILES.every((p) => profileProblems(p).length === 0)
  && T.TORRENT_TOR_SOURCES.every((r) =>
    PROVIDER_CATEGORIES.some((x) => x.id === r.providerCategory)
    && AUTH_CLASSES.some((x) => x.id === r.authClass)));
check('auth mapping: torrent/IPFS A+FILE_DATASET, Tor G+MANUAL_IMPORT link-out',
  T.TORRENT_TOR_SOURCES.filter((r) => r.lane !== 'TOR_ONION')
    .every((r) => r.authClass === 'A' && r.family === 'FILE_DATASET')
  && T.TORRENT_TOR_SOURCES.filter((r) => r.lane === 'TOR_ONION')
    .every((r) => r.authClass === 'G' && r.family === 'MANUAL_IMPORT'
      && r.hookupMethod === 'F:tor-onion'));
check('every row licence + https clearnet source + date, fallback NO_DATA',
  T.TORRENT_TOR_SOURCES.every((r) => r.licenceLabel.length >= 8
    && r.officialSourceUrl.startsWith('https://')
    && /^\d{4}-\d{2}-\d{2}$/.test(r.cataloguedAt)
    && r.fallbacks.at(-1) === 'NO_DATA'));
check('repo evidence: hookup methods E:bittorrent/E:ipfs/F:tor-onion exist',
  read('src/hookup-methods-e.ts').includes("'bittorrent'")
  && read('src/hookup-methods-e.ts').includes("'ipfs'")
  && read('src/hookup-methods-f.ts').includes("'tor-onion'")
  && read('src/zero-hookup-providers-20261231.ts').includes('WebTorrent'));
check('execution DISABLED everywhere',
  T.TORRENT_TOR_EXECUTION === 'DISABLED' && T.torrentTorCanExecute() === false
  && T.TORRENT_TOR_SOURCES.every((r) => r.canExecute === false && r.wired === false)
  && T.TORRENT_TOR_PROFILES.every((p) => p.claimsLiveApi === false
    && p.status !== 'CONNECTED_MEASURED'));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
