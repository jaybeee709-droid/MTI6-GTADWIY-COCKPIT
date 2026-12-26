/* API fallback lane 19/20 — OpenChargeMap primary (NOT_CONNECTED),
 * NREL stations fallback (NOT_CONNECTED), terminal NO_DATA charging
 * points. Self-contained lane: shape, honesty, near-limit 80, 429
 * HARD_STOP, pickNextLeg, laneProblems. No fetch, no keys, no live. */
import { buildSync } from 'esbuild';
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };

const root = new URL('../', import.meta.url).pathname;
const src = readFileSync(`${root}src/api-fallback-lanes/lane-19-openchargemap.ts`, 'utf8');
const bundle = buildSync({
  entryPoints: [`${root}src/api-fallback-lanes/lane-19-openchargemap.ts`],
  bundle: true, format: 'esm', write: false,
}).outputFiles[0].text;
const m = await import(`data:text/javascript,${encodeURIComponent(bundle)}`);
const lane = m.API_FALLBACK_LANE;

/* --- lane identity + honesty gates --- */
check('lane 19 of 20, id openchargemap',
  lane.lane === 19 && lane.ofLanes === 20 && lane.id === 'openchargemap');
check('execution DISABLED, liveClaim false, readOnly',
  lane.execution === 'DISABLED' && lane.liveClaim === false && lane.readOnly === true);
check('laneProblems clean on shipped lane', m.laneProblems().length === 0,
  m.laneProblems().join('; '));
check('self-contained: no imports, no fetch',
  !/^\s*import\s/m.test(src) && !/\bfetch\s*\(/.test(src));

/* --- legs: primary, fallback, terminal NO_DATA --- */
check('exactly 3 legs, primary is legs[0]',
  lane.legs.length === 3 && lane.primary === lane.legs[0]);
check('primary OpenChargeMap openchargemap.poi NOT_CONNECTED READ_ONLY',
  lane.primary.providerId === 'openchargemap'
  && lane.primary.action === 'openchargemap.poi'
  && lane.primary.role === 'PRIMARY'
  && lane.primary.status === 'NOT_CONNECTED'
  && lane.primary.access === 'READ_ONLY'
  && lane.primary.keyEnvName === 'MTI6_OPENCHARGEMAP_API_KEY');
check('fallback NREL nrel.stations NOT_CONNECTED READ_ONLY',
  lane.legs[1].providerId === 'nrel'
  && lane.legs[1].action === 'nrel.stations'
  && lane.legs[1].role === 'FALLBACK'
  && lane.legs[1].status === 'NOT_CONNECTED'
  && lane.legs[1].access === 'READ_ONLY'
  && lane.legs[1].keyEnvName === 'MTI6_NREL_API_KEY');
check('terminal NO_DATA charging points, no action/key',
  lane.legs[2].role === 'TERMINAL' && lane.legs[2].status === 'NO_DATA'
  && lane.legs[2].action === null && lane.legs[2].keyEnvName === null
  && /NO_DATA/.test(lane.legs[2].data));
check('key entries are env NAMES only, no key-shaped values in source',
  lane.legs.every((l) => l.keyEnvName === null
    || /^MTI6_[A-Z0-9_]+_API_KEY$/.test(l.keyEnvName))
  && !/(sk-|api[_-]?key\s*[:=]\s*['"][A-Za-z0-9]{12,})/i.test(src));

/* --- near-limit 80 + 429 HARD_STOP policy --- */
check('nearLimit80 = 80% stop leg and pick next',
  lane.nearLimit80.thresholdPercent === 80
  && lane.nearLimit80.action === 'STOP_LEG_AND_PICK_NEXT');
check('on429 HARD_STOP, no retry, pick next',
  lane.on429.policy === 'HARD_STOP' && lane.on429.retry === false
  && lane.on429.action === 'STOP_LEG_AND_PICK_NEXT');

/* --- pickNextLeg: honest default is terminal NO_DATA --- */
const dflt = m.pickNextLeg();
check('default pick = terminal NO_DATA (both legs NOT_CONNECTED)',
  dflt.isTerminal && dflt.dataState === 'NO_DATA'
  && dflt.reason === 'NO_CONNECTED_LEG_NO_DATA'
  && dflt.legId === 'no-data-charging-points'
  && dflt.skipped.length === 2);
check('primary AVAILABLE (caller-proved) picks primary',
  m.pickNextLeg({ statusByLegId: { 'openchargemap-poi': 'AVAILABLE' } }).reason
    === 'PRIMARY_AVAILABLE');
check('primary failed + fallback AVAILABLE picks fallback',
  m.pickNextLeg({
    statusByLegId: { 'openchargemap-poi': 'AVAILABLE', 'nrel-stations': 'AVAILABLE' },
    failedLegIds: ['openchargemap-poi'],
  }).reason === 'FALLBACK_AVAILABLE');
check('429 on primary HARD_STOPs it, picks fallback, no retry path',
  m.pickNextLeg({
    statusByLegId: { 'openchargemap-poi': 'AVAILABLE', 'nrel-stations': 'AVAILABLE' },
    rateLimitedLegIds: ['openchargemap-poi'],
  }).legId === 'nrel-stations');
check('usage 80% exactly trips near-limit, picks fallback',
  m.pickNextLeg({
    statusByLegId: { 'openchargemap-poi': 'AVAILABLE', 'nrel-stations': 'AVAILABLE' },
    usagePercentByLegId: { 'openchargemap-poi': 80 },
  }).legId === 'nrel-stations');
check('usage 79.9% stays on primary; UNKNOWN usage does not block',
  m.pickNextLeg({
    statusByLegId: { 'openchargemap-poi': 'AVAILABLE' },
    usagePercentByLegId: { 'openchargemap-poi': 79.9 },
  }).legId === 'openchargemap-poi'
  && m.pickNextLeg({
    statusByLegId: { 'openchargemap-poi': 'AVAILABLE' },
    usagePercentByLegId: { 'openchargemap-poi': null },
  }).legId === 'openchargemap-poi');
check('all legs 429/failed/near-limit ends at NO_DATA, never invented',
  m.pickNextLeg({
    statusByLegId: { 'openchargemap-poi': 'AVAILABLE', 'nrel-stations': 'AVAILABLE' },
    rateLimitedLegIds: ['openchargemap-poi'],
    usagePercentByLegId: { 'nrel-stations': 95 },
  }).dataState === 'NO_DATA');

/* --- laneProblems catches dishonest mutations --- */
const clone = () => structuredClone(lane);
const bad1 = clone(); bad1.liveClaim = true;
check('laneProblems flags liveClaim true',
  m.laneProblems(bad1).some((p) => /liveClaim/.test(p)));
const bad2 = clone(); bad2.legs[0].status = 'CONNECTED';
check('laneProblems flags primary upgraded without probe',
  m.laneProblems(bad2).some((p) => /NOT_CONNECTED/.test(p)));
const bad3 = clone(); bad3.on429.policy = 'RETRY'; bad3.on429.retry = true;
check('laneProblems flags 429 retry policy',
  m.laneProblems(bad3).filter((p) => /on429/.test(p)).length === 2);
const bad4 = clone(); bad4.nearLimit80.thresholdPercent = 95;
check('laneProblems flags near-limit not 80',
  m.laneProblems(bad4).some((p) => /nearLimit80/.test(p)));
const bad5 = clone(); bad5.legs[2].status = 'NOT_CONNECTED';
check('laneProblems flags missing terminal NO_DATA',
  m.laneProblems(bad5).some((p) => /TERMINAL NO_DATA/.test(p)));
const bad6 = clone(); bad6.execution = 'ENABLED';
check('laneProblems flags execution enabled',
  m.laneProblems(bad6).some((p) => /execution/.test(p)));

console.log(`\napi-fallback-lane-19: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
