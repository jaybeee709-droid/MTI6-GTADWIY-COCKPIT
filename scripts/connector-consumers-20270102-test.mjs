// Lane H test: bundles connector-consumers-20270102.ts against the
// cycle8 base (read-only) via esbuild aliases, as the integrator
// will drop the module into src/ beside those files.
// Run: node connector-consumers-20270102-test.mjs
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const base = path.resolve(here, '..');
const esbuild = path.join(base, 'node_modules', '.bin', 'esbuild');
// Stage in tmp: module copy + symlinks to cycle8 base src files,
// mirroring its eventual src/ placement. Base stays read-only.
const stage = mkdtempSync(path.join(tmpdir(), 'laneH-'));
copyFileSync(path.join(here, '../src/connector-consumers-20270102.ts'),
  path.join(stage, 'connector-consumers-20270102.ts'));
for (const name of ['universal-connector-registry.ts',
  'connector-consumers.ts', 'lawful-torrent-onion-catalog-20261231.ts'])
  symlinkSync(path.join(base, 'src', name), path.join(stage, name));
const out = path.join(stage, 'bundle.mjs');
execFileSync(esbuild, [
  path.join(stage, 'connector-consumers-20270102.ts'),
  '--bundle', '--format=esm', '--platform=node',
  `--outfile=${out}`,
], { stdio: 'inherit' });

const m = await import(pathToFileURL(out).href);
let pass = 0, fail = 0;
const check = (name, ok, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${ok ? '' : ' :: ' + detail}`);
  ok ? pass++ : fail++;
};
const c = m.connectorConsumerMap20270102Counts();
console.log(JSON.stringify(c));
const rows = m.CONNECTOR_CONSUMER_MAP_20270102;

check('validator clean', m.connectorConsumerMap20270102Problems().length === 0,
  m.connectorConsumerMap20270102Problems().join('; '));
check('counts: map33 = seed14 + torrent11 + onion8 (separate denominators)',
  c.mapRows === 33 && c.seedConsumers === 14
  && c.lawfulTorrentMetadata === 11 && c.torOnionCatalogOnly === 8);
check('seed modes: bright4 faded6 linkOut1 manual1 trap2 (+keyless/cata in faded)',
  c.brightRead === 4 && c.trapWarningOnly === 2 && c.linkOut === 1
  && c.manualImport === 1
  && c.brightRead + c.fadedInert + c.linkOut + c.manualImport + c.trapWarningOnly === 14,
  JSON.stringify(c));
check('auth A-G defined, catalog rows NONE_CATALOG_ONLY=19',
  c.authClassesDefined === 7 && c.byAuthClass.NONE_CATALOG_ONLY === 19
  && Object.keys(c.byAuthClass).every((k) => 'ABCDEFG'.includes(k) || k === 'NONE_CATALOG_ONLY'));
check('source classes incl torrent/Tor, refused classes 6 rows 0',
  c.bySourceClass.LAWFUL_TORRENT_METADATA === 11
  && c.bySourceClass.TOR_ONION_CATALOG_ONLY === 8
  && c.refusedSourceClasses === 6 && c.refusedRows === 0
  && m.CONNECTOR_REFUSED_SOURCE_CLASSES.map((r) => r.id).join(',')
    === 'PIRATE_TRACKER,PRIVATE_TRACKER,MAGNET_OR_TORRENT_DOWNLOAD,ONION_FETCH,DARKNET_MARKET_FORUM,SCRAPE_PAST_GATE');
check('grant gate: grants0 allowed0, every actor denied, unknown denied',
  c.routerGrants === 0 && c.botAccessAllowed === 0
  && rows.every((r) => r.routerGrant === null
    && r.routerState === 'DISABLED_OWNER_GATED'
    && r.botAccess === 'NONE_UNTIL_OWNER_GRANT' && r.canExecute === false
    && ['STAR', 'Tribe', 'Angel', 'worker'].every(
      (a) => m.connectorConsumerBotAccess20270102(r.id, a).allowed === false))
  && m.connectorConsumerBotAccess20270102('no-such-id').allowed === false
  && m.CONNECTOR_GRANT_REQUIREMENTS.length === 6);
check('torrent/Tor honesty: seedKnown0 onionListed0 fetched0 connected0 live0',
  c.seedCountsKnown === 0 && c.onionAddressesListed === 0
  && c.onionFetched === 0 && c.connected === 0 && c.live === 0
  && !/[a-z2-7]{16,56}\.onion/i.test(JSON.stringify(rows))
  && !JSON.stringify(rows).toLowerCase().includes('magnet:'));
check('fallback ends NO_DATA, execution DISABLED',
  rows.every((r) => r.fallbacks[r.fallbacks.length - 1] === 'NO_DATA')
  && c.execution === 'DISABLED'
  && m.connectorConsumers20270102CanExecute() === false);
console.log(`connector-consumers-20270102: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
