/* API fallback lane 16 (Eden AI catalog): ordered legs
 * edenai.models KEY_STORED -> ollama.models KEY_STORED -> Groq
 * record-only -> NO_DATA; Eden catalog may answer keyless and
 * never proves the key; no inference/credits; near-limit 80
 * switches early; 429 HARD_STOP no same-leg retry; execution
 * DISABLED, liveClaim false. No network, no keys, no signup. */
import { buildSync } from 'esbuild';
import { readFileSync } from 'node:fs';

let pass = 0; let fail = 0;
const check = (n, ok, d = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`);
  if (ok) pass += 1; else fail += 1;
};

const root = new URL('../', import.meta.url).pathname;
const bundle = buildSync({
  entryPoints: [`${root}src/api-fallback-lanes/lane-16-edenai.ts`],
  bundle: true, format: 'esm', write: false,
}).outputFiles[0].text;
const m = await import(
  `data:text/javascript,${encodeURIComponent(bundle)}`);
const lane = m.API_FALLBACK_LANE;
const legs = lane.legs;
const byId = new Map(legs.map((l) => [l.id, l]));

/* --- lane identity + ordered legs --- */
check('lane 16 edenai, primary is first leg',
  lane.lane === 16 && lane.id === 'edenai'
  && lane.primary === legs[0] && lane.primary.id === 'edenai');
check('legs edenai -> ollama -> groq-record -> no-data, orders 1..4',
  legs.map((l) => l.id).join(',')
    === 'edenai,ollama,groq-record,no-data'
  && legs.map((l) => l.order).join(',') === '1,2,3,4'
  && legs.map((l) => l.role).join(',')
    === 'PRIMARY,FALLBACK,FALLBACK,TERMINAL');
check('validator clean on the shipped lane',
  m.laneProblems().length === 0, m.laneProblems().join('; '));

/* --- honest states: KEY_STORED is not connected, no live claim --- */
check('edenai.models KEY_STORED, env NAME only, key never proven',
  byId.get('edenai').action === 'edenai.models'
  && byId.get('edenai').state === 'KEY_STORED'
  && byId.get('edenai').keyEnvName === 'MTI6_EDENAI_API_KEY'
  && byId.get('edenai').keyProven === false
  && /may answer keyless/i.test(byId.get('edenai').note)
  && /never proves the key/i.test(byId.get('edenai').note));
check('ollama.models KEY_STORED fallback, not connection-tested here',
  byId.get('ollama').action === 'ollama.models'
  && byId.get('ollama').state === 'KEY_STORED'
  && byId.get('ollama').keyEnvName === 'MTI6_OLLAMA_API_KEY'
  && byId.get('ollama').keyProven === false);
check('groq leg record-only: no action, groq.chat never a fallback',
  byId.get('groq-record').kind === 'RECORD_ONLY'
  && byId.get('groq-record').action === null
  && byId.get('groq-record').state === 'RECORD_ONLY'
  && /never a live catalog/i.test(byId.get('groq-record').note));
check('terminal NO_DATA, no action, no invented rows',
  byId.get('no-data').kind === 'NO_DATA'
  && byId.get('no-data').state === 'NO_DATA'
  && byId.get('no-data').action === null
  && byId.get('no-data').keyEnvName === null);
check('every leg: no inference, no credits, no STAR, DISABLED, not live',
  lane.execution === 'DISABLED' && lane.liveClaim === false
  && legs.every((l) => l.inference === false && l.credits === 'NONE'
    && l.starRoutingAuthorized === false && l.liveClaim === false
    && l.execution === 'DISABLED' && l.keyProven === false));

/* --- near-limit 80 + 429 hard stop policy --- */
check('nearLimit80 = 80 switch-before-limit, unknown quota stays UNKNOWN',
  lane.nearLimit80.thresholdPercent === 80
  && lane.nearLimit80.action === 'SWITCH_TO_NEXT_LEG_BEFORE_LIMIT'
  && m.isNearLimit80(79.9) === false
  && m.isNearLimit80(80) === true
  && m.isNearLimit80(100) === true
  && m.isNearLimit80(null) === false
  && m.isNearLimit80(undefined) === false
  && m.isNearLimit80(Number.NaN) === false);
check('on429 HARD_STOP leg scope, no same-leg retry, advance next',
  lane.on429.status === 429 && lane.on429.action === 'HARD_STOP'
  && lane.on429.retrySameLeg === false
  && lane.on429.advanceToNextLeg === true);

/* --- pickNextLeg: forward only, skips unavailable, never wraps --- */
check('no current leg -> primary edenai',
  m.pickNextLeg().id === 'edenai' && m.pickNextLeg(null).id === 'edenai');
check('edenai -> ollama -> groq-record -> no-data -> no-data',
  m.pickNextLeg('edenai').id === 'ollama'
  && m.pickNextLeg('ollama').id === 'groq-record'
  && m.pickNextLeg('groq-record').id === 'no-data'
  && m.pickNextLeg('no-data').id === 'no-data');
check('429 / near-limit context advances off the stopped leg',
  m.pickNextLeg('edenai', { httpStatus: 429 }).id === 'ollama'
  && m.pickNextLeg('ollama', { usagePercent: 85 }).id === 'groq-record');
check('unavailable legs skipped, all unavailable -> NO_DATA',
  m.pickNextLeg('edenai', { unavailableLegIds: ['ollama'] }).id
    === 'groq-record'
  && m.pickNextLeg('edenai', {
    unavailableLegIds: ['ollama', 'groq-record'],
  }).id === 'no-data');
check('unknown current id fails closed to NO_DATA (no quota re-spend)',
  m.pickNextLeg('nope').id === 'no-data');

/* --- validator catches honesty breaks (mutated copies) --- */
const clone = () => JSON.parse(JSON.stringify(lane));
{
  const bad = clone(); bad.legs[0].keyProven = true;
  check('validator flags eden keyProven=true (keyless catalog)',
    m.laneProblems(bad).some((p) => /keyProven/.test(p)));
  const live = clone(); live.liveClaim = true;
  check('validator flags liveClaim=true',
    m.laneProblems(live).some((p) => /liveClaim/.test(p)));
  const inf = clone(); inf.legs[2].action = 'groq.chat';
  inf.legs[2].kind = 'GATEWAY_CATALOG';
  check('validator flags groq.chat inference as catalog fallback',
    m.laneProblems(inf).some((p) => /RECORD_ONLY/.test(p)));
  const retry = clone(); retry.on429.retrySameLeg = true;
  check('validator flags 429 same-leg retry',
    m.laneProblems(retry).some((p) => /HARD_STOP/.test(p)));
  const order = clone(); order.legs.reverse();
  check('validator flags reordered legs',
    m.laneProblems(order).length > 0);
}

/* --- source hygiene: self-contained, no fetch/keys/inference --- */
{
  const src = readFileSync(
    `${root}src/api-fallback-lanes/lane-16-edenai.ts`, 'utf8');
  check('source has no imports, fetch, or key values',
    !/^\s*import\s/m.test(src) && !/\bfetch\s*\(/.test(src)
    && !/Bearer\s/.test(src) && !/sk-[A-Za-z0-9]/.test(src));
  check('source names no inference action as a leg action',
    !/action:\s*'(groq|edenai|ollama)\.chat'/.test(src)
    && !/action:\s*'[^']*\.chat'/.test(src));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
