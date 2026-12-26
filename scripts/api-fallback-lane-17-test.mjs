// API fallback lane 17/20 — Ollama catalog -> Eden AI catalog -> NO_DATA.
// Registry/chooser only: no fetch, no keys, no inference, no live claim.
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

const { check, report } = makeChecks('api-fallback-lane-17');
const m = await loadBundled('src/api-fallback-lanes/lane-17-ollama.ts', 'api-fallback-lane-17');
const lane = m.API_FALLBACK_LANE;

check('lane identity 17/ollama, primary is legs[0]', lane.lane === 17 && lane.id === 'ollama' && lane.primary === lane.legs[0]);
check('primary is ollama.models, Bearer-required, KEY_STORED not connected',
  lane.primary.id === 'ollama' && lane.primary.action === 'ollama.models'
  && lane.primary.auth === 'BEARER_REQUIRED' && lane.primary.status === 'KEY_STORED'
  && lane.primary.connectionState === 'KEY_STORED_NOT_CONNECTED'
  && lane.primary.keyEnvName === 'MTI6_OLLAMA_API_KEY');
check('chain ollama -> edenai -> NO_DATA',
  lane.legs.map((l) => l.id).join(',') === 'ollama,edenai,no-data'
  && lane.legs[1].action === 'edenai.models' && lane.legs[1].status === 'KEY_STORED'
  && lane.legs[1].connectionState === 'KEY_STORED_NOT_CONNECTED'
  && lane.legs[2].status === 'NO_DATA' && lane.legs[2].action === null);
check('near-limit rotate at 80%, 429 hard stop, execution disabled, no live claim',
  lane.nearLimit80 === 0.8 && lane.on429 === 'HARD_STOP'
  && lane.execution === 'DISABLED' && lane.liveClaim === false
  && lane.starRouting === 'NOT_AUTHORIZED');
check('every leg read-only, no inference, no live claim',
  lane.legs.every((l) => l.readOnly === true && l.inference === false
    && l.execution === 'DISABLED' && l.liveClaim === false));
check('laneProblems() clean on the shipped lane', m.laneProblems().length === 0,
  m.laneProblems().join(','));

check('pickNextLeg default = primary ollama', m.pickNextLeg().id === 'ollama');
check('pickNextLeg primary unavailable = edenai fallback',
  m.pickNextLeg({ unavailable: ['ollama'] }).id === 'edenai'
  && m.pickNextLeg(['ollama']).id === 'edenai'
  && m.pickNextLeg('ollama').id === 'edenai');
check('pickNextLeg both catalog legs unavailable = NO_DATA terminal',
  m.pickNextLeg({ unavailable: ['ollama', 'edenai'] }).id === 'no-data'
  && m.pickNextLeg({ failed: ['ollama', 'edenai'] }).status === 'NO_DATA');
check('near-limit 80% rotates before the cap; 79% stays',
  m.pickNextLeg({ usageRatio: { ollama: 0.8 } }).id === 'edenai'
  && m.pickNextLeg({ usageRatio: { ollama: 0.79 } }).id === 'ollama'
  && m.pickNextLeg({ usageRatio: { ollama: 0.95, edenai: 0.8 } }).id === 'no-data');
check('unknown usage ratio is not treated as exhausted or zero-claimed',
  m.pickNextLeg({ usageRatio: {} }).id === 'ollama'
  && m.pickNextLeg({ usageRatio: { ollama: Number.NaN } }).id === 'ollama');
check('429 hard-stops that leg with no retry; other provider may serve',
  m.pickNextLeg({ rateLimited429: ['ollama'] }).id === 'edenai'
  && m.pickNextLeg({ hardStopped: ['ollama', 'edenai'] }).id === 'no-data');

// Negative cases: laneProblems must catch dishonest mutations.
const clone = () => JSON.parse(JSON.stringify(lane));
const live = clone(); live.liveClaim = true;
check('laneProblems catches a live claim', m.laneProblems(live).includes('live-claim-not-false'));
const exec = clone(); exec.execution = 'ENABLED'; exec.legs[0].inference = true;
check('laneProblems catches enabled execution + inference',
  m.laneProblems(exec).includes('execution-not-disabled')
  && m.laneProblems(exec).includes('leg-0-inference-not-false'));
const connected = clone(); connected.legs[0].connectionState = 'CONNECTED';
check('laneProblems catches KEY_STORED claiming connected',
  m.laneProblems(connected).includes('leg-0-key-stored-claims-connected'));
const reordered = clone(); reordered.legs.reverse();
check('laneProblems catches broken chain order',
  m.laneProblems(reordered).includes('leg-order-not-ollama-edenai-no-data'));
const soft429 = clone(); soft429.on429 = 'RETRY'; soft429.nearLimit80 = 0.95;
check('laneProblems catches soft 429 + wrong near-limit',
  m.laneProblems(soft429).includes('on429-not-hard-stop')
  && m.laneProblems(soft429).includes('nearLimit80-not-0.8'));
check('laneProblems survives malformed input',
  m.laneProblems(null).length > 0 && m.laneProblems({}).length > 0);

finish(report);
