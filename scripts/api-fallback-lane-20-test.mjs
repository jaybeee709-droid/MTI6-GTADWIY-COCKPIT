/* Lane 20/20 API fallback — FRED: primary fred.series NOT_CONNECTED,
 * World Bank keyless CANDIDATE_NOT_CONNECTED, then labelled stale cache
 * (dated series, never live), then NO_DATA. Near-limit 80% spares the
 * primary; 429 is a hard stop for every network leg. Execution DISABLED.
 * Self-contained: bundles only lane-20-fred.ts via esbuild. */
import { buildSync } from 'esbuild';
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };

const root = new URL('../', import.meta.url).pathname;
const src = readFileSync(`${root}src/api-fallback-lanes/lane-20-fred.ts`, 'utf8');
const bundle = buildSync({ entryPoints: [`${root}src/api-fallback-lanes/lane-20-fred.ts`],
  bundle: true, format: 'esm', write: false }).outputFiles[0].text;
const m = await import(`data:text/javascript,${encodeURIComponent(bundle)}`);
const lane = m.API_FALLBACK_LANE;

/* --- lane identity + honesty shape --- */
check('lane 20, id fred', lane.lane === 20 && lane.id === 'fred');
check('execution DISABLED, read-only, no live claim',
  lane.execution === 'DISABLED' && lane.readOnly === true
  && lane.access === 'READ_ONLY' && lane.liveClaim === false);
check('laneProblems() clean', m.laneProblems().length === 0,
  m.laneProblems().join('; '));
check('primary is legs[0], fred.series NOT_CONNECTED, key NAME only',
  lane.primary === lane.legs[0] && lane.primary.id === 'fred.series'
  && lane.primary.action === 'fred.series'
  && lane.primary.status === 'NOT_CONNECTED'
  && lane.primary.keyEnvName === 'MTI6_FRED_API_KEY'
  && lane.primary.keyless === false);
check('chain order FRED > World Bank > stale cache > NO_DATA',
  lane.legs.map((l) => l.id).join('>')
  === 'fred.series>worldbank.indicator>cache.stale-labelled>terminal.no-data');
const wb = lane.legs[1];
check('World Bank keyless CANDIDATE_NOT_CONNECTED, not 1:1 FRED',
  wb.provider === 'World Bank' && wb.keyless === true
  && wb.keyEnvName === null && wb.status === 'CANDIDATE_NOT_CONNECTED'
  && /not a 1:1/.test(wb.note) && /never relabelled as FRED/.test(wb.note));
check('every leg dated/labelling, liveClaim false',
  lane.legs.every((l) => l.liveClaim === false && l.labelling.length > 0)
  && /never live/.test(lane.primary.labelling)
  && /never live/.test(wb.labelling));
check('stale cache leg requires STALE label + both dates',
  lane.legs[2].status === 'LABELLED_STALE_CACHE' && lane.legs[2].network === false
  && /STALE label/.test(lane.legs[2].labelling));
check('NO_DATA terminal non-network, never 0',
  lane.legs[3].status === 'NO_DATA' && lane.legs[3].network === false
  && /never 0/.test(lane.legs[3].labelling));

/* --- near-limit + 429 policy --- */
check('nearLimit80 threshold 0.8, quota UNMEASURED (no invented number)',
  lane.nearLimit80.thresholdRatio === 0.8
  && lane.nearLimit80.quota === 'UNMEASURED'
  && lane.nearLimit80.action === 'STOP_PRIMARY_BEFORE_LIMIT');
check('on429 HARD_STOP, no retry/rotation/network fallback',
  lane.on429.action === 'HARD_STOP' && lane.on429.retry === false
  && lane.on429.rotateKey === false
  && lane.on429.networkFallbackAfter429 === false);

/* --- pickNextLeg: honest defaults --- */
check('default pick is NO_DATA (nothing connected, no cache)',
  m.pickNextLeg().id === 'terminal.no-data'
  && m.pickNextLeg({}).status === 'NO_DATA');
check('candidate World Bank is never picked as usable',
  m.pickNextLeg({ failedLegIds: ['fred.series'] }).id === 'terminal.no-data');
check('labelled stale cache picked when present + labelled',
  m.pickNextLeg({ hasStaleCache: true, staleCacheLabelled: true }).id
  === 'cache.stale-labelled');
check('unlabelled stale cache never served -> NO_DATA',
  m.pickNextLeg({ hasStaleCache: true, staleCacheLabelled: false }).id
  === 'terminal.no-data'
  && m.pickNextLeg({ hasStaleCache: true }).id === 'terminal.no-data');
check('failed stale cache falls through to NO_DATA',
  m.pickNextLeg({ hasStaleCache: true, staleCacheLabelled: true,
    failedLegIds: ['cache.stale-labelled'] }).id === 'terminal.no-data');
check('all legs failed still ends NO_DATA, never invents',
  m.pickNextLeg({ failedLegIds: lane.legs.map((l) => l.id) }).status === 'NO_DATA');

/* --- pickNextLeg: future measured states (caller overrides) --- */
const connected = { 'fred.series': 'CONNECTED', 'worldbank.indicator': 'CONNECTED' };
check('measured CONNECTED primary picked first',
  m.pickNextLeg({ legStates: connected }).id === 'fred.series');
check('primary failed -> connected World Bank fallback',
  m.pickNextLeg({ legStates: connected, failedLegIds: ['fred.series'] }).id
  === 'worldbank.indicator');
check('usage 79% still uses primary; 80% spares it for fallback',
  m.pickNextLeg({ legStates: connected, usageRatio: 0.79 }).id === 'fred.series'
  && m.pickNextLeg({ legStates: connected, usageRatio: 0.8 }).id
  === 'worldbank.indicator');
check('near-limit with no connected fallback -> stale/NO_DATA, not primary',
  m.pickNextLeg({ legStates: { 'fred.series': 'CONNECTED' }, usageRatio: 0.95 }).id
  === 'terminal.no-data'
  && m.pickNextLeg({ legStates: { 'fred.series': 'CONNECTED' }, usageRatio: 0.95,
    hasStaleCache: true, staleCacheLabelled: true }).id === 'cache.stale-labelled');
check('429 hard-stops every network leg -> labelled cache or NO_DATA',
  m.pickNextLeg({ legStates: connected, httpStatus: 429 }).id === 'terminal.no-data'
  && m.pickNextLeg({ legStates: connected, httpStatus: 429,
    hasStaleCache: true, staleCacheLabelled: true }).id === 'cache.stale-labelled');
check('non-429 status does not hard-stop a connected primary',
  m.pickNextLeg({ legStates: connected, httpStatus: 500 }).id === 'fred.series');

/* --- laneProblems catches tampering --- */
const tampered = (patch) => m.laneProblems({ ...lane, ...patch });
check('laneProblems flags liveClaim / execution / 429 tampering',
  tampered({ liveClaim: true }).length > 0
  && tampered({ execution: 'ENABLED' }).length > 0
  && tampered({ on429: { ...lane.on429, retry: true } }).length > 0
  && tampered({ lane: 19 }).length > 0);

/* --- source hygiene: no secrets, no fetch, no shared imports --- */
check('no imports (self-contained), no fetch/network call in source',
  !/^\s*import\s/m.test(src) && !/\bfetch\s*\(/.test(src));
check('no key values / signup / execution hooks in source',
  !/api_key\s*=/i.test(src) && !/canExecute|EXECUTE/.test(src.replace(/execution/g, '')));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
