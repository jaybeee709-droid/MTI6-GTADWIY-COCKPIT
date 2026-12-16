// Wave11 lane F — Settings/owner-lock/ScreenLock honesty.
// Owner lock (auth, fail-closed) never conflated with Screen
// Lock (display sleep, preference != actual). Contradictory
// owner-lock facts are flagged, never papered over.
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

const H = await loadBundled('src/settings-lock-honesty.ts', 'w11-settings-honesty');
const L = await loadBundled('src/screen-lock.ts', 'w11-screen-lock');
const { check, report } = makeChecks('wave11-settings-lock');

const census = H.ownerLockInputCensus();
console.log('owner-lock census:', JSON.stringify(census));
check('census 48 combos, partitions sum',
  census.total === 48 && census.consistent + census.contradictory === 48);
check('badge buckets sum to 48',
  Object.values(census.byBadge).reduce((n, x) => n + x, 0) === 48);
check('consistent locked input clean',
  H.ownerLockConsistencyViolations(
    { state: 'locked', configured: true, unreachable: false, googleReady: true }).length === 0);
check('consistent not-set-up clean',
  H.ownerLockConsistencyViolations(
    { state: 'not-set-up', configured: false, unreachable: false, googleReady: false }).length === 0);
check('unreachable unknown is honest, not contradictory',
  H.ownerLockConsistencyViolations(
    { state: 'locked', configured: null, unreachable: true, googleReady: false }).length === 0);
check('not-set-up state + configured password flagged',
  H.ownerLockConsistencyViolations(
    { state: 'not-set-up', configured: true, unreachable: false, googleReady: false })
    .includes('not-set-up-state-with-configured-password'));
check('unlocked without configured password flagged',
  H.ownerLockConsistencyViolations(
    { state: 'unlocked', configured: false, unreachable: false, googleReady: true }).length > 0);

const screenOff = { screenLockOn: false, preferenceKnown: true,
  preferencePersisted: true, supported: true, state: 'RELEASED', reason: null };
const lines = H.settingsLockLines(
  { state: 'locked', configured: true, unreachable: false, googleReady: true }, screenOff);
check('owner line LOCKED', lines.ownerLock.includes('LOCKED'));
check('screen preference OFF asks, never promises awake',
  lines.screenLockPreference.includes('asks the browser')
  && !/will keep|stays awake/.test(lines.screenLockPreference));
check('wake actual RELEASED admits screen may sleep',
  lines.wakeLockActual.includes('RELEASED') && lines.wakeLockActual.includes('may still dim'));
check('distinction names both locks separately',
  lines.distinction.includes('authenticates') && lines.distinction.includes('display sleep'));
check('no contradictions on consistent input', lines.contradictions.length === 0);

const unknown = H.settingsLockLines(null, null);
check('missing owner state UNKNOWN + gated, never open',
  unknown.ownerLock.includes('UNKNOWN') && unknown.ownerLock.includes('never open by default'));
check('missing screen state UNKNOWN both lines',
  unknown.screenLockPreference.includes('UNKNOWN') && unknown.wakeLockActual.includes('UNKNOWN'));
const unreachable = H.settingsLockLines(
  { state: 'locked', configured: null, unreachable: true, googleReady: false }, screenOff);
check('unreachable owner lock UNKNOWN fails closed',
  unreachable.ownerLock.includes('UNKNOWN') && unreachable.ownerLock.includes('fails closed')
  && !unreachable.ownerLock.includes('NOT SET UP'));
const contra = H.settingsLockLines(
  { state: 'not-set-up', configured: true, unreachable: false, googleReady: false }, screenOff);
check('contradiction surfaced in owner line', contra.contradictions.length > 0
  && contra.ownerLock.includes('Inconsistent lock facts flagged'));

/* Screen Lock machine: preference != actual, ACTIVE only held. */
const store = new Map();
const storage = { getItem: (k) => store.get(k) ?? null,
  setItem: (k, v) => store.set(k, v) };
let releaseFn = null;
const sentinel = { release: async () => { releaseFn?.(); },
  addEventListener: (t, fn) => { releaseFn = fn; } };
const sl = L.createScreenLock({ storage,
  navigatorLike: { wakeLock: { request: async () => sentinel } },
  documentLike: { visibilityState: 'visible',
    addEventListener: () => {}, removeEventListener: () => {} } });
const initSnap = sl.init();
check('init OFF default known, not yet ACTIVE claimed synchronously or held',
  initSnap.screenLockOn === false && initSnap.preferenceKnown === true);
await new Promise((r) => setTimeout(r, 10));
check('ACTIVE only after lock held', sl.getState().state === 'ACTIVE');
const onSnap = await sl.setScreenLock(true);
check('Screen Lock ON releases wake lock', onSnap.screenLockOn === true
  && onSnap.state === 'RELEASED' && store.get(L.SCREEN_LOCK_KEY) === 'on');
const badStore = L.createScreenLock({
  storage: { getItem: () => 'banana', setItem: () => {} },
  navigatorLike: null, documentLike: null });
check('garbage stored preference UNKNOWN, default OFF, NOT_SUPPORTED honest',
  badStore.getState().preferenceKnown === false
  && badStore.getState().screenLockOn === false
  && badStore.getState().state === 'NOT_SUPPORTED');
check('preference text for unknown says UNKNOWN',
  L.screenLockPreferenceText(badStore.getState()).includes('UNKNOWN'));

finish(report());
