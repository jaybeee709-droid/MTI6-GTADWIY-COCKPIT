/* Full API hookup matrix: every master row, census family,
 * orphan and gateway action covered exactly once; transports,
 * fallbacks, honest statuses and next tests on every row;
 * DexPaprika/Cesium/Guardian KEY_STORED per 2026-12-24 owner
 * update; no fake live, execution disabled. */
import { buildSync } from 'esbuild';
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };

const root = new URL('../', import.meta.url).pathname;
const bundle = (entry) => buildSync({ entryPoints: [`${root}${entry}`],
  bundle: true, format: 'esm', write: false }).outputFiles[0].text;
const m = await import(`data:text/javascript,${encodeURIComponent(bundle('src/api-full-hookup-matrix.ts'))}`);
const master = await import(`data:text/javascript,${encodeURIComponent(bundle('src/function-connection-master.ts'))}`);
const census = await import(`data:text/javascript,${encodeURIComponent(bundle('src/gateway-action-census.ts'))}`);
const rows = m.API_FULL_HOOKUP_MATRIX;
const counts = m.apiHookupCounts();
const byId = new Map(rows.map((r) => [r.id, r]));
const byProvider = (p) => rows.filter((r) => r.provider === p);

/* --- coverage exactly once, pinned to source registries --- */
check('validator clean (coverage + honesty shape)',
  m.validateApiFullHookupMatrix().length === 0,
  m.validateApiFullHookupMatrix().join('; '));
check('every master row covered exactly once',
  counts.masterCovered === master.FUNCTION_CONNECTION_MASTER.length,
  `${counts.masterCovered} vs ${master.FUNCTION_CONNECTION_MASTER.length}`);
check('every census family + orphan covered exactly once',
  counts.censusFamiliesCovered === census.GATEWAY_ACTION_CENSUS.length
  && counts.orphansCovered === census.GATEWAY_CENSUS_ORPHANS.length);
check('every gateway action covered exactly once (229)',
  counts.gatewayActionsCovered === 229
  && counts.gatewayActionsCovered === census.GATEWAY_CENSUS_COUNTS.actions);
check('counts derived sum to total',
  Object.values(counts.byStatus).reduce((a, b) => a + b, 0) === counts.total
  && Object.values(counts.byTransport).reduce((a, b) => a + b, 0) === counts.total);

/* --- owner 2026-12-24 key-stored update --- */
for (const p of ['DexPaprika']) {
  const r = byProvider(p);
  check(`${p}: exactly one row, KEY_STORED (not connected), env NAME present`,
    r.length === 1 && r[0].status === 'KEY_STORED'
    && r[0].keyEnvNames.length >= 1
    && /not connected/i.test(r[0].statusBasis)
    && r[0].liveClaim === false,
    JSON.stringify(r.map((x) => [x.id, x.status])));
}
check('Cesium/Guardian env names are the recorded NAMEs',
  byId.get('gateway.cesium').keyEnvNames.includes('MTI6_CESIUM_ION_TOKEN')
  && byId.get('gateway.guardian').keyEnvNames.includes('MTI6_GUARDIAN_API_KEY')
  && byProvider('DexPaprika')[0].keyEnvNames.includes('MTI6_DEXPAPRIKA_API_KEY')
  && byProvider('DexPaprika')[0].gatewayActions.includes('dexpaprika.token'));

/* --- honest statuses, no promotion --- */
check('recorded-live set is exactly the dated-record legs',
  rows.filter((r) => r.status === 'RECORDED_LIVE').map((r) => r.id).sort().join()
  === ['gateway.cameras', 'gateway.cmc', 'gateway.crypto', 'gateway.disasters',
    'gateway.dns', 'gateway.finnhub', 'gateway.flights', 'gateway.fx',
    'gateway.geo', 'gateway.github', 'gateway.groq', 'gateway.market',
    'gateway.alphavantage', 'gateway.nasa', 'gateway.openweather', 'gateway.rpc', 'gateway.solana',
    'gateway.streams', 'gateway.transit'].sort().join(),
  rows.filter((r) => r.status === 'RECORDED_LIVE').map((r) => r.id).join(','));
check('every RECORDED_LIVE basis says not remeasured; none claims live',
  rows.filter((r) => r.status === 'RECORDED_LIVE')
    .every((r) => /not remeasured|unmeasured/i.test(r.statusBasis) && r.liveClaim === false));
check('KEY_STORED 25: Dec 24 eight + Dec 26 evening ten + voice/avatar six catalog legs + Hugging Face Dec 28',
  rows.filter((r) => r.status === 'KEY_STORED').map((r) => r.id).sort().join()
  === 'gateway.anam,gateway.cartesia,gateway.census,gateway.cesium,gateway.congress,gateway.courtlistener,gateway.deepgram,gateway.dexpaprika,gateway.edenai,gateway.eia,gateway.elevenlabs,gateway.fred,gateway.gnews,gateway.guardian,gateway.huggingface,gateway.lifi,gateway.mapbox,gateway.nps,gateway.nrel,gateway.ollama,gateway.openaq,gateway.openchargemap,gateway.simli,gateway.tavus,gateway.usda',
  rows.filter((r) => r.status === 'KEY_STORED').map((r) => r.id).join(','));
check('Dec 26 evening pinned sets: 10 KEY_STORED, NYT/RIDB blocked NC, NASA FIRMS recorded-live unchanged',
  m.OWNER_KEY_STORED_2026_12_26_EVENING.length === 10
  && m.OWNER_KEY_STORED_2026_12_26_EVENING.every((id) => byId.get(id).status === 'KEY_STORED'
    && /not connected/i.test(byId.get(id).statusBasis) && byId.get(id).liveClaim === false)
  && byId.get('gateway.nyt').status === 'NOT_CONNECTED'
  && /registrations closed/.test(byId.get('gateway.nyt').statusBasis)
  && byId.get('gateway.ridb').status === 'NOT_CONNECTED'
  && /phone/.test(byId.get('gateway.ridb').statusBasis)
  && byId.get('gateway.nasa').status === 'RECORDED_LIVE'
  && /api\.nasa\.gov key verified present/.test(byId.get('gateway.nasa').statusBasis));
check('counts sum: 19 recorded + 30 connection-tested + 2 rate-limited + 2 upstream-error + 25 key-stored + 14 configured + 59 wired-keyless + 10 local + 38 NC = 199 (research Dec30 +6 rows; was 173)',
  counts.total === 199 && counts.byStatus.RECORDED_LIVE === 19
  && counts.byStatus.CONNECTION_TESTED === 30
  && counts.byStatus.RATE_LIMITED === 2
  && counts.byStatus.UPSTREAM_ERROR === 2
  && counts.byStatus.KEY_STORED === 25 && counts.byStatus.CONFIGURED_UNTESTED === 14
  && counts.byStatus.WIRED_KEYLESS_UNTESTED === 59
  && counts.byStatus.LOCAL_ONLY === 10 && counts.byStatus.NOT_CONNECTED === 38);
check('connection-tested set is exactly the 30 dated 2026-12-27 matrix rows, never LIVE/STAR',
  rows.filter((r) => r.status === 'CONNECTION_TESTED').map((r) => r.id).sort().join()
  === ['gateway.archive','gateway.arxiv','gateway.bls','gateway.crossref','gateway.dbpedia','gateway.defillama','gateway.digitraffic',
    'gateway.edgar','gateway.europepmc','gateway.fcc','gateway.gbif','gateway.grants','gateway.inaturalist','gateway.musicbrainz','gateway.nyc','gateway.nws',
    'gateway.openalex','gateway.openfda','gateway.openfoodfacts','gateway.openlibrary','gateway.openmeteo','gateway.openverse','gateway.osm','gateway.pubmed',
    'gateway.sunrise','gateway.swpc','gateway.tvmaze','gateway.usaspending','gateway.usgs','gateway.wikidata'].sort().join()
  && rows.filter((r) => r.status === 'CONNECTION_TESTED')
    .every((r) => /2026-12-27/.test(r.statusBasis) && /not LIVE/i.test(r.statusBasis)
      && r.liveClaim === false));
check('next lane C + get/get2/get3 lane B: semanticscholar RATE_LIMITED 429, commons/loc UPSTREAM_ERROR 502 not retried, nasa RECORDED_LIVE eonet note, wired-keyless = opensky/mta/osrm + 5 get3-B + 14 get3-C + 12 research Dec28-29 rows (get2-B 7 promoted ~17:22 EST; census geocode leg note in KEY_STORED census row)',
  byId.get('gateway.semanticscholar').status === 'RATE_LIMITED'
  && /429/.test(byId.get('gateway.semanticscholar').statusBasis)
  && /not connection-tested/i.test(byId.get('gateway.semanticscholar').statusBasis)
  && byId.get('gateway.semanticscholar').liveClaim === false
  && byId.get('gateway.nasa').status === 'RECORDED_LIVE'
  && /nasa\.eonet CONNECTION_TESTED 2026-12-27 ~09:25 EST/.test(byId.get('gateway.nasa').statusBasis)
  && ['gateway.commons', 'gateway.loc'].every((id) =>
    byId.get(id).status === 'UPSTREAM_ERROR'
    && /502/.test(byId.get(id).statusBasis)
    && /not retried/.test(byId.get(id).statusBasis)
    && /not connection-tested/i.test(byId.get(id).statusBasis)
    && byId.get(id).liveClaim === false)
  && /usgs\.volcanoes answered 2026-12-27 ~10:01 EST/.test(byId.get('gateway.usgs').statusBasis)
  && rows.filter((r) => r.status === 'WIRED_KEYLESS_UNTESTED').map((r) => r.id).sort().join()
    === 'gateway.allratestoday,gateway.alphafold,gateway.alterlab,gateway.austin,gateway.bart,gateway.bis,gateway.boe,gateway.carpathian,gateway.cdc,gateway.celestrak,gateway.checklistbank,gateway.chembl,gateway.coinpaprika,gateway.commodityorigins,gateway.copernicus,gateway.datamuse,gateway.dexscreener,gateway.dryscout,gateway.ecb,gateway.envstreams,gateway.epss,gateway.fxtrusts,gateway.gdelt,gateway.geckoterminal,gateway.hibp,gateway.iceland,gateway.jokeapi,gateway.jolpica,gateway.jsonplaceholder,gateway.launchlibrary,gateway.librivox,gateway.mbta,gateway.mta,gateway.nager,gateway.openf1,gateway.opensky,gateway.opentargets,gateway.orcapot,gateway.osrm,gateway.osv,gateway.overture,gateway.panoramax,gateway.perilscore,gateway.phishfeed,gateway.pocketworld,gateway.poetrydb,gateway.pokeapi,gateway.rcsb,gateway.rss,gateway.scamblocklist,gateway.shadowwhisperer,gateway.sofia,gateway.trifecta,gateway.unesco,gateway.uogw,gateway.who,gateway.wikivoyage,gateway.worldbank,gateway.worms'
  && byId.get('gateway.census').status === 'KEY_STORED'
  && /census\.geocode CONNECTION_TESTED 2026-12-27 ~17:22 EST/.test(byId.get('gateway.census').statusBasis)
  && ['gateway.dbpedia','gateway.musicbrainz','gateway.openfoodfacts','gateway.bls','gateway.fcc','gateway.wikidata','gateway.tvmaze']
    .every((id) => byId.get(id).status === 'CONNECTION_TESTED'
      && /17:22 EST/.test(byId.get(id).statusBasis)));
check('fred row stays KEY_STORED (keyed leg untested) with fred.csv dated note; cameras basis carries Seattle LOCATION_ONLY',
  byId.get('gateway.fred').status === 'KEY_STORED'
  && /fred\.csv CONNECTION_TESTED 2026-12-27/.test(byId.get('gateway.fred').statusBasis)
  && /Seattle LOCATION_ONLY/.test(byId.get('gateway.cameras').statusBasis)
  && /never live video/.test(byId.get('gateway.cameras').statusBasis));
check('open items stay NOT_CONNECTED (SerpApi/Coinbase/Uphold/Tailscale/Relay/browser)',
  ['gateway.serpapi', 'gateway.coinbase', 'orphan.uphold',
    'orphan.tailscale', 'gateway.relay', 'gateway.browser']
    .every((id) => byId.get(id)?.status === 'NOT_CONNECTED'));
check('configured-untested legs named (star/onchain/sovereign/memory); osm promoted dated',
  ['gateway.star', 'gateway.onchain', 'gateway.sovereign', 'gateway.memory']
    .every((id) => byId.get(id)?.status === 'CONFIGURED_UNTESTED')
  && byId.get('gateway.osm')?.status === 'CONNECTION_TESTED'
  && /osm\.reverse not probed/.test(byId.get('gateway.osm').statusBasis));
check('statuses only from the honest four; no plain LIVE anywhere',
  rows.every((r) => m.HOOKUP_STATUSES.includes(r.status))
  && !rows.some((r) => r.status === 'LIVE' || r.status === 'CONNECTED'));

/* --- transport classification across all kinds --- */
check('all transport kinds present (HTTPS/socket/RPC/wireless/GraphQL/SSE/webhook/local)',
  ['HTTPS', 'WEBSOCKET', 'SOCKET', 'RPC', 'WIRELESS', 'GRAPHQL', 'SSE', 'WEBHOOK', 'LOCAL']
    .every((t) => counts.byTransport[t] >= 1),
  JSON.stringify(counts.byTransport));
check('transport spot checks: tailscale wireless, rpc RPC, finnhub HTTPS+WS detail',
  byId.get('orphan.tailscale').transport === 'WIRELESS'
  && byId.get('gateway.rpc').transport === 'RPC'
  && byId.get('gateway.onchain').transport === 'RPC'
  && /WSS/.test(byId.get('gateway.finnhub').transportDetail)
  && byId.get('master.socket.public-ws').transport === 'WEBSOCKET');

/* --- every row complete: env NAMEs, fallback, next test --- */
check('every row has fallback + next test + basis',
  rows.every((r) => r.fallback.trim() && r.nextTest.trim() && r.statusBasis.trim()));
check('env entries are bare NAMEs, no values, no DeepSeek, no secret shapes',
  rows.every((r) => r.keyEnvNames.every((n) => /^[A-Z][A-Z0-9_]*$/.test(n)))
  && !/deepseek/i.test(JSON.stringify(rows))
  && !/(sk-[A-Za-z0-9]|ghp_[A-Za-z0-9]|AKIA[A-Z0-9]|-----BEGIN)/.test(JSON.stringify(rows)));
check('keyed rows carry env NAMEs; orphans/master seams invent no gateway action',
  counts.keyedRows > 0
  && rows.filter((r) => r.censusFamilies.length === 0)
    .every((r) => r.gatewayActions.length === 0));
check('fallbacks are honest (NO_DATA / named chain / refusal, never invented data)',
  /NO_DATA/.test(byId.get('gateway.fx').fallback)
  && /CoinGecko/.test(byId.get('gateway.sovereign').fallback)
  && /Refusal/.test(byId.get('gateway.browser').fallback));

/* --- gates --- */
check('execution DISABLED everywhere; matrix cannot execute',
  rows.every((r) => r.execution === 'DISABLED' && r.liveClaim === false)
  && m.apiFullHookupCanExecute() === false);
const src = readFileSync(`${root}src/api-full-hookup-matrix.ts`, 'utf8');
check('source makes no network call and reads no env values',
  !/fetch\(|XMLHttpRequest|WebSocket\(|process\.env|import\.meta\.env/.test(src));

console.log(`\n${pass}/${pass + fail} api-full-hookup-matrix checks passed`);
console.log(`rows=${counts.total} byStatus=${JSON.stringify(counts.byStatus)} byTransport=${JSON.stringify(counts.byTransport)}`);
process.exit(fail ? 1 : 0);
