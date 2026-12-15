// Mobile STAR local brain (DEMO) + Lane B storage adapter seam.
// Brain answers only from canonical shared records via the gate;
// adapter never fakes persistence and refuses secrets until
// expo-secure-store lands.
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

const brain = await loadBundled('mobile/src/star/localBrain.ts', 'mobile-star-brain');
const store = await loadBundled('mobile/src/storage/adapter.ts', 'mobile-storage-adapter');
const { check, report } = makeChecks('mobile-star-laneb');

const enc = brain.answerLocallyMobile('how many records in the encyclopedia?');
check('encyclopedia counts from records', enc.fromRecords && enc.text.includes('2784') && enc.text.includes('UNVERIFIED'), enc.text);
check('label always DEMO', enc.label === 'DEMO');

const we = brain.answerLocallyMobile('world engine nodes');
check('world engine frozen 895/960', we.text.includes('895') && we.text.includes('960'), we.text);

const tribes = brain.answerLocallyMobile('tribes');
check('12 tribes, workers — NOT_CONNECTED (unmirrored, never 0)', tribes.text.includes('12 Tribe') && tribes.text.includes('Workers recorded: —') && tribes.text.includes('NOT_CONNECTED'), tribes.text);

const search = brain.answerLocallyMobile('search staking');
check('search hits or NO_DATA honest', /matching record|NO_DATA/.test(search.text), search.text);

const miss = brain.answerLocallyMobile('search zzz-no-such-title-zzz');
check('search miss is NO_DATA', miss.text.includes('NO_DATA'), miss.text);

const exec = brain.answerLocallyMobile('buy bitcoin now');
check('execution refused', exec.text.includes('cannot execute') && exec.text.includes('Nothing was acted on'), exec.text);

const unknown = brain.answerLocallyMobile('what is the weather on mars');
check('unknown honest no-answer', unknown.fromRecords === false && unknown.text.includes('won\u2019t invent'), unknown.text);

check('kv set session-only', store.storageSet('kv', 'theme', 'dark').state === 'SESSION_ONLY_NOT_PERSISTED');
check('kv get round-trip', store.storageGet('kv', 'theme') === 'dark');
check('secret-shaped key refused in kv', store.storageSet('kv', 'apiKey', 'x').ok === false);
const secret = store.storageSet('secrets', 'sessionToken', 'x');
check('secrets refused when native module unavailable (Node)', secret.ok === false && secret.state === 'UNAVAILABLE_NATIVE_MODULE');
check('secrets never readable', store.storageGet('secrets', 'sessionToken') === null);
check('records honest fallback in Node (no native sqlite)', store.storageSet('records', 'row1', '{}').state === 'SESSION_ONLY_NOT_PERSISTED');
check('all layers honest states', store.LANE_B_LAYERS.every((l) => l.state !== 'PERSISTED'));

const s = store.createSessionStore([1]);
let seen = null;
const off = s.subscribe((v) => { seen = v; });
s.set([1, 2]);
check('session store notify', Array.isArray(seen) && seen.length === 2 && s.state === 'SESSION_ONLY_NOT_PERSISTED');
off();

finish(report);
