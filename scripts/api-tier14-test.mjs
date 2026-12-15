/* API Tier 14 (2026-12-15) contract test.
 * Pure fixtures shaped from the 2026-12-15 live probes — no network.
 * Pins: exact cost classes, panel 78 -> 84 keyless + 7 keyed seams
 * (never one conflated number, not the 91/82 registry), Bright Sky
 * source ids dropped, Swiss station/trip ids dropped + fields[]
 * filter mandatory, TON hashes dropped, RCSB authors/citation
 * dropped, ipwho explicit-IP only (bare endpoint never called,
 * hostname fetches nothing), ECB SDMX parse + UNKNOWN-not-zero,
 * Tier 13+14 metadata in the shared web+mobile registry home,
 * Tier 14 mounted in ApiTierPanel, fetch-on-demand. */
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const T = await loadBundled('src/live-data-tier14.ts', 'live-data-tier14');
const { check, report } = makeChecks('API Tier 14');

check('6 Tier 14 providers registered', T.TIER14_PROVIDERS.length === 6);
check('unique provider ids', new Set(T.TIER14_PROVIDERS.map((p) => p.id)).size === 6);
check('every provider probed 2026-12-15 with 200 + CORS evidence',
  T.TIER14_PROVIDERS.every((p) => p.probedAt === '2026-12-15' && p.probeResult.includes('200') && p.probeResult.includes('CORS')));
check('no credential required anywhere',
  T.TIER14_PROVIDERS.every((p) => p.credentialState === 'NONE_REQUIRED'));
check('cost classes exact: all FREE_WITH_LIMITS, none blanket FREE KEYLESS',
  T.TIER14_PROVIDERS.every((p) => p.costClass === 'FREE_WITH_LIMITS'));
check('endpoints https, no key material',
  T.TIER14_PROVIDERS.every((p) => p.endpoint.startsWith('https://')
    && !/api[_-]?key|token=|secret/i.test(p.endpoint)));
check('limits UNKNOWN from probe on all six (no rate headers returned)',
  T.TIER14_PROVIDERS.every((p) => p.probeResult.includes('UNKNOWN')));
check('discovery lanes wired for intel review',
  T.TIER14_PROVIDERS.every((p) => typeof p.discoveryLane === 'string' && p.discoveryLane !== ''));
check('no Tier 14 id duplicates a Tier 1-13 provider id', (() => {
  const meta = readFileSync('packages/knowledge-data/src/api-tier-metadata.ts', 'utf8');
  const ids = [...meta.matchAll(/id: '([^']+)',/g)].map((m) => m[1]);
  return ids.length === 84 + 7 && new Set(ids).size === ids.length;
})());
const src = readFileSync('src/live-data-tier14.ts', 'utf8');
check('no secret / execution / broadcast surface in module',
  !/privateKey|seed phrase|sendTransaction|eth_sendRawTransaction|broadcastTransaction/i.test(src));
check('panel count discipline: 78 -> 84, keyed seams outside, not conflated with 91/82 registry',
  src.includes('78 governed keyless') && src.includes('84') && src.includes('91-entry registry')
  && src.includes('7 keyed seams stay outside'));
check('shared registry home: tier13+14 metadata web+mobile, one registry',
  readFileSync('packages/knowledge-data/src/api-tier-metadata.ts', 'utf8').includes('84 keyless providers (Tiers 1-14')
  && src.includes('api-tier-metadata')
  && readFileSync('src/live-data-tier13.ts', 'utf8').includes('api-tier-metadata')
  && readFileSync('mobile/src/components/ApiTierPanel.tsx', 'utf8').includes('Tiers 1–14'));
check('barrel re-exports Tier 14 fetchers',
  readFileSync('src/live-data.ts', 'utf8').includes("from './live-data-tier14'"));
check('count pins moved honestly: honesty-counts 84+7, tool-router 84, stale regex excludes 84',
  readFileSync('scripts/honesty-counts-test.mjs', 'utf8').includes('keyless.length === 84')
  && readFileSync('src/tool-router-equip.ts', 'utf8').includes('84 keyless providers + 7 keyed seams')
  && readFileSync('scripts/honesty-depth2-test.mjs', 'utf8').includes('truth 84 keyless + 7 keyed'));

const panel = readFileSync('src/worlds/ApiTierPanel.tsx', 'utf8');
check('panel mounts every Tier 14 fetcher',
  ['fetchBrightSkyWeather', 'fetchSwissStationboard', 'fetchTonMasterchainInfo',
   'fetchRcsbPdbEntry', 'fetchIpWhoLookup', 'fetchEcbExrRate']
    .every((f) => panel.includes(f)));
check('panel counts Tier 1-14 providers (84 total)',
  panel.includes('TIER13_PROVIDERS.length + TIER14_PROVIDERS.length'));
check('panel still fetch-on-demand', panel.includes('LOAD LIVE') && !/useEffect/.test(panel));
check('ipwho panel leg passes the explicit entered IP only',
  panel.includes("fetchIpWhoLookup(resource || '8.8.8.8')")
  && panel.includes('never your own'));

/* --- Bright Sky: weather parsed, source ids dropped --- */
const wx = T.parseBrightSkyWeather({
  weather: { source_id: 303711, timestamp: '2026-12-15T08:30:00+00:00',
    condition: 'dry', icon: 'cloudy', temperature: 7.8, dew_point: 7.62,
    relative_humidity: 99, pressure_msl: 1021.9, cloud_cover: 100,
    visibility: 3392, wind_speed_10: 12.2, wind_direction_10: 260,
    precipitation_60: 0.0, fallback_source_ids: { solar_10: 254907 } },
  sources: [{ id: 303711, dwd_station_id: '00433', station_name: 'Berlin-Tempelhof' }],
});
check('brightsky parses current weather + station name',
  wx.temperatureC === 7.8 && wx.condition === 'dry'
  && wx.stationName === 'Berlin-Tempelhof' && wx.precipitation60Mm === 0);
check('brightsky source ids not carried',
  !/303711|254907|00433/.test(JSON.stringify(wx)));
check('brightsky missing fields null, never 0; malformed -> null',
  T.parseBrightSkyWeather({ weather: {} }).temperatureC === null
  && T.parseBrightSkyWeather({}) === null && T.parseBrightSkyWeather(null) === null);

/* --- Swiss: departures parsed, ids dropped, empty is a value --- */
const swiss = T.parseSwissStationboard({
  station: { id: '8503000', name: 'Zürich HB' },
  stationboard: [{ stop: { departure: '2026-12-15T09:44:00+0100', delay: 0, platform: '33' },
    name: '018234', category: 'S', number: '2', operator: 'SBB',
    to: 'Zürich Flughafen', trip: { id: '.ojp-91-25.1' } },
  { stop: { departure: '2026-12-15T09:46:00+0100', delay: null, platform: null },
    category: 'IC', number: '8', operator: 'SBB', to: 'Brig' }],
});
check('swiss parses departures; measured delay 0 stays 0, absent delay null',
  swiss.stationName === 'Zürich HB' && swiss.rows[0].destination === 'Zürich Flughafen'
  && swiss.rows[0].delayMinutes === 0 && swiss.rows[1].delayMinutes === null
  && swiss.rows[1].platform === null);
check('swiss station/trip ids not carried',
  !/8503000|018234|ojp-91/.test(JSON.stringify(swiss)));
check('swiss empty answered is a value; malformed -> null',
  T.parseSwissStationboard({ station: { name: 'X' }, stationboard: [] }).rows.length === 0
  && T.parseSwissStationboard({}) === null);
check('swiss fields[] filter mandatory in fetcher (37 KB -> 1.2 KB)',
  src.includes('fields%5B%5D=') && src.includes('stationboard/stop/departure'));

/* --- TON: masterchain parsed, hashes dropped --- */
const ton = T.parseTonMasterchainInfo({ ok: true, result: {
  '@type': 'blocks.masterchainInfo',
  last: { workchain: -1, shard: '-9223372036854775808', seqno: 111951861,
    root_hash: '2S5vDxXTKJcx9QjgSSW5PFeGsLDZdVTLc8Af+8CgmDQ=',
    file_hash: 'vzJTeLXY0JzOqTu2S+HFSzHfwEpIOGwvOLc15SjIzaA=' },
  state_root_hash: 'XfPiGTUGgEhd8Xu13VR5JZCfCWQknJKT6Oe3+UJM3Lo=' } });
check('ton parses masterchain head',
  ton.workchain === -1 && ton.seqno === 111951861 && ton.shard === '-9223372036854775808');
check('ton hashes not carried', !/2S5vDx|vzJTeL|XfPiGT/.test(JSON.stringify(ton)));
check('ton not-ok / missing fields -> null, never 0',
  T.parseTonMasterchainInfo({ ok: false, result: { last: {} } }) === null
  && T.parseTonMasterchainInfo({ ok: true, result: { last: {} } }).seqno === null
  && T.parseTonMasterchainInfo({}) === null);

/* --- RCSB: entry parsed, authors/citation dropped --- */
const pdb = T.parseRcsbPdbEntry('4HHB', {
  struct: { title: 'THE CRYSTAL STRUCTURE OF HUMAN DEOXYHAEMOGLOBIN' },
  exptl: [{ method: 'X-RAY DIFFRACTION' }],
  rcsb_entry_info: { resolution_combined: [1.74], polymer_entity_count: 2 },
  rcsb_accession_info: { deposit_date: '1984-03-07T00:00:00.000+00:00',
    initial_release_date: '1984-07-17T00:00:00.000+00:00' },
  audit_author: [{ name: 'Fermi, G.' }],
  citation: [{ title: 'The crystal structure of human deoxyhaemoglobin', pdbx_database_id_PubMed: 6726807 }],
});
check('rcsb parses entry metadata',
  pdb.title.includes('DEOXYHAEMOGLOBIN') && pdb.resolutionAngstrom === 1.74
  && pdb.polymerEntityCount === 2 && pdb.experimentalMethod === 'X-RAY DIFFRACTION');
check('rcsb authors/citation not carried',
  !/Fermi|6726807/.test(JSON.stringify(pdb)));
check('rcsb missing fields null, never 0; malformed -> null',
  T.parseRcsbPdbEntry('X', { struct: {} }).resolutionAngstrom === null
  && T.parseRcsbPdbEntry('X', {}) === null);

/* --- ipwho: explicit-IP only --- */
check('explicit IP literal gate: IPv4/IPv6 pass, hostname/empty/bare fail',
  T.isExplicitIpLiteral('8.8.8.8') === true
  && T.isExplicitIpLiteral('2001:4860:4860::8888') === true
  && T.isExplicitIpLiteral('example.com') === false
  && T.isExplicitIpLiteral('') === false
  && T.isExplicitIpLiteral('999.1.1.1') === false
  && T.isExplicitIpLiteral('8.8.8') === false);
check('bare ipwho endpoint never called in fetcher',
  !/fetchJson\('https:\/\/ipwho\.is\/?'\)/.test(src)
  && src.includes('https://ipwho.is/${encodeURIComponent(q)}')
  && src.includes('never the bare endpoint'));
const ipwho = T.parseIpWhoLookup('8.8.8.8', { ip: '8.8.8.8', success: true,
  type: 'IPv4', country: 'United States', country_code: 'US',
  region: 'California', city: 'San Jose', latitude: 37.3393939,
  longitude: -121.8949553, postal: '95025', calling_code: '1',
  connection: { asn: 15169, org: 'Google LLC', isp: 'Google LLC', domain: 'google.com' },
  timezone: { id: 'America/Los_Angeles', utc: '-08:00' } });
check('ipwho parses explicit-IP lookup',
  ipwho.country === 'United States' && ipwho.asn === 15169
  && ipwho.timezoneId === 'America/Los_Angeles' && ipwho.ip === '8.8.8.8');
check('ipwho postal/calling not carried', !/95025/.test(JSON.stringify(ipwho)));
check('ipwho success=false -> null; missing fields null, never 0',
  T.parseIpWhoLookup('8.8.8.8', { success: false }) === null
  && T.parseIpWhoLookup('8.8.8.8', { success: true }).latitude === null);

/* --- ECB EXR: SDMX parse, UNKNOWN-not-zero --- */
const ecb = T.parseEcbExrRate({
  header: { id: '49f87669-07da-4c02-a711-dfab5b1f1bc1', prepared: '2026-12-15T08:44:01.817+00:00' },
  dataSets: [{ series: { '0:0:0:0:0': { observations: {
    '0': [1.0846, 0, 0], '1': [1.088, 0, 0], '2': [null, 0, 0] } } } }],
  structure: { dimensions: {
    series: [
      { id: 'FREQ', values: [{ id: 'D' }] },
      { id: 'CURRENCY', values: [{ id: 'USD' }] },
      { id: 'CURRENCY_DENOM', values: [{ id: 'EUR' }] },
      { id: 'EXR_TYPE', values: [{ id: 'SP00' }] },
      { id: 'EXR_SUFFIX', values: [{ id: 'A' }] }],
    observation: [{ id: 'TIME_PERIOD', values: [
      { id: '2026-12-08' }, { id: '2026-12-09' }, { id: '2026-12-10' }] }],
  } },
});
check('ecb parses SDMX series + dated observations',
  ecb.currency === 'USD' && ecb.currencyDenom === 'EUR' && ecb.frequency === 'D'
  && ecb.observations.length === 3
  && ecb.observations[0].date === '2026-12-08' && ecb.observations[0].rate === 1.0846);
check('ecb missing rate null, never 0; header id not carried',
  ecb.observations[2].rate === null && !/49f87669/.test(JSON.stringify(ecb)));
check('ecb empty observations answered is a value; malformed -> null',
  T.parseEcbExrRate({ dataSets: [{ series: { '0:0:0:0:0': { observations: {} } } }],
    structure: { dimensions: { series: [], observation: [] } } }).observations.length === 0
  && T.parseEcbExrRate({}) === null && T.parseEcbExrRate(null) === null);

report();
