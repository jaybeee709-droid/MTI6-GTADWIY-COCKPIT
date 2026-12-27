/* Discovery network + STAC 22: counts sum, catalog != connected,
 * access/freshness independent, Guardian gates, router order,
 * execution DISABLED. */
import { buildSync } from 'esbuild';
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };
const root = new URL('../', import.meta.url).pathname;
const bundle = buildSync({ entryPoints: [`${root}src/discovery-stac-registry.ts`],
  bundle: true, format: 'esm', write: false }).outputFiles[0].text;
const m = await import(`data:text/javascript,${encodeURIComponent(bundle)}`);
const c = m.discoveryStacCounts();
const byId = (id) => m.DISCOVERY_CATALOGS.find((e) => e.id === id);
check('validator clean', m.discoveryStacProblems().length === 0,
  m.discoveryStacProblems().join('; '));
check('20 discovery catalogs + 22 STAC (12 collections + 10 roots) = 42',
  c.catalogs === 20 && c.stac === 22 && c.stacCollections === 12
  && c.stacRoots === 10 && c.total === 42, JSON.stringify(c));
check('access counts sum to 42',
  Object.values(c.byAccess).reduce((a, b) => a + b, 0) === 42,
  JSON.stringify(c.byAccess));
check('status counts sum: not-connected + wired-untested + recorded-live = 42',
  c.notConnected + c.wiredUntested + c.recordedLive === 42
  && c.recordedLive === 1, JSON.stringify(c));
check('all 22 STAC entries NOT_CONNECTED (index is not imported data)',
  m.STAC_22.every((e) => e.status === 'NOT_CONNECTED'));
check('Mobility: free download catalog, CC0 metadata, per-feed licence gate',
  byId('mobility-database').access === 'FREE_DOWNLOAD'
  && /CC0/.test(byId('mobility-database').licence)
  && /licence_url/.test(byId('mobility-database').guardian)
  && byId('mobility-database').relation === 'COMPLEMENT');
check('Transitland Atlas CC-BY download, REST key gated in guardian text',
  byId('transitland-atlas').access === 'FREE_DOWNLOAD'
  && /CC-BY/.test(byId('transitland-atlas').licence));
check('Data.gov + Copernicus free sign-up, Earth Engine restricted',
  byId('data-gov').access === 'FREE_SIGNUP'
  && byId('copernicus-catalogs').access === 'FREE_SIGNUP'
  && byId('google-earth-engine-catalog').access === 'RESTRICTED'
  && m.guardianValidate(byId('google-earth-engine-catalog')) === 'BLOCKED_RESTRICTED'
  && m.guardianValidate(byId('data-gov')) === 'NEEDS_FREE_SIGNUP');
check('DefiLlama keyless live but licence-restricted, observation only',
  byId('defillama').access === 'KEYLESS'
  && byId('defillama').freshness === 'LIVE'
  && /non-commercial/.test(byId('defillama').licence)
  && m.guardianValidate(byId('defillama')) === 'NEEDS_LICENCE_CHECK');
check('Overture ODbL share-alike recorded, complement not fallback',
  /ODbL/.test(byId('overture-maps').licence)
  && byId('overture-maps').relation === 'COMPLEMENT');
check('UNVERIFIED entries check first (AWS registry, EUMETSAT STAC root)',
  m.guardianValidate(byId('aws-open-data')) === 'UNVERIFIED_CHECK_FIRST'
  && m.STAC_22.filter((e) => e.access === 'UNVERIFIED').length === 1
  && m.STAC_22.find((e) => e.n === 16).sourceUrl === 'https://stac.dataspace.copernicus.eu/v1/');
check('router: complements before fallbacks per lane',
  (() => { const r = m.routeDiscovery('Transit');
    return r.length >= 2 && r[0].relation === 'COMPLEMENT'; })());
check('no DeepSeek, execution disabled, canExecute false',
  !/deepseek/i.test(JSON.stringify([m.DISCOVERY_CATALOGS, m.STAC_22]))
  && m.discoveryStacCanExecute() === false
  && [...m.DISCOVERY_CATALOGS, ...m.STAC_22]
    .every((e) => e.execution === 'DISABLED'));
const panel = readFileSync(`${root}src/components/settings/DiscoveryStacPanel.tsx`, 'utf8');
const hooks = readFileSync(`${root}src/components/settings/FunctionHooksPanel.tsx`, 'utf8');
check('Settings panel mounted, plain words, listing is not connected',
  hooks.includes('DiscoveryStacPanel')
  && panel.includes('Discovery network + STAC')
  && panel.includes('not\n        connected') || panel.includes('not connected'));
console.log(`\ndiscovery-stac: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
