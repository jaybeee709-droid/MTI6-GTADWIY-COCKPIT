// Split from src/App.tsx (v265) — move-only refactor, no behaviour change.
// The public API is unchanged: see src/App.tsx (barrel).
import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { LockKeyhole, ShieldCheck } from 'lucide-react';
import { OWNER_EMAIL, googleClientId, loadGoogleIdentity, markUnlocked, mintControlPlaneSession, renderGoogleButton, verifyGoogleEmail, verifyPassword } from './owner-lock';
import type { RuntimeKindMap } from './worker-runtime';
// Lane 30 lazy perf: BotTheater (big-screen popout only) pulled
// worker-runtime -> encyclopedia index into entry. Lazy chunk.
const BotTheater = lazy(() =>
  import('./worlds/BotTheater').then((m) => ({ default: m.BotTheater })),
);
import { TRIBE_PRINCIPALS } from './worlds-data';
import { Mti6LogoWater } from './Mti6LogoWater';
import { formatBuildId } from './build-identity';
import { loadTasks, type WorkerTask } from './worker-tasks';
import { loadHarvestAssignments, loadHarvestRecords, type HarvestAssignment, type HarvestRecord } from './web-harvest';
import { loadTakeovers, type TakeoverRecord } from './bot-theater';

/* v247 — Big Screen popout: the Bot Theater rendered alone in a
 * separate window (?panel=big-screen) for casting to a chosen
 * monitor. DISPLAY COPY — tasks/harvest/takeovers load from the
 * stores, but live run state (run log, running ids) lives only in
 * the main window's session, so it reads as not yet recorded here;
 * the note below says so rather than inventing runs. Take-over is
 * disabled in the popout — it is a display, not a console. */
export function BigScreenPopout() {
  const [tasks, setTasks] = useState<WorkerTask[]>([]);
  const [kinds, setKinds] = useState<RuntimeKindMap>({});
  const [harvestAssignments, setHarvestAssignments] = useState<HarvestAssignment[]>([]);
  const [harvestRecords, setHarvestRecords] = useState<HarvestRecord[]>([]);
  const [takeovers, setTakeovers] = useState<TakeoverRecord[]>([]);
  useEffect(() => {
    try {
      setTasks(loadTasks());
    } catch {
      /* store unreadable — the theater renders the empty state honestly */
    }
    // Lane 30 lazy perf: worker-runtime statically pulled the
    // encyclopedia index into entry; the popout only needs the
    // recorded kinds map, loaded async (empty until it lands,
    // same honest empty state as an unreadable store).
    import('./worker-runtime')
      .then((m) => setKinds(m.loadKinds()))
      .catch(() => { /* same */ });
    try {
      setHarvestAssignments(loadHarvestAssignments());
    } catch {
      /* same */
    }
    try {
      setHarvestRecords(loadHarvestRecords());
    } catch {
      /* same */
    }
    try {
      setTakeovers(loadTakeovers());
    } catch {
      /* same */
    }
  }, []);
  const principalName = (id: string | null) =>
    TRIBE_PRINCIPALS.find((p) => p.id === id)?.displayName ?? 'UNASSIGNED';
  return (
    <div className="min-h-screen bg-[#050505] p-4 text-white">
      <p className="mb-3 font-mono text-[10px] leading-relaxed text-[#FFB020]">
        BIG SCREEN — DISPLAY COPY FOR A CHOSEN MONITOR. LIVE RUN STATE SHOWS IN THE MAIN WINDOW
        (BOT OPERATIONS); RUNS HERE READ AS NOT YET RECORDED BECAUSE THEY ARE NOT SHARED ACROSS
        WINDOWS. TAKE-OVER IS DISABLED IN THIS WINDOW.
      </p>
      <Suspense fallback={<p className="font-mono text-[10px] tracking-[0.2em] text-cyan-300/80">LOADING WORLD…</p>}>
      <BotTheater
        tasks={tasks}
        kinds={kinds}
        runningIds={[]}
        runStarts={{}}
        runLog={[]}
        harvestAssignments={harvestAssignments}
        harvestRecords={harvestRecords}
        harvestBusy={false}
        harvestCurrentId={null}
        takeovers={takeovers}
        principalName={principalName}
        onTakeOverTask={() => {}}
        onTakeOverHarvest={() => {}}
      />
      </Suspense>
    </div>
  );
}

/* Owner lock screen (v248 part 1) — shown FIRST whenever a lock
 *  hash is configured and this tab has not unlocked yet. BOTH steps
 *  are required: (1) Continue with Google, signed in to the owner's
 *  account (jaybeee709@gmail.com); (2) the fresh app password, checked
 *  server-side. The password alone never unlocks the app, and without
 *  a Google OAuth client ID the lock cannot be satisfied — the screen
 *  says so honestly instead of opening. Nothing of the app renders
 *  behind this screen. */
export function OwnerLockScreen({
  unreachable,
  onUnlocked,
}: {
  unreachable: boolean;
  onUnlocked: () => void;
}) {
  const clientId = googleClientId();
  const [googleDone, setGoogleDone] = useState(false);
  const [googleError, setGoogleError] = useState<string | null>(null);
  const [gisState, setGisState] = useState<'idle' | 'loading' | 'ready' | 'failed'>('idle');
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordOk, setPasswordOk] = useState(false);
  const [busy, setBusy] = useState(false);
  const googleBtnRef = useRef<HTMLDivElement | null>(null);
  const googleRenderedRef = useRef(false);
  // F1: the password, held only between the password check and the
  // mint step (cleared there). The Worker must verify the password
  // server-side itself before minting a session — the proxy check
  // alone is not enough to mint.
  const passwordForMintRef = useRef<string>('');
  const mintStartedRef = useRef(false);

  useEffect(() => {
    if (!clientId || googleRenderedRef.current) return;
    let live = true;
    setGisState('loading');
    loadGoogleIdentity()
      .then(() => {
        if (!live) return;
        try {
          if (googleBtnRef.current) {
            renderGoogleButton(googleBtnRef.current, (result) => {
              if (!live) return;
              if (result.ok && verifyGoogleEmail(result.email)) {
                setGoogleDone(true);
                setGoogleError(null);
              } else {
                setGoogleError(
                  result.ok
                    ? `That Google account is not the owner's account. Sign in with ${OWNER_EMAIL}.`
                    : `Google sign-in could not be verified (${result.reason}). Try again.`,
                );
              }
            });
            googleRenderedRef.current = true;
          }
          setGisState('ready');
        } catch {
          setGisState('failed');
          setGoogleError('Google sign-in is not set up yet.');
        }
      })
      .catch(() => {
        if (!live) return;
        setGisState('failed');
        setGoogleError('Google sign-in could not be loaded — check the connection and try again.');
      });
    return () => {
      live = false;
    };
  }, [clientId, googleDone]);

  // Both steps passed in this tab: mint the Control Plane session
  // (when one is configured), then mark the session unlocked and
  // open the app. When the Control Plane IS configured and minting
  // fails, fail closed — stay locked. When no Control Plane is
  // configured (Worker not deployed), mint reports
  // CONTROL_PLANE_NOT_CONFIGURED and the ceremony proceeds on the
  // legacy path.
  useEffect(() => {
    if (!(googleDone && passwordOk) || mintStartedRef.current) return;
    mintStartedRef.current = true;
    let live = true;
    void (async () => {
      const mint = await mintControlPlaneSession(passwordForMintRef.current);
      passwordForMintRef.current = '';
      if (!live) return;
      if (!mint.ok && mint.reason !== 'CONTROL_PLANE_NOT_CONFIGURED') {
        mintStartedRef.current = false;
        googleRenderedRef.current = false;
        setGoogleDone(false);
        setPasswordOk(false);
        setGoogleError(
          `A session could not be started (${mint.reason}). Sign in again.`,
        );
        return;
      }
      markUnlocked();
      onUnlocked();
    })();
    return () => {
      live = false;
    };
  }, [googleDone, passwordOk, onUnlocked]);

  const submitPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    // Owner Dec 29: unreachable disabled the password box so it
    // would not type at all on the phone. Typing is never gated;
    // submit makes a fresh verify attempt (gateway may answer now).
    setBusy(true);
    setPasswordError(null);
    const ok = await verifyPassword(password);
    setBusy(false);
    if (ok) {
      // Held in the ref only until the mint step runs (cleared
      // there); the Worker verifies it server-side before minting.
      passwordForMintRef.current = password;
    }
    setPassword('');
    if (ok) {
      setPasswordOk(true);
    } else {
      setPasswordError('That password did not unlock the app.');
    }
  };

  return (
    <div className="flex min-h-[100dvh] w-full max-w-full items-start justify-center overflow-x-clip overflow-y-auto bg-[#050505] p-3 text-white sm:items-center sm:p-4">
      <div className="w-full min-w-0 max-w-[min(28rem,100%)] rounded-2xl border border-white/10 bg-[#101010] p-4 sm:p-6">
        <div className="mb-3 flex justify-center"><Mti6LogoWater size={168} /></div>
        <div className="mb-1 flex items-center gap-2">
          <LockKeyhole className="h-5 w-5 text-[#00B7FF]" />
          <h1 className="text-lg font-bold">MTI6 — Owner lock</h1>
        </div>
        <p className="mb-2 font-mono text-[10px] text-[#777]">
          Build {formatBuildId()}
        </p>
        <p className="mb-5 text-xs leading-relaxed text-[#B8B8B8]">
          This app opens only on a device signed in to the owner&rsquo;s Google account, with the
          fresh app password. Both checks are required.
        </p>

        {unreachable && (
          <div className="mb-4 rounded-lg bg-[#FFB020]/10 px-3 py-2 text-xs text-[#FFB020]">
            <p>
              The gateway could not be reached, so the lock state could not be checked. The app
              stays locked rather than opening by default — neither step below can open it
              until the gateway answers.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-2 min-h-[44px] rounded-lg border border-[#FFB020]/40 px-3 py-1.5 font-semibold text-[#FFB020] hover:bg-[#FFB020]/10"
            >
              Check again
            </button>
          </div>
        )}

        {/* Step 1 — Google */}
        <div className="mb-5">
          <div className="mb-2 flex items-center gap-2">
            <span
              className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold ${
                googleDone ? 'bg-[#32D74B] text-black' : 'bg-[#202020] text-[#B8B8B8]'
              }`}
            >
              {googleDone ? '✓' : '1'}
            </span>
            <h2 className="text-sm font-semibold">Continue with Google</h2>
            {googleDone && <ShieldCheck className="h-4 w-4 text-[#32D74B]" />}
          </div>
          {googleDone ? (
            <p className="pl-7 text-xs text-[#32D74B]">
              Signed in as {OWNER_EMAIL}.
            </p>
          ) : !clientId ? (
            <p className="rounded-lg bg-[#FFB020]/10 px-3 py-2 pl-7 text-xs leading-relaxed text-[#FFB020]">
              Google sign-in not set up yet — no OAuth client ID is configured. Create a Google
              Cloud OAuth client ID, set VITE_MTI6_GOOGLE_CLIENT_ID in Netlify, and redeploy.
              Until then the lock cannot be satisfied and the app stays behind this screen.
            </p>
          ) : (
            <>
              <p className="mb-2 pl-7 text-xs text-[#B8B8B8]">
                Sign in with the owner&rsquo;s Google account ({OWNER_EMAIL}).
              </p>
              <div className="min-w-0 max-w-full overflow-hidden sm:pl-7">
                <div ref={googleBtnRef} className="min-w-0 max-w-full" />
                {gisState === 'loading' && (
                  <p className="text-xs text-[#B8B8B8]">Loading Google sign-in…</p>
                )}
              </div>
            </>
          )}
          {googleError && (
            <p role="alert" className="mt-2 rounded-lg bg-[#FFB020]/10 px-3 py-2 text-xs text-[#FFB020]">
              {googleError}
            </p>
          )}
        </div>

        {/* Step 2 — app password */}
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span
              className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold ${
                passwordOk ? 'bg-[#32D74B] text-black' : 'bg-[#202020] text-[#B8B8B8]'
              }`}
            >
              {passwordOk ? '✓' : '2'}
            </span>
            <h2 className="text-sm font-semibold">App password</h2>
            {passwordOk && <ShieldCheck className="h-4 w-4 text-[#32D74B]" />}
          </div>
          {passwordOk ? (
            <p className="pl-7 text-xs text-[#32D74B]">App password accepted.</p>
          ) : (
            <form onSubmit={submitPassword} className="min-w-0 max-w-full sm:pl-7">
              <label htmlFor="mti6-app-password" className="sr-only">App password</label>
              <input
                id="mti6-app-password"
                name="app-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter the app password"
                autoComplete="current-password"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="go"
                aria-label="App password"
                disabled={busy}
                className="mb-2 box-border min-h-[48px] w-full min-w-0 max-w-full rounded-lg border border-white/15 bg-[#0A0A0A] px-3 py-2 text-base text-white placeholder:text-[#9A9A9A] focus:border-[#00B7FF] disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={busy || password.length === 0}
                className="min-h-[44px] w-full rounded-lg bg-[#00B7FF] px-3 py-2 text-sm font-semibold text-black hover:bg-[#33C5FF] disabled:opacity-50"
              >
                {busy ? 'Checking…' : 'Unlock'}
              </button>
              <p className="mt-2 text-[11px] leading-relaxed text-[#B8B8B8]">
                The password alone never unlocks the app — the Google sign-in above is required
                too. The password is checked server-side and never stored.
              </p>
            </form>
          )}
          {passwordError && (
            <p role="alert" className="mt-2 rounded-lg bg-[#FFB020]/10 px-3 py-2 text-xs text-[#FFB020]">
              {passwordError}
            </p>
          )}
        </div>

        {googleDone && passwordOk && (
          <p className="mt-4 text-center text-xs text-[#32D74B]">Both checks passed — opening the app…</p>
        )}
      </div>
    </div>
  );
}
