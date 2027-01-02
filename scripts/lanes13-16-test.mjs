/* Lanes 13-16: Transitland Atlas consumer, NASA CMR +
 * Geofabrik discovery consumers, public-apis + APIs.guru
 * provider triage toward 2,100. Counts sum, dedupe vs the
 * audited 760 seed, UNKNOWN_TRIAGE until per-provider
 * licence/quota/cost/auth evidence, execution DISABLED.
 * Fixtures only — no network, no account, no key, no scrape. */
/* Sweep triage 2026-12-29 recount: seed 999 (966 + 27 Dec28-29 catalog rows, all COMPLEMENT; UNKNOWN_TRIAGE 223 -> 248, SELF_HOSTED_FREE 284 and FALLBACK 279 unchanged), shortfall 1101, projection 1010/1090. Recounted via providerRegistryCounts() at 676d4b0. LaneD2 recount 2027-01-01 at c32cb4ef: seed 1014 (+15 COMPLEMENT, UNKNOWN_TRIAGE 270, KEYLESS_VERIFIED 87), shortfall 1086, projection 1025/1075. Jan2 cycle5 LaneA recount at 306a6c9: seed 1016 (+2 UNKNOWN_TRIAGE 268->270, COMPLEMENT 735->737 since the 1014 pin), shortfall 1084, filled DISCOVERED 1084, surplus 382 (B237+C145), tap 698; 1016+1084=2100. */
import { buildSync } from 'esbuild';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };
const root = new URL('../', import.meta.url).pathname;
const load = async (entry) => {
  const bundle = buildSync({ entryPoints: [`${root}${entry}`],
    bundle: true, format: 'esm', write: false }).outputFiles[0].text;
  return import(`data:text/javascript,${encodeURIComponent(bundle)}`);
};

const core = await load('src/lanes13-16-triage-core.ts');
check('audited seed was 760; live seed 1016, shortfall 1084 to 2100',
  core.seed760Count() === 1016 && core.LANES_13_16_AUDITED_SEED === 760
  && core.LANES_13_16_TARGET - core.seed760Count() === 1084);
check('seed dedupe recognises existing names, not new ones',
  core.alreadyInSeed760('Transitland') && core.alreadyInSeed760('Geofabrik')
  && core.alreadyInSeed760('NASA Earthdata')
  && !core.alreadyInSeed760('Example Transit Agency Qzx'));
const ev = (v) => ({ value: v, sourceUrl: 'https://example.org/terms', checkedAt: '2026-12-27' });
check('evidence gate: none/partial stays UNKNOWN_TRIAGE, never free',
  core.assessEvidence(undefined).freeStatus === 'UNKNOWN_TRIAGE'
  && core.assessEvidence({ licence: ev('MIT') }).missing.length === 3
  && !core.assessEvidence({ licence: ev('MIT') }).verifiedFree);
check('evidence gate: complete sourced evidence can verify free',
  core.assessEvidence({ licence: ev('CC-BY 4.0'), quota: ev('1000/day'),
    cost: ev('free tier, $0'), auth: ev('apiKey, free signup') })
    .freeStatus === 'VERIFIED_FREE');
check('evidence gate: paid cost / approval auth are not free',
  core.assessEvidence({ licence: ev('x'), quota: ev('x'),
    cost: ev('$49/month, no free tier'), auth: ev('apiKey') })
    .freeStatus === 'NOT_FREE_OR_PAID'
  && core.assessEvidence({ licence: ev('x'), quota: ev('x'),
    cost: ev('free'), auth: ev('partner approval required') })
    .freeStatus === 'NEEDS_KEY_OR_ACCOUNT');

/* Lane 13 — Transitland Atlas DMFR */
const atlas = await load('src/lanes13-16-transitland-atlas.ts');
const dmfr = { feeds: [
  { onestop_id: 'f-9q9-example', spec: 'gtfs',
    urls: { static_current: 'https://example.org/gtfs.zip' },
    license: { spdx_identifier: 'CC-BY-4.0', use_without_attribution: 'yes' },
    operators: [{ onestop_id: 'o-9q9-example', name: 'Example Transit Agency Qzx' }] },
  { onestop_id: 'f-9q9-attr', spec: 'gtfs',
    urls: { static_current: 'https://example.org/a.zip' },
    license: { url: 'https://example.org/licence', use_without_attribution: 'no' } },
  { onestop_id: 'f-9q9-key', spec: 'gtfs-rt',
    urls: { gtfs_realtime_vehicle_positions: 'https://example.org/rt' },
    license: { spdx_identifier: 'CC0-1.0', use_without_attribution: 'yes' },
    authorization: { type: 'header' } },
  { onestop_id: 'f-9q9-unknown', spec: 'gtfs',
    urls: { static_current: 'https://example.org/u.zip' } },
  { onestop_id: 'bad-id', spec: 'gtfs', urls: {} },
  { onestop_id: 'f-9q9-example', spec: 'gtfs',
    urls: { static_current: 'https://example.org/gtfs.zip' } },
], operators: [
  { onestop_id: 'o-transitland', name: 'Transitland' },
  { onestop_id: 'o-9q9-example', name: 'Example Transit Agency Qzx' },
] };
const a = atlas.parseTransitlandAtlas([dmfr]);
check('atlas: 6 feeds, class counts sum (1 each of 6 classes)',
  a.counts.feedsTotal === 6
  && Object.values(a.counts.byClass).reduce((x, y) => x + y, 0) === 6
  && Object.values(a.counts.byClass).every((n) => n === 1),
  JSON.stringify(a.counts));
check('atlas: operator counts sum; Transitland in 760, example is new candidate, dup counted',
  a.counts.operatorsTotal === 3 && a.counts.operatorsInSeed760 === 1
  && a.counts.operatorsNewCandidate === 1 && a.counts.operatorsDuplicate === 1);
check('atlas: validator clean, plans not executed, REST key name only',
  atlas.transitlandAtlasProblems(a).length === 0
  && atlas.TRANSITLAND_ATLAS_PLANS.every((p) => !p.executed && p.quota === 'UNKNOWN')
  && atlas.TRANSITLAND_ATLAS_PLANS[1].envVarName === 'TRANSITLAND_API_KEY'
  && a.status === 'NOT_CONNECTED');

/* Lane 14 — NASA CMR + Geofabrik */
const disc = await load('src/lanes13-16-nasa-cmr-geofabrik.ts');
const cmrDoc = { feed: { entry: [
  { id: 'C1-TEST', short_name: 'MODIS_TEST', version_id: '061',
    title: 'Test collection', data_center: 'TESTDAAC',
    time_start: '2020-01-01T00:00:00Z', cloud_hosted: true,
    links: [{ rel: 'http://esipfed.org/ns/fedsearch/1.1/data#', href: 'https://example.org/f.hdf' },
            { rel: 'http://esipfed.org/ns/fedsearch/1.1/browse#', href: 'https://example.org/b.png' }] },
  { id: 'C2-TEST', short_name: 'RESTRICTED_TEST', access_constraint: 'Restricted - EULA', links: [] },
  { id: 'C1-TEST', short_name: 'MODIS_TEST', links: [] },
  { short_name: 'NO_ID', links: [] },
] } };
const cmr = disc.parseCmrSearch(cmrDoc, 'COLLECTION', '42');
check('cmr: counts sum (2 collections + 1 dup + 1 rejected = 4), hits from header',
  cmr.counts.total === 4 && cmr.counts.collections === 2
  && cmr.counts.duplicates === 1 && cmr.counts.rejected === 1
  && cmr.totalHits === 42);
check('cmr: search keyless verified; download login vs restricted UNKNOWN_TRIAGE',
  cmr.records.every((r) => r.searchAccess === 'KEYLESS_VERIFIED'
    && r.freshness === 'HISTORICAL' && r.status === 'NOT_CONNECTED')
  && cmr.counts.downloadLogin === 1 && cmr.counts.downloadUnknownTriage === 1
  && disc.parseCmrSearch(cmrDoc, 'GRANULE').totalHits === 'UNKNOWN');
const plan = disc.cmrSearchPlan({ kind: 'granules', shortName: 'MODIS_TEST', pageSize: 9999 });
check('cmr plan: bounded page_size, keyless, not executed',
  plan.url.includes('page_size=100') && plan.auth === 'KEYLESS' && !plan.executed);

const geoDoc = { type: 'FeatureCollection', features: [
  { properties: { id: 'europe', name: 'Europe', urls: { pbf: 'https://example.org/europe.osm.pbf' } } },
  { properties: { id: 'europe/germany', parent: 'europe', name: 'Germany',
    'iso3166-1:alpha2': ['DE'],
    urls: { pbf: 'https://example.org/de.osm.pbf', shp: 'https://example.org/de.shp.zip',
            'pbf-internal': 'https://example.org/de-internal.osm.pbf' } } },
  { properties: { id: 'europe/germany', parent: 'europe', name: 'Germany dup', urls: {} } },
  { properties: { name: 'No id', urls: {} } },
  { properties: { id: 'nowhere/child', parent: 'nowhere', name: 'Orphan', urls: {} } },
] };
const geo = disc.parseGeofabrikIndex(geoDoc);
check('geofabrik: counts sum (3 regions + 1 dup + 1 rejected = 5), orphan parent named',
  geo.counts.total === 5 && geo.regions.length === 3
  && geo.counts.duplicates === 1 && geo.counts.rejected === 1
  && geo.counts.orphanParents === 1 && geo.counts.withPbf === 2
  && geo.counts.withoutPbf === 1);
check('geofabrik: ODbL + free download + delayed daily, size UNKNOWN, internal excluded',
  geo.regions.every((r) => r.licence.startsWith('ODbL')
    && r.access === 'FREE_DOWNLOAD_VERIFIED' && r.sizeBytes === 'UNKNOWN')
  && !geo.regions[1].formats.includes('pbf-internal')
  && disc.geofabrikParentChain(geo, 'europe/germany').join('>') === 'europe/germany>europe');
check('lane14 validator clean (CMR + Geofabrik sums)',
  disc.nasaCmrGeofabrikProblems(cmr, geo).length === 0);

/* Lane 15 — public-apis triage */
const pub = await load('src/lanes13-16-public-apis-triage.ts');
const md = [
  '### Animals', '| API | Description | Auth | HTTPS | CORS |',
  '|---|---|---|---|---|',
  '| [Cat Facts Qzx](https://catfacts.example.org) | Cat facts | No | Yes | No |',
  '| [Geofabrik](https://www.geofabrik.de) | OSM extracts | No | Yes | Unknown |',
  '| [Keyed Thing Qzx](https://keyed.example.org) | Keyed | `apiKey` | Yes | Yes |',
  '| [Cat Facts Qzx](https://catfacts.example.org) | Cat facts again | No | Yes | No |',
  '### Weather', '| API | Description | Auth | HTTPS | CORS |',
  '|---|---|---|---|---|',
  '| [OAuth Weather Qzx](https://wx.example.org) | Weather | `OAuth` | No | Unknown |',
].join('\n');
const p = pub.parsePublicApisReadme(md);
check('public-apis: 5 rows, auth/https/dedupe counts sum, verifiedFree 0',
  p.counts.total === 5 && p.counts.verifiedFree === 0
  && Object.values(p.counts.byAuth).reduce((x, y) => x + y, 0) === 5
  && p.counts.httpsYes + p.counts.httpsNo + p.counts.httpsUnknown === 5
  && p.counts.inSeed760 === 1 && p.counts.duplicates === 1
  && p.counts.newCandidatesUnknownTriage === 3
  && p.counts.categories === 2, JSON.stringify(p.counts));
check('public-apis: every row UNKNOWN_TRIAGE, none counts toward 2100 yet',
  p.rows.every((r) => r.freeStatus === 'UNKNOWN_TRIAGE'
    && r.licence === 'UNKNOWN_TRIAGE' && r.countsToward2100Now === false)
  && pub.publicApisProblems(p).length === 0);
const newRow = p.rows.find((r) => r.name === 'Cat Facts Qzx' && !r.duplicate);
check('public-apis: row upgrades only with complete evidence; seed row never new',
  pub.triagePublicApisRow(newRow, undefined).freeStatus === 'UNKNOWN_TRIAGE'
  && pub.triagePublicApisRow(newRow, { licence: ev('MIT'), quota: ev('100/day'),
    cost: ev('free, $0'), auth: ev('none') }).freeStatus === 'VERIFIED_FREE'
  && !pub.triagePublicApisRow(p.rows[1], { licence: ev('ODbL'), quota: ev('x'),
    cost: ev('free'), auth: ev('none') }).verifiedFree);

/* Lane 16 — APIs.guru triage */
const guru = await load('src/lanes13-16-apis-guru-triage.ts');
const list = {
  'example.com:alpha': { preferred: '1.0', versions: { '1.0': { info: {
    title: 'Alpha', 'x-providerName': 'Example Qzx',
    'x-apisguru-categories': ['data'],
    license: { name: 'MIT' },
    'x-origin': [{ url: 'https://example.com/openapi.json' }] } } } },
  'example.com:beta': { preferred: '2.0', versions: {
    '2.0': { info: { title: 'Beta', 'x-providerName': 'Example Qzx' } },
    '1.0': { info: { title: 'Beta old' } } } },
  'geofabrik.de': { preferred: '1', versions: { '1': { info: {
    title: 'Geofabrik', 'x-providerName': 'Geofabrik' } } } },
  'plain.example.org': { preferred: '1', versions: { '1': { info: {
    title: 'Plain Qzx', 'x-providerName': 'Plain Qzx' } } } },
};
const g = guru.parseApisGuruList(list);
check('apis.guru: 4 api keys collapse to 3 providers, 5 versions, counts sum',
  g.counts.apiKeysTotal === 4 && g.counts.providersTotal === 3
  && g.counts.versionsTotal === 5
  && g.counts.withLicenceNamed + g.counts.withoutLicenceNamed === 3
  && g.counts.inSeed760 === 1 && g.counts.newCandidatesUnknownTriage === 2
  && g.counts.verifiedFree === 0, JSON.stringify(g.counts));
check('apis.guru: licence-in-info is partial only; quota/cost/auth/endpoints UNKNOWN',
  g.providers.every((x) => x.freeStatus === 'UNKNOWN_TRIAGE'
    && x.quota === 'UNKNOWN_TRIAGE' && x.endpoints === 'UNKNOWN'
    && x.countsToward2100Now === false)
  && guru.apisGuruProblems(g).length === 0);
const prov = guru.parseApisGuruProviders({ data: ['example.com', 'geofabrik.de', 'example.com', 'other.example.net'] });
const cross = guru.apisGuruCrossCheck(g, prov.domains);
check('apis.guru: providers.json dedupe + cross-check sums',
  prov.total === 4 && prov.duplicates === 1 && prov.domains.length === 3
  && cross.inBoth === 2 && cross.onlyInProvidersJson.length === 1
  && cross.onlyInList.length === 1);
const exProvider = g.providers.find((x) => x.providerDomain === 'example.com');
check('apis.guru: provider upgrades only with complete evidence',
  guru.triageApisGuruProvider(exProvider, { licence: ev('MIT') })
    .freeStatus === 'UNKNOWN_TRIAGE'
  && guru.triageApisGuruProvider(exProvider, { licence: ev('MIT'),
    quota: ev('1000/day'), cost: ev('free tier $0'), auth: ev('apiKey free') })
    .freeStatus === 'VERIFIED_FREE');

check('execution disabled everywhere, no excluded provider in fixtures',
  core.lanes1316CanExecute() === false
  && atlas.transitlandAtlasCanExecute() === false
  && disc.nasaCmrGeofabrikCanExecute() === false
  && pub.publicApisCanExecute() === false
  && guru.apisGuruCanExecute() === false
  && ![a, cmr, geo, p, g].some((x) => /deepseek/i.test(JSON.stringify(x))));

console.log(`lanes13-16: ${pass} pass, ${fail} fail; seed=1016 shortfall=1084`);
process.exit(fail ? 1 : 0);
