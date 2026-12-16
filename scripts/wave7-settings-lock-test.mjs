// Wave7 lane G — Settings / owner-lock UX honesty.
// Pins: owner lock fail-closed view states (checking/unknown never
// render as "not set / app opens"), gateway timeout fail-closed,
// build hash on lock screen, Screen Lock semantics (ON=release,
// OFF=request, default OFF, preference != actual state, ACTIVE
// only when held, storage-failure honesty), legacy copy parity.
// No credentials are used; fetch is stubbed locally, never live.
// Run: node scripts/wave7-settings-lock-test.mjs
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {
  WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish,
} from './workforce-test-helpers.mjs';

installLocalStorageShim();
const { check, report } = makeChecks('wave7-settings-lock');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');

// --- Owner lock panel view: unknown != not-set -------------------
const owner = await loadBundled('src/owner-lock.ts', 'w7-owner-lock');
const view = owner.ownerLockPanelView;
{
  const v = view({ state: 'locked', configured: null, unreachable: true, googleReady: true });
  check('unreachable: passwordStatus unknown, badge UNKNOWN (not NOT SET UP)',
    v.passwordStatus === 'unknown' && v.badge === 'UNKNOWN — COULD NOT CHECK');
  check('unreachable: no setup steps, no Google test, not engaged',
    !v.showSetup && !v.showGoogleTest && !v.lockEngaged);
  const c = view({ state: 'checking', configured: null, unreachable: false, googleReady: true });
  check('checking: passwordStatus checking, no setup/test claims',
    c.passwordStatus === 'checking' && c.badge === 'CHECKING…' && !c.showSetup && !c.showGoogleTest);
  const ns = view({ state: 'not-set-up', configured: false, unreachable: false, googleReady: true });
  check('known not-set + google ready: setup + labelled test offered',
    ns.passwordStatus === 'not-set' && ns.showSetup && ns.showGoogleTest && ns.badge === 'NOT SET UP YET');
  const setNoGoogle = view({ state: 'locked', configured: true, unreachable: false, googleReady: false });
  check('password set, google missing: setup shown, NOT engaged (cannot be satisfied)',
    setNoGoogle.passwordStatus === 'set' && setNoGoogle.showSetup && !setNoGoogle.lockEngaged);
  const engaged = view({ state: 'unlocked', configured: true, unreachable: false, googleReady: true });
  check('both configured + unlocked: engaged, no setup, session badge',
    engaged.lockEngaged && !engaged.showSetup && engaged.badge === 'UNLOCKED THIS SESSION');
}

// --- checkLockStatus fail-closed (stubbed fetch, never live) -----
{
  const realFetch = globalThis.fetch;
  globalThis.fetch = async () => { throw new Error('offline'); };
  const r = await owner.checkLockStatus();
  check('gateway unreachable -> locked + configured null + unreachable (fail closed)',
    r.state === 'locked' && r.configured === null && r.unreachable === true);
  globalThis.fetch = async () => ({ ok: true, json: async () => ({ ok: true, data: { configured: false } }) });
  const r2 = await owner.checkLockStatus();
  check('gateway configured:false -> not-set-up (only known-false opens)',
    r2.state === 'not-set-up' && r2.configured === false && !r2.unreachable);
  globalThis.fetch = async () => ({ ok: false, json: async () => ({ ok: false, error: { message: 'boom' } }) });
  const r3 = await owner.checkLockStatus();
  check('gateway error envelope -> locked + unknown (fail closed)',
    r3.state === 'locked' && r3.configured === null && r3.unreachable === true);
  // Hanging gateway: abort signal fires -> fail closed, no forever-checking.
  globalThis.fetch = (url, opts) => new Promise((_, reject) => {
    if (!opts?.signal) return; // would hang: timeout wiring missing
    opts.signal.addEventListener('abort', () => reject(new Error('aborted')));
  });
  check('gateway timeout is bounded and named', owner.GATEWAY_TIMEOUT_MS > 0 && owner.GATEWAY_TIMEOUT_MS <= 30000);
  let sawSignal = false;
  globalThis.fetch = async (url, opts) => {
    sawSignal = !!opts?.signal && typeof opts.signal.addEventListener === 'function';
    return { ok: true, json: async () => ({ ok: true, data: { configured: true } }) };
  };
  await owner.checkLockStatus();
  check('gateway fetch carries an abort signal (timeout actually wired)', sawSignal);
  globalThis.fetch = realFetch;
  check('verifyPassword empty -> false without gateway', (await owner.verifyPassword('')) === false);
}

// --- Lock screen surface pins ------------------------------------
{
  const popouts = read('src/app-popouts.tsx');
  const panel = read('src/worlds/OwnerLockPanel.tsx');
  check('build hash on lock screen + settings panel (shared formatter)',
    popouts.includes('Build {formatBuildId()}') && panel.includes('Build {formatBuildId()}'));
  check('unreachable lock screen offers Check again (no dead end), stays locked copy',
    popouts.includes('Check again') && popouts.includes('stays locked rather than opening by default'));
  check('panel renders view.badge / passwordStatus (no configured=null fallthrough)',
    panel.includes('view.badge')
    && panel.includes('UNKNOWN — whether an app password is set could not be checked'));
  check('panel mounts ScreenLockPanel next to owner lock', panel.includes('<ScreenLockPanel />'));
  check('main.tsx inits screen lock app-wide (default applies before Settings visit)',
    read('src/main.tsx').includes('screenLock.init()'));
}

// --- Screen Lock controller --------------------------------------
const sl = await loadBundled('src/screen-lock.ts', 'w7-screen-lock');
function fakeDeps({ stored = null, supported = true, failRequest = false, failWrite = false, throwRead = false } = {}) {
  const store = new Map(stored === null ? [] : [[sl.SCREEN_LOCK_KEY, stored]]);
  const sentinels = [];
  const listeners = {};
  const deps = {
    storage: {
      getItem: (k) => { if (throwRead) throw new Error('denied'); return store.has(k) ? store.get(k) : null; },
      setItem: (k, v) => { if (failWrite) throw new Error('quota'); store.set(k, v); },
    },
    navigatorLike: supported ? {
      wakeLock: {
        request: async () => {
          if (failRequest) { const e = new Error('needs gesture'); e.name = 'NotAllowedError'; throw e; }
          const s = { released: false, _fn: null,
            release: async () => { s.released = true; s._fn?.(); },
            addEventListener: (t, fn) => { s._fn = fn; } };
          sentinels.push(s);
          return s;
        },
      },
    } : {},
    documentLike: {
      visibilityState: 'visible',
      addEventListener: (t, fn) => { (listeners[t] ??= []).push(fn); },
      removeEventListener: (t, fn) => { listeners[t] = (listeners[t] ?? []).filter((f) => f !== fn); },
    },
  };
  return { deps, store, sentinels, listeners };
}
const tick = () => new Promise((r) => setTimeout(r, 0));
{
  // Default OFF -> request -> ACTIVE only once held
  const f = fakeDeps();
  const c = sl.createScreenLock(f.deps);
  check('default preference is OFF and known', c.getState().screenLockOn === false && c.getState().preferenceKnown);
  check('before init/request actual state is RELEASED, not ACTIVE', c.getState().state === 'RELEASED');
  c.init(); await tick();
  check('init with default OFF requests and holds -> ACTIVE', c.getState().state === 'ACTIVE' && f.sentinels.length === 1);
  const on = await c.setScreenLock(true);
  check('Screen Lock ON releases the wake lock', on.state === 'RELEASED' && f.sentinels[0].released && f.store.get(sl.SCREEN_LOCK_KEY) === 'on');
  check('ON copy: may dim/sleep; RELEASED copy: as ON intends',
    sl.screenLockPreferenceText(on).includes('may dim or sleep')
    && sl.wakeLockStateText(on).includes('as Screen Lock ON intends'));
  const off = await c.setScreenLock(false);
  check('Screen Lock OFF requests again -> ACTIVE', off.state === 'ACTIVE' && f.store.get(sl.SCREEN_LOCK_KEY) === 'off');
  check('OFF preference copy asks, never promises awake',
    sl.screenLockPreferenceText(off).includes('asks the browser')
    && !sl.screenLockPreferenceText(off).includes('stays awake'));
}
{
  const f = fakeDeps({ supported: false });
  const c = sl.createScreenLock(f.deps);
  c.init(); await tick();
  const s = c.getState();
  check('no Wake Lock API -> NOT_SUPPORTED even though preference OFF',
    s.state === 'NOT_SUPPORTED' && s.screenLockOn === false && !s.supported);
  check('NOT_SUPPORTED copy says cannot be kept lit',
    sl.wakeLockStateText(s).includes('cannot be kept lit'));
}
{
  const f = fakeDeps({ failRequest: true });
  const c = sl.createScreenLock(f.deps);
  const s = await c.setScreenLock(false);
  check('rejected request -> FAILED with reason, never ACTIVE',
    s.state === 'FAILED' && /NotAllowedError/.test(s.reason ?? ''));
  check('FAILED copy warns screen may still dim/sleep',
    sl.wakeLockStateText(s).includes('may still dim or sleep'));
}
{
  const f = fakeDeps({ stored: 'yes-please' });
  const c = sl.createScreenLock(f.deps);
  const s = c.getState();
  check('garbage stored value -> preference UNKNOWN, default OFF behaviour',
    s.preferenceKnown === false && s.screenLockOn === false);
  check('UNKNOWN preference copy names the default being used',
    sl.screenLockPreferenceText(s).includes('UNKNOWN') && sl.screenLockPreferenceText(s).includes('default (OFF)'));
  const f2 = fakeDeps({ throwRead: true });
  check('storage read throws -> preference UNKNOWN, not a chosen OFF',
    sl.createScreenLock(f2.deps).getState().preferenceKnown === false);
}
{
  // Persist failure: choice applies this session + says so; the
  // OFF request must still fire despite stored "on".
  const f = fakeDeps({ stored: 'on', failWrite: true });
  const c = sl.createScreenLock(f.deps);
  check('stored ON honoured before any session choice', c.getState().screenLockOn === true);
  const s = await c.setScreenLock(false);
  check('write failure: session choice OFF applies and request fires -> ACTIVE',
    s.screenLockOn === false && s.state === 'ACTIVE' && s.preferencePersisted === false);
  check('write failure copy: session only',
    sl.screenLockPreferenceText(s).includes('applies to this session only'));
}
{
  check('unknown wake state copy is UNKNOWN, never REQUESTING',
    sl.wakeLockStateText({ state: 'WHATEVER', reason: null, screenLockOn: false }).includes('UNKNOWN'));
  check('null snapshot copy is UNKNOWN (preference + actual)',
    sl.screenLockPreferenceText(null).includes('UNKNOWN') && sl.wakeLockStateText(null).includes('UNKNOWN'));
  check('REQUESTING copy: not yet being kept lit',
    sl.wakeLockStateText({ state: 'REQUESTING', reason: null, screenLockOn: false }).includes('not yet'));
  const panel = read('src/worlds/ScreenLockPanel.tsx');
  check('ScreenLockPanel: distinct from owner lock, aria-pressed, 44px toggle, both lines',
    panel.includes('not the owner lock') && panel.includes('aria-pressed')
    && panel.includes('min-h-[44px]') && panel.includes('screenLockPreferenceText(snap)')
    && panel.includes('wakeLockStateText(snap)'));
}

// --- Legacy settings copy parity ---------------------------------
{
  const shared = read('js/modules/settings-shared.js');
  check('legacy OFF copy asks, never promises; unknown state is UNKNOWN',
    shared.includes('asks the browser to keep the screen awake')
    && !shared.includes('OFF — the screen stays awake')
    && shared.includes('Wake lock: UNKNOWN'));
  // Execute the legacy helpers in a vm with minimal globals.
  const sandbox = { window: {}, U: { el: () => ({}) }, CockpitDB: {}, console };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(shared, sandbox);
  const S = sandbox.__MTI6SettingsParts;
  check('legacy helpers run: OFF asks / bogus state UNKNOWN / RELEASED+OFF warns',
    S.screenLockPreferenceText({ screenLockOn: false }).includes('asks the browser')
    && S.wakeLockStateText({ state: 'BOGUS' }).includes('UNKNOWN')
    && S.wakeLockStateText({ state: 'RELEASED', screenLockOn: false }).includes('may still dim'));
}

finish(report);
