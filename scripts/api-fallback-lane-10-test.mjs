/* API fallback lane 10 (Mapbox): shape, leg picking, honest labels,
 * permanent-storage rejection. Design record only — no fetch, no
 * key, execution DISABLED. Run with esbuild resolvable (worktree
 * node_modules) and TMPDIR set by the caller. */
import { buildSync } from 'esbuild';
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };

const root = new URL('../', import.meta.url).pathname;
const bundle = (entry) => buildSync({ entryPoints: [`${root}${entry}`],
  bundle: true, format: 'esm', write: false }).outputFiles[0].text;
const m = await import(`data:text/javascript,${encodeURIComponent(bundle('src/api-fallback-lanes/lane-10-mapbox.ts'))}`);
const lane = m.API_FALLBACK_LANE;
const pick = m.pickNextLeg;

check('validator clean', m.laneProblems().length === 0,
  m.laneProblems().join('; '));
check('lane 10 mapbox, primary KEY_STORED, temporary gateway action only',
  lane.lane === 10 && lane.id === 'mapbox'
  && lane.primary.provider === 'Mapbox'
  && lane.primary.status === 'KEY_STORED'
  && lane.primary.gatewayActions.join(',') === 'mapbox.geocodeTemporary');
check('legs ordered Mapbox -> Geoapify -> OSM Nominatim -> NO_DATA',
  lane.legs.map((l) => l.provider).join(' -> ')
    === 'Mapbox -> Geoapify -> OSM Nominatim -> NO_DATA',
  lane.legs.map((l) => l.provider).join(' -> '));
check('leg actions: geocodeTemporary -> geo.geocode -> osm.geocode -> null',
  lane.legs.map((l) => l.gatewayAction).join(',')
    === 'mapbox.geocodeTemporary,geo.geocode,osm.geocode,');
check('no duplicate provider; ends NO_DATA with null gateway action',
  new Set(lane.legs.map((l) => l.provider.toLowerCase())).size === lane.legs.length
  && lane.legs.at(-1).kind === 'NO_DATA'
  && lane.legs.at(-1).gatewayAction === null);
check('primary temporary/no-store only: storagePolicy TEMPORARY_NO_STORE, never stored',
  lane.legs[0].storagePolicy === 'TEMPORARY_NO_STORE'
  && lane.legs[0].permanentStorage === false
  && /temporary\/no-store/.test(lane.legs[0].honestState)
  && /never be stored/.test(lane.legs[0].honestState)
  && /permanent geocoding charges/.test(lane.legs[0].honestState));
check('no leg declares permanent storage or a permanent endpoint',
  lane.legs.every((l) => l.permanentStorage === false
    && !/permanent/i.test(l.storagePolicy)
    && !(l.gatewayAction && /permanent/i.test(l.gatewayAction))));
check('near-limit 80% switch-before-limit and 429 hard-stop rule present',
  lane.nearLimit.thresholdPct === 80
  && lane.nearLimit.action === 'switch to next leg before limit'
  && lane.on429 === 'HARD_STOP_THIS_PROVIDER_NEVER_RETRY_SWITCH_DISTINCT_PROVIDER_ONCE');
check('execution DISABLED, no live claim',
  lane.execution === 'DISABLED' && lane.liveClaim === false);
check('honest labels: fallback never proves Mapbox token; Geoapify names answering source',
  lane.legs.slice(1, 3).every((l) => /never proves the Mapbox token/.test(l.honestState))
  && /answering source must be named/.test(lane.legs[1].honestState)
  && /NOT_CONFIGURED/.test(lane.legs[2].honestState)
  && /1 request\/second/.test(lane.legs[2].honestState));
check('module self-contained: no imports',
  !/^\s*import\s/m.test(readFileSync(`${root}src/api-fallback-lanes/lane-10-mapbox.ts`, 'utf8')));

/* laneProblems must reject a permanent-storage leg however it is
 * smuggled in: flag, storage policy, or permanent endpoint. */
const clone = () => JSON.parse(JSON.stringify(lane));
const byFlag = clone(); byFlag.legs[1].permanentStorage = true;
check('validator rejects permanentStorage flag on a fallback leg',
  m.laneProblems(byFlag).some((p) => /permanentStorage/.test(p)),
  m.laneProblems(byFlag).join('; '));
const byPolicy = clone(); byPolicy.legs[0].storagePolicy = 'PERMANENT';
check('validator rejects PERMANENT storagePolicy on the primary leg',
  m.laneProblems(byPolicy).some((p) => /permanent storage/.test(p)),
  m.laneProblems(byPolicy).join('; '));
const byEndpoint = clone();
byEndpoint.legs[0].gatewayAction = 'mapbox.geocodePermanent';
check('validator rejects permanent geocoding endpoint',
  m.laneProblems(byEndpoint).some((p) => /permanent endpoint/.test(p)),
  m.laneProblems(byEndpoint).join('; '));
const byPrimary = clone();
byPrimary.primary.gatewayActions = ['mapbox.geocodePermanent'];
check('validator rejects permanent action in primary gatewayActions',
  m.laneProblems(byPrimary).some((p) => /permanent geocoding — forbidden/.test(p)),
  m.laneProblems(byPrimary).join('; '));

check('pick: fresh state picks primary leg 0',
  pick({ failedLegIndexes: [], usagePct: 10, rateLimited: false }) === 0);
check('pick: unknown usage (null) does not skip primary',
  pick({ failedLegIndexes: [], usagePct: null, rateLimited: false }) === 0);
check('pick: usage 79% still primary; 80% near-limit switches to Geoapify leg 1',
  pick({ failedLegIndexes: [], usagePct: 79, rateLimited: false }) === 0
  && pick({ failedLegIndexes: [], usagePct: 80, rateLimited: false }) === 1);
check('pick: 429 hard-stops primary, switches to distinct provider leg 1',
  pick({ failedLegIndexes: [], usagePct: 10, rateLimited: true }) === 1);
check('pick: failed legs never retried, walks the chain in order',
  pick({ failedLegIndexes: [0], usagePct: null, rateLimited: false }) === 1
  && pick({ failedLegIndexes: [0, 1], usagePct: null, rateLimited: false }) === 2);
check('pick: exhausted returns -1 NO_DATA, never the NO_DATA index',
  pick({ failedLegIndexes: [0, 1, 2], usagePct: null, rateLimited: false }) === -1
  && pick({ failedLegIndexes: [0, 1, 2, 3], usagePct: 100, rateLimited: true }) === -1);
check('pick: near-limit + Geoapify failure still lands on Nominatim, then NO_DATA',
  pick({ failedLegIndexes: [1], usagePct: 95, rateLimited: false }) === 2
  && pick({ failedLegIndexes: [1, 2], usagePct: 95, rateLimited: false }) === -1);

console.log(`\napi-fallback-lane-10: ${pass}/${pass + fail} passed`);
if (fail) process.exit(1);
