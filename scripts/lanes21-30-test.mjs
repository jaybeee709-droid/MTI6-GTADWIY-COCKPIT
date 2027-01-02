/* Lanes 21-30: triage refresh over Planetary STAC, Mobility,
 * Transitland Atlas, NASA CMR, Geofabrik, public-apis,
 * APIs.guru, awesome-selfhosted, registry dedupe counts and
 * acquisition-queue refresh. Fixtures only — no network, no
 * account, no key, no install, no scrape. No verified-free
 * without complete sourced evidence; counts must sum. */
/* Sweep triage 2026-12-29 recount: seed 999 (966 + 27 Dec28-29 catalog rows, all COMPLEMENT; UNKNOWN_TRIAGE 223 -> 248, SELF_HOSTED_FREE 284 and FALLBACK 279 unchanged), shortfall 1101, projection 1010/1090. Recounted via providerRegistryCounts() at 676d4b0. LaneD2 recount 2027-01-01 at c32cb4ef: seed 1014 (+15 COMPLEMENT, UNKNOWN_TRIAGE 270, KEYLESS_VERIFIED 87), shortfall 1086, projection 1025/1075. Jan2 cycle5 LaneA recount at 306a6c9: seed 1016 (+2 UNKNOWN_TRIAGE 268->270, COMPLEMENT 735->737 since the 1014 pin), shortfall 1084, filled DISCOVERED 1084, surplus 382 (B237+C145), tap 698; 1016+1084=2100. */
import { buildSync } from 'esbuild';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };
const root = new URL('../', import.meta.url).pathname;
const bundle = buildSync({ entryPoints: [`${root}src/lanes21-30-triage-refresh.ts`],
  bundle: true, format: 'esm', write: false }).outputFiles[0].text;
const m = await import(`data:text/javascript,${encodeURIComponent(bundle)}`);
const ev = (v) => ({ value: v, sourceUrl: 'https://example.org/terms', checkedAt: '2026-12-27' });
const sum = (r) => Object.values(r).reduce((a, b) => a + b, 0);

/* Lane 21 — Planetary STAC */
const pc = m.lane21PlanetaryRefresh();
check('21 planetary: 6 collections, 0 verified-free, all UNKNOWN_TRIAGE',
  pc.counts.collections === 6 && pc.counts.verifiedFree === 0
  && pc.counts.unknownTriage === 6 && pc.problems.length === 0
  && pc.collections.every((c) => c.freeStatus === 'UNKNOWN_TRIAGE'
    && c.missingEvidence.length === 4 && c.status === 'NOT_CONNECTED'));
const pcEv = m.lane21PlanetaryRefresh({ naip: {
  licence: ev('USDA public domain'), quota: ev('keyless, fair use'),
  cost: ev('free, $0'), auth: ev('none for search') } });
check('21 planetary: complete evidence verifies exactly one collection',
  pcEv.counts.verifiedFree === 1 && pcEv.counts.unknownTriage === 5
  && pcEv.collections.find((c) => c.id === 'naip').verifiedFree);

/* Lane 22 — Mobility */
const csv = [
  'id,data_type,provider,name,status,urls.direct_download,urls.license,urls.authentication_type',
  'mdb-1,gtfs,Transitland,Bus,active,https://a.example/gtfs.zip,https://a.example/lic,0',
  'mdb-2,gtfs,Example Agency Qzx,Bus2,active,https://b.example/gtfs.zip,https://b.example/lic,0',
  'mdb-3,gtfs,Keyed Qzx,K,active,https://k.example/gtfs.zip,https://k.example/lic,1',
  'mdb-4,gbfs,NoLic Qzx,N,active,https://n.example/gbfs.json,,0',
].join('\n');
const mob = m.lane22MobilityRefresh(csv);
check('22 mobility: verdicts sum, READY_KEYLESS is not verified-free',
  mob.counts.total === 4 && sum(mob.counts.byVerdict) === 4
  && mob.counts.ready === 2 && mob.counts.verifiedFree === 0
  && mob.record.verifiedFree === false);
check('22 mobility: provider dedupe vs seed760 sums',
  mob.counts.distinctProviders === 4
  && mob.counts.providersInSeed760 + mob.counts.providersNewCandidate === 4
  && mob.counts.providersInSeed760 >= 1, JSON.stringify(mob.counts));

/* Lane 23 — Transitland Atlas */
const atlas = m.lane23TransitlandRefresh([{ feeds: [
  { onestop_id: 'f-9q9-example', spec: 'gtfs',
    urls: { static_current: 'https://example.org/gtfs.zip' },
    license: { spdx_identifier: 'CC-BY-4.0', use_without_attribution: 'yes' },
    operators: [{ onestop_id: 'o-9q9-example', name: 'Example Transit Agency Qzx' }] },
  { onestop_id: 'f-9q9-unknown', spec: 'gtfs',
    urls: { static_current: 'https://example.org/u.zip' } },
], operators: [{ onestop_id: 'o-transitland', name: 'Transitland' }] }]);
check('23 transitland: feed classes sum, verifiedFree 0, plans unexecuted',
  atlas.counts.feedsTotal === 2 && sum(atlas.counts.byClass) === 2
  && atlas.counts.verifiedFree === 0
  && atlas.plans.every((p) => !p.executed && p.status === 'NOT_CONNECTED'));

/* Lane 24 — NASA CMR */
const cmr = m.lane24NasaCmrRefresh({ feed: { entry: [
  { id: 'C1-TEST', short_name: 'MODIS_TEST', links: [
    { rel: 'http://esipfed.org/ns/fedsearch/1.1/data#', href: 'https://example.org/f.hdf' }] },
  { id: 'C2-TEST', short_name: 'RESTRICTED_TEST', access_constraint: 'Restricted - EULA', links: [] },
] } }, 'COLLECTION');
check('24 cmr: counts sum, hits UNKNOWN without header, verifiedFree 0',
  cmr.counts.total === 2 && cmr.counts.collections === 2
  && cmr.counts.totalHits === 'UNKNOWN' && cmr.counts.verifiedFree === 0
  && cmr.counts.downloadLogin + cmr.counts.downloadUnknownTriage === 2);

/* Lane 25 — Geofabrik */
const geo = m.lane25GeofabrikRefresh({ type: 'FeatureCollection', features: [
  { properties: { id: 'europe', name: 'Europe', urls: { pbf: 'https://example.org/eu.osm.pbf' } } },
  { properties: { id: 'europe/germany', parent: 'europe', name: 'Germany',
    urls: { pbf: 'https://example.org/de.osm.pbf' } } },
] });
check('25 geofabrik: regions sum, verifiedFree 0, plans unexecuted',
  geo.counts.total === 2 && geo.counts.roots + geo.counts.withParent === 2
  && geo.counts.withPbf === 2 && geo.counts.verifiedFree === 0
  && geo.plans.every((p) => !p.executed));

/* Lane 26 — public-apis */
const pub = m.lane26PublicApisRefresh([
  '### Animals', '| API | Description | Auth | HTTPS | CORS |',
  '|---|---|---|---|---|',
  '| [Cat Facts Qzx](https://catfacts.example.org) | Cat facts | No | Yes | No |',
  '| [Geofabrik](https://www.geofabrik.de) | OSM extracts | No | Yes | Unknown |',
].join('\n'));
check('26 public-apis: rows sum, seed dedupe, verifiedFree 0',
  pub.counts.total === 2 && sum(pub.counts.byAuth) === 2
  && pub.counts.inSeed760 === 1 && pub.counts.verifiedFree === 0
  && pub.counts.newCandidatesUnknownTriage === 1);

/* Lane 27 — APIs.guru */
const guru = m.lane27ApisGuruRefresh({
  'example.com:alpha': { preferred: '1.0', versions: { '1.0': { info: {
    title: 'Alpha', 'x-providerName': 'Example Qzx', license: { name: 'MIT' } } } } },
  'geofabrik.de': { preferred: '1', versions: { '1': { info: {
    title: 'Geofabrik', 'x-providerName': 'Geofabrik' } } } },
});
check('27 apis.guru: providers sum, licence-named is not verified-free',
  guru.counts.providersTotal === 2
  && guru.counts.withLicenceNamed + guru.counts.withoutLicenceNamed === 2
  && guru.counts.inSeed760 === 1 && guru.counts.verifiedFree === 0);

/* Lane 28 — awesome-selfhosted */
const sh = m.lane28SelfHostedRefresh();
check('28 selfhosted: states sum, installed 0, verifiedFree 0',
  sum(sh.counts.byState) === sh.counts.candidates
  && sh.counts.installed === 0 && sh.counts.verifiedFree === 0
  && sh.counts.dedupedNew + sh.counts.duplicatesExcluded === sh.counts.candidates,
  JSON.stringify(sh.counts));

/* Lane 29 — dedupe counts */
const d = m.lane29DedupeCounts();
check('29 dedupe: seed 1016/2100 shortfall 1084, inventories measured',
  d.seed760 === 1016 && d.seedUnique === 1016 && d.target === 2100
  && d.shortfall === 1084 && d.seedUnique + d.shortfall === 2100 && d.inventories.keyless420 === 420
  && d.verifiedFree === 0, JSON.stringify(d));
check('29 dedupe: union <= inventories, overlaps bounded, import lanes named',
  d.unionUniqueNames <= d.inventories.seed + d.inventories.keyless420
    + d.inventories.selfHostedCandidates
  && d.unionUniqueNames >= 1016
  && d.overlaps.keyless420InSeed <= 420
  && d.importLanes.length === 5);

/* Lane 30 — acquisition refresh */
const q = m.lane30AcquisitionRefresh();
check('30 queue: byAction sums to total, lane entries dedupe-sum',
  sum(q.counts.byAction) === q.counts.total && q.counts.total > 0
  && q.counts.laneEntries === 8
  && q.counts.laneEntriesAlreadyQueued + q.counts.laneEntriesNew === 8,
  JSON.stringify(q.counts));
check('30 queue: next actionable only probe/keyless/signup, execution off',
  q.nextActionable.length > 0 && q.nextActionable.length <= 20
  && q.nextActionable.every((e) =>
    ['DATED_PROBE', 'WIRE_KEYLESS', 'FREE_SIGNUP'].includes(e.action)
    && e.execution === 'DISABLED')
  && q.laneEntries.every((e) => e.execution === 'DISABLED'));

/* Whole slice */
const records = m.lanes21to30Records();
check('lanes 21-30: 10 records in order, none connected/free/executing',
  records.length === 10
  && records.every((r, i) => r.lane === 21 + i
    && r.status === 'NOT_CONNECTED' && r.execution === 'DISABLED'
    && r.verifiedFree === false && r.freeStatus === 'UNKNOWN_TRIAGE'));
check('validator clean, canExecute false, no excluded provider',
  m.lanes21to30Problems().length === 0
  && m.lanes21to30CanExecute() === false
  && !/deepseek/i.test(JSON.stringify(records)),
  m.lanes21to30Problems().join(';'));

console.log(`lanes21-30: ${pass} pass, ${fail} fail; seed=1016 shortfall=1084 queue=${q.counts.total}`);
process.exit(fail ? 1 : 0);
