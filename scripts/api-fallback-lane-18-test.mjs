/* API fallback lane 18/20 — NREL stations (2026-12-26).
 * Pure logic executed via esbuild transform. No fetch, no keys:
 * primary nrel.stations and fallback openchargemap.poi are both
 * NOT_CONNECTED, so the honest pick today is NO_DATA stations. */
import { readFileSync } from 'node:fs';
import { transformSync } from 'esbuild';
let pass = 0, fail = 0;
const check = (name, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

const src = read('src/api-fallback-lanes/lane-18-nrel.ts');
const js = transformSync(src, { loader: 'ts', format: 'esm' }).code;
const mod = await import(`data:text/javascript,${encodeURIComponent(js)}`);
const lane = mod.API_FALLBACK_LANE;

check('lane identity 18/nrel, execution DISABLED, liveClaim false, readOnly',
  lane.lane === 18 && lane.id === 'nrel' && lane.execution === 'DISABLED' &&
  lane.liveClaim === false && lane.readOnly === true);
check('primary is nrel.stations NOT_CONNECTED with env NAME only',
  lane.primary.provider === 'NREL/NLR' && lane.primary.action === 'nrel.stations' &&
  lane.primary.status === 'NOT_CONNECTED' && lane.primary.keyEnvName === 'MTI6_NREL_API_KEY');
check('legs in order: NREL primary, OpenChargeMap POI fallback, NO_DATA terminal',
  lane.legs.map((l) => `${l.order}:${l.role}:${l.id}:${l.action}:${l.status}`).join('|') ===
  '1:PRIMARY:nrel:nrel.stations:NOT_CONNECTED|' +
  '2:FALLBACK:openchargemap:openchargemap.poi:NOT_CONNECTED|' +
  '3:TERMINAL:no-data:null:NO_DATA');
check('no leg usable while NOT_CONNECTED; fallback scope is EV-only/narrower',
  lane.legs.every((l) => l.usable === false) &&
  /EV charging points only/.test(lane.legs[1].scope) &&
  /never be relabelled/.test(lane.legs[1].note));
check('NO_DATA stations is null, never 0/empty-as-zero',
  lane.noData.status === 'NO_DATA' && lane.noData.stations === null);
check('nearLimit80 threshold 0.8 stops the leg; on429 hard-stops provider',
  lane.nearLimit80.threshold === 0.8 &&
  lane.nearLimit80.action === 'STOP_THIS_LEG_SWITCH_TO_NEXT' &&
  lane.on429 === 'HARD_STOP_NO_RETRY_THIS_PROVIDER');

check('default pick is the NO_DATA terminal (nothing connected, nothing faked)',
  mod.pickNextLeg().id === 'no-data' && mod.pickNextLeg().status === 'NO_DATA' &&
  mod.pickNextLeg().usable === false);
const both = { statusById: { nrel: 'CONNECTED', openchargemap: 'CONNECTED' } };
check('proven-connected primary is picked first and marked usable',
  mod.pickNextLeg(both).id === 'nrel' && mod.pickNextLeg(both).usable === true);
check('failed primary falls through to OpenChargeMap leg',
  mod.pickNextLeg({ ...both, failedIds: ['nrel'] }).id === 'openchargemap');
check('429 hard-stops that provider: no retry, next leg picked',
  mod.pickNextLeg({ ...both, rateLimitedIds: ['nrel'] }).id === 'openchargemap' &&
  mod.pickNextLeg({ ...both, rateLimitedIds: ['nrel', 'openchargemap'] }).id === 'no-data');
check('near-limit >=80% skips the leg; 79% still spends it',
  mod.pickNextLeg({ ...both, usageRatioById: { nrel: 0.8 } }).id === 'openchargemap' &&
  mod.pickNextLeg({ ...both, usageRatioById: { nrel: 0.79 } }).id === 'nrel' &&
  mod.pickNextLeg({ ...both, usageRatioById: { nrel: 0.95, openchargemap: 0.9 } }).id === 'no-data');
check('fallback alone connected is picked; primary alone failed+unconnected is not faked',
  mod.pickNextLeg({ statusById: { openchargemap: 'CONNECTED' } }).id === 'openchargemap' &&
  mod.pickNextLeg({ failedIds: ['nrel', 'openchargemap'] }).id === 'no-data');

check('laneProblems() is empty for the shipped record',
  JSON.stringify(mod.laneProblems()) === '[]', JSON.stringify(mod.laneProblems()));
const broken = structuredClone(lane);
broken.liveClaim = true; broken.execution = 'ENABLED';
broken.legs[1].usable = true; broken.noData.stations = 0;
check('laneProblems() catches liveClaim/execution/usable/NO_DATA-as-0 tampering',
  mod.laneProblems(broken).length >= 4, JSON.stringify(mod.laneProblems(broken)));
check('source carries no fetch, no key value, no signup URL',
  !/\bfetch\s*\(/.test(src) && !/api_key=/.test(src) && !/https?:\/\//.test(src));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
