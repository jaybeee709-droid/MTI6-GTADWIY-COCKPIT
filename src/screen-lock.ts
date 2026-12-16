/* Screen Lock — display sleep only (corrected owner language).
 *
 *   SCREEN LOCK ON  = release the MTI6 wake lock; the device may
 *                     dim or sleep on its normal timeout.
 *   SCREEN LOCK OFF = request the wake lock; MTI6 ASKS the browser
 *                     to keep the screen awake while this tab is
 *                     visible. Default is OFF.
 *
 * This is NOT the owner lock: it never authenticates anyone and
 * never gates the app. The two locks share a word, nothing else.
 *
 * OWNER PREFERENCE and ACTUAL WAKE LOCK STATE are separate facts
 * and getState() reports both. Preference OFF is a request, not a
 * promise: the browser may have no Wake Lock API
 * (NOT_SUPPORTED), may reject the request (FAILED, with reason),
 * or may release the lock when the tab hides (RELEASED).
 * ACTIVE is claimed only while a lock object is actually held.
 *
 * Honesty edges the legacy js/wake-lock.js glossed over:
 * - A stored value that is neither "on" nor "off", or storage
 *   that throws on read, is preference UNKNOWN — behaviour falls
 *   back to the default (OFF, request) and the copy says so,
 *   instead of silently reporting a chosen OFF.
 * - If persisting a new choice fails, the choice still applies
 *   for this session (in-memory override) and the snapshot says
 *   preferencePersisted=false, instead of the toggle flipping
 *   back / the request never firing because the old stored
 *   value still reads the other way.
 *
 * Same storage key as the legacy module (mti6_screen_lock_v1) so
 * a choice made in either shell means the same thing. The
 * preference is localStorage only; nothing canonical is written.
 */

export const SCREEN_LOCK_KEY = 'mti6_screen_lock_v1';

export type WakeLockStateName =
  | 'ACTIVE'
  | 'RELEASED'
  | 'NOT_SUPPORTED'
  | 'FAILED'
  | 'REQUESTING';

export interface ScreenLockSnapshot {
  /** Owner preference: true = Screen Lock ON (device may sleep). */
  screenLockOn: boolean;
  /** false when the stored preference could not be read / was not
   *  "on"|"off" and no session choice has been made — screenLockOn
   *  is then the default (OFF), not a recorded choice. */
  preferenceKnown: boolean;
  /** false when the last setScreenLock choice could not be saved
   *  and applies to this session only; null when no choice has
   *  been made this session. */
  preferencePersisted: boolean | null;
  supported: boolean;
  state: WakeLockStateName;
  reason: string | null;
}

interface WakeLockSentinelLike {
  release: () => Promise<void> | void;
  addEventListener?: (type: 'release', fn: () => void) => void;
}

export interface ScreenLockDeps {
  storage: {
    getItem: (k: string) => string | null;
    setItem: (k: string, v: string) => void;
  } | null;
  navigatorLike: {
    wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinelLike> };
  } | null;
  documentLike: {
    visibilityState?: string;
    addEventListener?: (type: string, fn: () => void) => void;
    removeEventListener?: (type: string, fn: () => void) => void;
  } | null;
}

export interface ScreenLock {
  init: () => ScreenLockSnapshot;
  getState: () => ScreenLockSnapshot;
  isScreenLockOn: () => boolean;
  setScreenLock: (on: boolean) => Promise<ScreenLockSnapshot>;
  onChange: (fn: (s: ScreenLockSnapshot) => void) => () => void;
  _resetForTests: () => void;
}

export function createScreenLock(deps: ScreenLockDeps): ScreenLock {
  let lock: WakeLockSentinelLike | null = null;
  let requesting = false;
  let gestureArmed = false;
  let started = false;
  let lastError: string | null = null;
  let sessionPreference: boolean | null = null;
  let preferencePersisted: boolean | null = null;
  const listeners = new Set<(s: ScreenLockSnapshot) => void>();

  const isSupported = () =>
    typeof deps.navigatorLike?.wakeLock?.request === 'function';

  function readPreference(): { on: boolean; known: boolean } {
    if (sessionPreference !== null) return { on: sessionPreference, known: true };
    if (!deps.storage) return { on: false, known: false };
    try {
      const raw = deps.storage.getItem(SCREEN_LOCK_KEY);
      if (raw === null || raw === undefined) return { on: false, known: true };
      if (raw === 'on') return { on: true, known: true };
      if (raw === 'off') return { on: false, known: true };
      return { on: false, known: false };
    } catch {
      return { on: false, known: false };
    }
  }

  const isScreenLockOn = () => readPreference().on;

  function getState(): ScreenLockSnapshot {
    const pref = readPreference();
    const supported = isSupported();
    let state: WakeLockStateName;
    if (!supported) state = 'NOT_SUPPORTED';
    else if (lock) state = 'ACTIVE';
    else if (lastError) state = 'FAILED';
    else if (!pref.on && requesting) state = 'REQUESTING';
    else state = 'RELEASED';
    return {
      screenLockOn: pref.on,
      preferenceKnown: pref.known,
      preferencePersisted,
      supported,
      state,
      reason: state === 'FAILED' ? lastError : null,
    };
  }

  function notify(): void {
    const s = getState();
    for (const fn of [...listeners]) {
      try { fn(s); } catch { /* a broken listener never breaks the lock */ }
    }
  }

  function onRelease(): void {
    lock = null;
    notify();
    if (!started || isScreenLockOn()) return;
    if (deps.documentLike?.visibilityState === 'hidden') return;
    void request();
  }

  function onVisibilityChange(): void {
    if (deps.documentLike?.visibilityState !== 'visible') return;
    if (isScreenLockOn() || lock || requesting) return;
    void request();
  }

  function onGesture(): void {
    disarmGestureRetry();
    void request();
  }

  function armGestureRetry(): void {
    if (gestureArmed || typeof deps.documentLike?.addEventListener !== 'function') return;
    gestureArmed = true;
    deps.documentLike.addEventListener('pointerdown', onGesture);
    deps.documentLike.addEventListener('keydown', onGesture);
  }

  function disarmGestureRetry(): void {
    if (!gestureArmed) return;
    gestureArmed = false;
    deps.documentLike?.removeEventListener?.('pointerdown', onGesture);
    deps.documentLike?.removeEventListener?.('keydown', onGesture);
  }

  async function request(): Promise<boolean> {
    if (isScreenLockOn() || !isSupported()) return false;
    if (deps.documentLike?.visibilityState === 'hidden') return false;
    if (lock || requesting) return !!lock;
    requesting = true;
    notify();
    try {
      const l = await deps.navigatorLike!.wakeLock!.request('screen');
      // Preference may have flipped to ON while the request was in
      // flight: release immediately rather than holding a lock the
      // owner just turned off (and never report ACTIVE for it).
      if (isScreenLockOn()) {
        requesting = false;
        try { await l.release(); } catch { /* already gone */ }
        notify();
        return false;
      }
      lock = l;
      requesting = false;
      lastError = null;
      disarmGestureRetry();
      l.addEventListener?.('release', onRelease);
      notify();
      return true;
    } catch (e) {
      requesting = false;
      lock = null;
      const err = e as { name?: string; message?: string } | null;
      lastError = `${err?.name ? `${err.name}: ` : ''}${err?.message ?? 'request rejected'}`;
      notify();
      armGestureRetry();
      return false;
    }
  }

  async function setScreenLock(on: boolean): Promise<ScreenLockSnapshot> {
    sessionPreference = !!on;
    try {
      if (!deps.storage) throw new Error('no storage');
      deps.storage.setItem(SCREEN_LOCK_KEY, on ? 'on' : 'off');
      preferencePersisted = true;
    } catch {
      preferencePersisted = false;
    }
    if (on) {
      const l = lock;
      lock = null;
      lastError = null;
      disarmGestureRetry();
      if (l) {
        try { await l.release(); } catch { /* already gone */ }
      }
      notify();
      return getState();
    }
    await request();
    return getState();
  }

  function init(): ScreenLockSnapshot {
    if (started) return getState();
    started = true;
    deps.documentLike?.addEventListener?.('visibilitychange', onVisibilityChange);
    if (isScreenLockOn() || !isSupported()) {
      notify();
      return getState();
    }
    void request();
    return getState();
  }

  function _resetForTests(): void {
    const l = lock;
    lock = null;
    requesting = false;
    lastError = null;
    started = false;
    gestureArmed = false;
    sessionPreference = null;
    preferencePersisted = null;
    listeners.clear();
    if (l) {
      try { void l.release(); } catch { /* ignore */ }
    }
    deps.documentLike?.removeEventListener?.('visibilitychange', onVisibilityChange);
    deps.documentLike?.removeEventListener?.('pointerdown', onGesture);
    deps.documentLike?.removeEventListener?.('keydown', onGesture);
  }

  return {
    init,
    getState,
    isScreenLockOn,
    setScreenLock,
    onChange: (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    _resetForTests,
  };
}

/* Copy: preference line never promises the screen stays awake —
 * that is the actual-state line's job, and only when ACTIVE. */
export function screenLockPreferenceText(
  s: Pick<ScreenLockSnapshot, 'screenLockOn' | 'preferenceKnown' | 'preferencePersisted'> | null | undefined,
): string {
  if (!s) return 'Screen Lock: UNKNOWN — preference is not available.';
  const base = !s.preferenceKnown
    ? 'Screen Lock: UNKNOWN — the saved preference could not be read, so the default (OFF) is being used.'
    : s.screenLockOn
      ? 'Screen Lock: ON — the screen may dim or sleep normally.'
      : 'Screen Lock: OFF — MTI6 asks the browser to keep the screen awake while this tab is visible.';
  return s.preferencePersisted === false
    ? `${base} This choice could not be saved and applies to this session only.`
    : base;
}

export function wakeLockStateText(
  s: (Pick<ScreenLockSnapshot, 'state' | 'reason' | 'screenLockOn'>
    & { supported?: boolean }) | null | undefined,
): string {
  if (!s) return 'Wake lock: UNKNOWN — wake-lock state is not available.';
  /* Wave30: a held/requesting claim from a browser with no Wake
   * Lock API is contradictory — UNKNOWN, never ACTIVE. */
  if (s.supported === false && (s.state === 'ACTIVE' || s.state === 'REQUESTING'))
    return 'Wake lock: UNKNOWN — contradictory snapshot (no Wake Lock API, yet a lock is claimed); no awake claim is made.';
  switch (s.state) {
    case 'ACTIVE':
      return 'Wake lock: ACTIVE — a lock is held, so the screen is being kept lit while this tab is visible.';
    case 'RELEASED':
      return s.screenLockOn
        ? 'Wake lock: RELEASED — no lock is held, as Screen Lock ON intends.'
        : 'Wake lock: RELEASED — no lock is held right now, so the screen may still dim or sleep.';
    case 'NOT_SUPPORTED':
      return 'Wake lock: NOT_SUPPORTED — this browser has no Wake Lock API, so the screen cannot be kept lit by the cockpit.';
    case 'FAILED':
      return `Wake lock: FAILED — the wake-lock request was rejected${s.reason ? ` (${s.reason})` : ''}. The screen may still dim or sleep.`;
    case 'REQUESTING':
      return 'Wake lock: REQUESTING — a request is in flight; the screen is not yet being kept lit.';
    default:
      return 'Wake lock: UNKNOWN — wake-lock state is not available.';
  }
}

/** The one app-wide instance, wired to the real browser globals. */
export const screenLock: ScreenLock = createScreenLock({
  storage: typeof localStorage !== 'undefined' ? localStorage : null,
  navigatorLike: typeof navigator !== 'undefined' ? navigator : null,
  documentLike: typeof document !== 'undefined' ? document : null,
});
