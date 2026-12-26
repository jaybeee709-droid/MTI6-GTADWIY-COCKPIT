/* API fallback lane 13 (LI.FI quote): shape, leg picking, honest
 * labels, execution-leg rejection. Design record only — no fetch,
 * no key, observation only, execution DISABLED. */
import { buildSync } from 'esbuild';
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };

const root = new URL('../', import.meta.url).pathname;
const bundle = (entry) => buildSync({ entryPoints: [`${root}${entry}`],
  bundle: true, format: 'esm', write: false }).outputFiles[0].text;
const m = await import(`data:text/javascript,${encodeURIComponent(bundle('src/api-fallback-lanes/lane-13-lifi.ts'))}`);
const lane = m.API_FALLBACK_LANE;
const pick = m.pickNextLeg;

check('validator clean', m.laneProblems().length === 0,
  m.laneProblems().join('; '));
check('lane 13 lifi, primary LI.FI lifi.quote KEY_STORED, quote-only, DEX flip gated',
  lane.lane === 13 && lane.id === 'lifi'
  && lane.primary.provider === 'LI.FI'
  && lane.primary.gatewayActions.join(',') === 'lifi.quote'
  && lane.primary.status === 'KEY_STORED'
  && lane.primary.access === 'QUOTE_ONLY'
  && lane.primary.observationOnly === true
  && lane.primary.dexFlip === 'GATED_OWNER_RULING_REQUIRED');
check('legs ordered LI.FI -> Relay -> Socket (Bungee) -> NO_DATA',
  lane.legs.map((l) => l.provider).join(' -> ')
    === 'LI.FI -> Relay -> Socket (Bungee) -> NO_DATA',
  lane.legs.map((l) => l.provider).join(' -> '));
check('leg states KEY_STORED -> NOT_CONNECTED -> REQUEST_ACCESS -> NO_DATA, only primary callable',
  lane.legs.map((l) => l.status).join(',')
    === 'KEY_STORED,NOT_CONNECTED,REQUEST_ACCESS,NO_DATA'
  && lane.legs.map((l) => l.callable).join(',') === 'true,false,false,false'
  && lane.legs[1].gatewayAction === 'relay.quote'
  && lane.legs[2].gatewayAction === null);
check('every quote leg QUOTE_ONLY; ends NO_DATA with null gateway action, no duplicates',
  lane.legs.slice(0, 3).every((l) => l.access === 'QUOTE_ONLY')
  && lane.legs.at(-1).kind === 'NO_DATA'
  && lane.legs.at(-1).access === 'NO_DATA'
  && lane.legs.at(-1).gatewayAction === null
  && new Set(lane.legs.map((l) => l.provider.toLowerCase())).size === lane.legs.length);
check('near-limit 80% switch-before-limit and 429 hard-stop rule present',
  lane.nearLimit.thresholdPct === 80
  && lane.nearLimit.action === 'switch to next leg before limit'
  && lane.on429 === 'HARD_STOP_THIS_PROVIDER_NEVER_RETRY_SWITCH_DISTINCT_PROVIDER_ONCE');
check('execution DISABLED, no live claim',
  lane.execution === 'DISABLED' && lane.liveClaim === false);
check('honest labels: KEY_STORED not connected, transactionRequest dropped, NO_DATA never zero',
  /KEY_STORED, not connected/.test(lane.legs[0].honestState)
  && /transactionRequest dropped/.test(lane.legs[0].honestState)
  && /NOT_CONNECTED/.test(lane.legs[1].honestState)
  && /REQUEST_ACCESS/.test(lane.legs[2].honestState)
  && /never invent/.test(lane.legs[3].honestState)
  && /never report zero/.test(lane.legs[3].honestState));
check('module self-contained: no imports, env NAMES only',
  !/^\s*import\s/m.test(readFileSync(`${root}src/api-fallback-lanes/lane-13-lifi.ts`, 'utf8'))
  && lane.legs.map((l) => l.envName).join(',')
    === 'MTI6_LIFI_API_KEY,MTI6_RELAY_API_KEY,MTI6_SOCKET_API_KEY,');

/* laneProblems must reject an execution leg however it is dressed. */
const mutated = (patch) => {
  const copy = JSON.parse(JSON.stringify(lane));
  patch(copy);
  return m.laneProblems(copy);
};
check('validator rejects an execution-access leg',
  mutated((c) => { c.legs[1].access = 'EXECUTE'; })
    .some((p) => /execution/.test(p)));
check('validator rejects a sign/send gateway-action leg',
  mutated((c) => { c.legs[2].gatewayAction = 'socket.signAndSend'; })
    .some((p) => /execution leg forbidden/.test(p)));
check('validator rejects a bridge/swap kind leg',
  mutated((c) => { c.legs[1].kind = 'BRIDGE_EXECUTE'; })
    .some((p) => /execution leg forbidden/.test(p)));
check('validator rejects callable NOT_CONNECTED / REQUEST_ACCESS legs',
  mutated((c) => { c.legs[1].callable = true; }).length > 0
  && mutated((c) => { c.legs[2].callable = true; }).length > 0);
check('validator rejects execution enabled or a live claim',
  mutated((c) => { c.execution = 'ENABLED'; }).length > 0
  && mutated((c) => { c.liveClaim = true; }).length > 0);

check('pick: fresh state picks primary leg 0',
  pick({ failedLegIndexes: [], usagePct: 10, rateLimited: false }) === 0);
check('pick: unknown usage (null) does not skip primary',
  pick({ failedLegIndexes: [], usagePct: null, rateLimited: false }) === 0);
check('pick: usage 79% still primary; 80% near-limit switches off primary to NO_DATA (fallbacks unconnected)',
  pick({ failedLegIndexes: [], usagePct: 79, rateLimited: false }) === 0
  && pick({ failedLegIndexes: [], usagePct: 80, rateLimited: false }) === -1);
check('pick: 429 hard-stops primary, never retries it, lands NO_DATA today',
  pick({ failedLegIndexes: [], usagePct: 10, rateLimited: true }) === -1
  && pick({ failedLegIndexes: [0], usagePct: null, rateLimited: true }) === -1);
check('pick: primary failed -> Relay/Socket skipped as unconnected, NO_DATA quote (-1), never their indexes',
  pick({ failedLegIndexes: [0], usagePct: null, rateLimited: false }) === -1);
check('pick: exhausted returns -1 NO_DATA, never the NO_DATA index',
  pick({ failedLegIndexes: [0, 1, 2], usagePct: 100, rateLimited: true }) === -1
  && pick({ failedLegIndexes: [0, 1, 2, 3], usagePct: null, rateLimited: false }) === -1);

console.log(`\napi-fallback-lane-13: ${pass}/${pass + fail} passed`);
if (fail) process.exit(1);
