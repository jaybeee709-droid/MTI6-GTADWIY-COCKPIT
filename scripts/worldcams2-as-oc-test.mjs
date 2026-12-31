// Lane C worldcams2 AS+OC: 54-row classification counts
// parts=sum per region, licence/evidence per row, zero new
// keyless actions (no candidate qualified Dec 29 2026).
import { readFileSync } from 'node:fs';
import {
  handleWorldCams2AsOcLeg, WORLDCAMS2_AS_OC_ACTIONS,
  WORLDCAMS2_AS_OC_STATE, worldCams2AsOcCanExecute,
} from '../netlify/functions/mti6-proxy-worldcams2-as-oc.mjs';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; if (!ok) console.log('FAIL', name); };

const src = read('src/worldcams2-as-oc.ts');
const rows = [...src.matchAll(
  /\['([^']+)', '(AS|OC)', '([WCKG])', '([^']*)', '([^']*)', '([^']*)', '([SHLN])', '([^']*)'(?:, '([^']*)')?\]/g,
)].map((m) => ({ country: m[1], region: m[2], cls: m[3], provider: m[4],
  url: m[5], licence: m[6], label: m[7], evidence: m[8], action: m[9] ?? null }));
check('54 rows parsed', rows.length === 54);
check('unique countries', new Set(rows.map((r) => r.country)).size === 54);
const byRegion = {};
for (const r of rows) {
  const g = byRegion[r.region] ??= { total: 0, byClass: {} };
  g.total++; g.byClass[r.cls] = (g.byClass[r.cls] ?? 0) + 1;
}
check('AS 47', byRegion.AS?.total === 47);
check('OC 7', byRegion.OC?.total === 7);
for (const [region, g] of Object.entries(byRegion))
  check(`${region} class parts sum`, Object.values(g.byClass).reduce((a, b) => a + b, 0) === g.total);
check('region parts sum 54', byRegion.AS.total + byRegion.OC.total === 54);
const byClass = {};
for (const r of rows) byClass[r.cls] = (byClass[r.cls] ?? 0) + 1;
check('wired 4 (HK SG TW NZ)', byClass.W === 4);
check('catalog 6 (ID IL JP MY TH VN)', byClass.C === 6);
check('faded 2 (KR AU)', byClass.K === 2);
check('gap 42', byClass.G === 42);
check('class parts sum 54', Object.values(byClass).reduce((a, b) => a + b, 0) === 54);
check('every row licence+evidence', rows.every((r) => r.licence && r.evidence));
check('wired/catalog have url', rows.filter((r) => 'WC'.includes(r.cls))
  .every((r) => r.url.startsWith('https://')));
check('gap label NONE', rows.filter((r) => r.cls === 'G').every((r) => r.label === 'N'));
check('faded queue reason', rows.filter((r) => r.cls === 'K')
  .every((r) => /queue|stored|key/i.test(r.evidence)));
check('no LIVE label', !/label: 'LIVE'|"LIVE_VIDEO"/.test(src));
check('actions only existing', rows.filter((r) => r.action).every((r) =>
  ['cameras.hongkong', 'cameras.singapore', 'cameras.taiwan', 'cameras.nsw'].includes(r.action)));
check('catalog names', JSON.stringify(rows.filter((r) => r.cls === 'C').map((r) => r.country).sort())
  === JSON.stringify(['Indonesia', 'Israel', 'Japan', 'Malaysia', 'Thailand', 'Vietnam']));
check('no embedded apikey value', !/apikey=[0-9a-f]{16,}/i.test(src));
console.log('AS', byRegion.AS, 'OC', byRegion.OC, 'byClass', byClass);

/* Proxy leg: zero actions, unknown action -> null, no execute. */
check('zero new actions', WORLDCAMS2_AS_OC_ACTIONS.length === 0);
check('state named', WORLDCAMS2_AS_OC_STATE === 'NO_NEW_KEYLESS_LEG');
check('unknown action null', await handleWorldCams2AsOcLeg('cameras.qldtraffic', {}) === null);
check('canExecute false', worldCams2AsOcCanExecute() === false);
const proxy = read('netlify/functions/mti6-proxy-worldcams2-as-oc.mjs');
check('proxy no fetch upstream', !/fetch\(/.test(proxy.replace(/fetchImpl/g, '')));
check('proxy no key value', !/apikey=[0-9a-f]{16,}/i.test(proxy));

console.log(`worldcams2-as-oc: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
