/* API Tier 13 (2026-12-15) contract test.
 * Pure fixtures shaped from the 2026-12-15 live probes — no network.
 * Pins: exact cost classes, panel 72 -> 78 (not the 90/82 registry),
 * EMSC source ids dropped, MBTA ids/links dropped, Digitraffic MMSI
 * never carried (counts only), Stacks hashes dropped, XRPL host id /
 * node key dropped, Ensembl transcript id dropped, documented
 * exclusions (OpenSky/adsb.lol/aviationweather no browser CORS,
 * airplanes.live keyed, GDACS timeout, USGS volcano 403, MeteoAlarm
 * no CORS, ChEMBL 500, Sui deprecated, Solana 403), Tier 13 mounted
 * in ApiTierPanel, fetch-on-demand. */
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const T = await loadBundled('src/live-data-tier13.ts', 'live-data-tier13');
const { check, report } = makeChecks('API Tier 13');

check('6 Tier 13 providers registered', T.TIER13_PROVIDERS.length === 6);
check('unique provider ids', new Set(T.TIER13_PROVIDERS.map((p) => p.id)).size === 6);
check('every provider probed 2026-12-15 with 200 + CORS evidence',
  T.TIER13_PROVIDERS.every((p) => p.probedAt === '2026-12-15' && p.probeResult.includes('200') && p.probeResult.includes('CORS')));
check('no credential required anywhere',
  T.TIER13_PROVIDERS.every((p) => p.credentialState === 'NONE_REQUIRED'));
check('cost classes exact: all FREE_WITH_LIMITS, none blanket FREE KEYLESS',
  T.TIER13_PROVIDERS.every((p) => p.costClass === 'FREE_WITH_LIMITS'));
check('endpoints https, no key material',
  T.TIER13_PROVIDERS.every((p) => p.endpoint.startsWith('https://')
    && !/api[_-]?key|token=|secret/i.test(p.endpoint)));
check('limits stated only where probed, UNKNOWN elsewhere',
  T.TIER13_PROVIDERS.filter((p) => p.probeResult.includes('UNKNOWN')).length === 3
  && T.TIER13_PROVIDERS.find((p) => p.id === 'mbta-service-alerts').probeResult.includes('20/min')
  && T.TIER13_PROVIDERS.find((p) => p.id === 'ensembl-gene-lookup').probeResult.includes('55,000/hour'));
check('no Tier 13 id duplicates a Tier 1-12 provider id', (() => {
  const prior = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
    .map((n) => readFileSync(`src/live-data-tier${n}.ts`, 'utf8')).join('\n');
  return T.TIER13_PROVIDERS.every((p) => !prior.includes(`id: '${p.id}'`));
})());
const src = readFileSync('src/live-data-tier13.ts', 'utf8');
check('no secret / execution / broadcast surface in module',
  !/privateKey|seed phrase|sendTransaction|eth_sendRawTransaction|broadcastTransaction/i.test(src));
check('panel count discipline: 72 -> 78, not conflated with 90/82 registry',
  src.includes('72 governed keyless') && src.includes('78') && src.includes('90-provider registry'));
check('exclusions documented (no-CORS flight feeds, keyed airplanes.live, GDACS timeout, volcano 403, ChEMBL 500, Sui deprecated, Solana 403)',
  src.includes('OpenSky') && src.includes('airplanes.live') && src.includes('GDACS')
  && src.includes('volcano') && src.includes('ChEMBL') && src.includes('Sui')
  && src.includes('Solana'));
check('clean reserves documented (USGS water, MET Norway UA terms, CityBikes heavy, RxNorm, Met v1.1, OBIS)',
  src.includes('USGS water') && src.includes('MET Norway') && src.includes('CityBikes')
  && src.includes('RxNorm') && src.includes('Met Museum v1.1') && src.includes('OBIS'));
check('barrel re-exports Tier 13 fetchers',
  readFileSync('src/live-data.ts', 'utf8').includes("from './live-data-tier13'"));

const panel = readFileSync('src/worlds/ApiTierPanel.tsx', 'utf8');
check('panel mounts every Tier 13 fetcher',
  ['fetchSeismicEvents', 'fetchMbtaAlerts', 'fetchMarineAisSummary',
   'fetchStacksStatus', 'fetchXrplServerInfo', 'fetchEnsemblGene']
    .every((f) => panel.includes(f)));
check('panel counts Tier 1-13 providers (78 total)',
  panel.includes('TIER12_PROVIDERS.length + TIER13_PROVIDERS.length'));
check('panel still fetch-on-demand', panel.includes('LOAD LIVE') && !/useEffect/.test(panel));

/* --- EMSC: events parsed, source ids/auth dropped --- */
const seis = T.parseSeismicEvents({ type: 'FeatureCollection', metadata: { count: 3 },
  features: [{ type: 'Feature', id: '20261215_0000064',
    geometry: { type: 'Point', coordinates: [-71.28, -34.74, -83.2] },
    properties: { source_id: '2104526', source_catalog: 'EMSC-RTS', auth: 'CSN',
      time: '2026-12-15T06:15:43.0Z', flynn_region: "LIBERTADOR O'HIGGINS, CHILE",
      lat: -34.74, lon: -71.28, depth: 83.2, mag: 2.5, magtype: 'ml',
      unid: '20261215_0000064' } }] });
check('seismic parses event row + count',
  seis.reportedCount === 3 && seis.rows[0].magnitude === 2.5
  && seis.rows[0].region.includes('CHILE') && seis.rows[0].depthKm === 83.2);
check('seismic source ids/auth not carried',
  !/2104526|CSN|20261215_0000064/.test(JSON.stringify(seis)));
check('seismic empty answered is a value; malformed -> null',
  T.parseSeismicEvents({ metadata: { count: 0 }, features: [] }).rows.length === 0
  && T.parseSeismicEvents({}) === null && T.parseSeismicEvents(null) === null);

/* --- MBTA: alerts parsed, ids/links dropped --- */
const mbta = T.parseMbtaAlerts({ data: [{ id: '1001814', type: 'alert',
  links: { self: '/alerts/1001814' },
  attributes: { effect: 'STATION_ISSUE', severity: 1,
    header: 'Platform renovations at Jackson Square.',
    updated_at: '2026-07-21T20:49:43-04:00',
    active_period: [{ start: '2025-09-27T03:00:00-04:00', end: null }] } }] });
check('mbta parses alert row',
  mbta.rows[0].effect === 'STATION_ISSUE' && mbta.rows[0].severity === 1
  && mbta.rows[0].activeEnd === null);
check('mbta ids/links not carried', !/1001814|alerts\//.test(JSON.stringify(mbta)));
check('mbta empty answered is a value; malformed -> null',
  T.parseMbtaAlerts({ data: [] }).rows.length === 0
  && T.parseMbtaAlerts({}) === null);

/* --- Digitraffic AIS: counts only, MMSI never carried --- */
const ais = T.parseMarineAisSummary({ type: 'FeatureCollection',
  dataUpdatedTime: '2026-12-15T06:29:31Z',
  features: [
    { mmsi: 304111000, type: 'Feature', geometry: { type: 'Point', coordinates: [21.31, 58.94] },
      properties: { mmsi: 304111000, sog: 9.7, cog: 214.2, heading: 213 } },
    { mmsi: 230944110, type: 'Feature', geometry: { type: 'Point', coordinates: [22.0, 59.0] },
      properties: { mmsi: 230944110, sog: 0.0, cog: 0, heading: 90 } }] });
check('ais summary counts vessels + underway',
  ais.vesselCount === 2 && ais.underwayCount === 1
  && ais.dataUpdatedTime === '2026-12-15T06:29:31Z');
check('ais MMSI never carried', !/304111000|230944110|mmsi/i.test(JSON.stringify(ais)));
check('ais no speed reported -> underway null, never 0; malformed -> null',
  T.parseMarineAisSummary({ features: [{ properties: {} }] }).underwayCount === null
  && T.parseMarineAisSummary({}) === null);

/* --- Stacks: status parsed, hashes dropped --- */
const stx = T.parseStacksStatus({ server_version: 'stacks-blockchain-api v9.10.2 (HEAD:fbc7c20)',
  status: 'ready',
  chain_tip: { block_height: 9726517, burn_block_height: 980241,
    block_hash: '0x06fcc109152e904d786e2652cf9dcb449efb7db1ca68077e552ca1d3360f915a',
    index_block_hash: '0xeb0c3ccde79531cd7ec5abc1f3d15811a3f269d3d743aec5518e5465c8a1ccff' } });
check('stacks parses status + heights',
  stx.status === 'ready' && stx.blockHeight === 9726517 && stx.burnBlockHeight === 980241);
check('stacks hashes not carried', !/0x06fcc|0xeb0c3/.test(JSON.stringify(stx)));
check('stacks missing fields null, never 0; malformed -> null',
  T.parseStacksStatus({ chain_tip: {} }).blockHeight === null
  && T.parseStacksStatus({}) === null);

/* --- XRPL: server info parsed, host/key dropped --- */
const xrpl = T.parseXrplServerInfo({ result: { info: {
  build_version: '3.4.1', complete_ledgers: '32570-108999514', server_state: 'full',
  load_factor: 1, peers: 202, uptime: 1274075, hostid: 'SHANIYA',
  pubkey_node: 'n9JYyEykXivfrxhBS1wUs7Nqjy9QHaMp3aU288ojpQNWNyarL3hA',
  ports: [{ port: '4000', protocol: ['ws', 'http'] }],
  validated_ledger: { seq: 108999514, hash: 'DACA72C3989AE86510B3E0E258A0FF' } } } });
check('xrpl parses server info',
  xrpl.serverState === 'full' && xrpl.validatedLedgerSeq === 108999514 && xrpl.peers === 202);
check('xrpl host id / node key / ports not carried',
  !/SHANIYA|n9JYyEyk|4000/.test(JSON.stringify(xrpl)));
check('xrpl missing fields null, never 0; malformed -> null',
  T.parseXrplServerInfo({ result: { info: {} } }).peers === null
  && T.parseXrplServerInfo({}) === null);

/* --- Ensembl: gene parsed, transcript/accession dropped --- */
const gene = T.parseEnsemblGene('BRCA2', { id: 'ENSG00000139618', assembly_name: 'GRCh38',
  strand: 1, start: 32315086, end: 32400268, species: 'homo_sapiens',
  canonical_transcript: 'ENST00000380152.8', biotype: 'protein_coding',
  object_type: 'Gene', display_name: 'BRCA2', seq_region_name: '13',
  description: 'BRCA2 DNA repair associated [Source:HGNC Symbol;Acc:HGNC:1101]' });
check('ensembl parses gene record',
  gene.displayName === 'BRCA2' && gene.biotype === 'protein_coding'
  && gene.seqRegionName === '13' && gene.start === 32315086);
check('ensembl transcript/accession not carried',
  !/ENST00000380152|HGNC:1101|ENSG00000139618/.test(JSON.stringify(gene)));
check('ensembl missing fields null, never 0; malformed -> null',
  T.parseEnsemblGene('X', { display_name: 'X' }).start === null
  && T.parseEnsemblGene('X', {}) === null);

report();
