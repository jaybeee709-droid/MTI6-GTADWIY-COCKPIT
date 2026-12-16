import React, { useEffect, useRef, useState } from 'react';
import { KeyRound, Lock, LockKeyhole, ShieldCheck } from 'lucide-react';
import {
  OWNER_EMAIL,
  checkLockStatus,
  googleClientId,
  loadGoogleIdentity,
  lockNow,
  ownerLockPanelView,
  renderGoogleButton,
  verifyGoogleEmail,
  type LockState,
} from '../owner-lock';
import { formatBuildId } from '../build-identity';
import { ScreenLockPanel } from './ScreenLockPanel';

/* Owner lock panel — Settings > Devices (v248 part 1).
 *
 * Status + setup steps. This panel never accepts, sets, or stores a
 * password: the password is set by Daniel via the Secure Vault form
 * and only its SHA-256 hash lands in the Netlify env var
 * MTI6_APP_LOCK_HASH. The Google step needs a Google Cloud OAuth
 * client ID in VITE_MTI6_GOOGLE_CLIENT_ID (Netlify env, redeploy).
 * Until BOTH are set, the lock is honestly "not set up yet" and the
 * app opens as before — the panel says exactly what is missing.
 *
 * When Google is configured but the app password is not set yet, the
 * panel renders a clearly labelled TEST sign-in button. It verifies
 * the owner account only; it does not unlock the app, mark the tab
 * unlocked, or mint a Control Plane session. The real lock screen
 * still requires both Google and the app password. */

export function OwnerLockPanel() {
  const [state, setState] = useState<LockState>('checking');
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [unreachable, setUnreachable] = useState(false);
  const [googleTestState, setGoogleTestState] = useState<
    'idle' | 'loading' | 'ready' | 'verified' | 'failed'
  >('idle');
  const [googleTestError, setGoogleTestError] = useState<string | null>(null);
  const googleTestButtonRef = useRef<HTMLDivElement | null>(null);
  const googleTestRenderedRef = useRef(false);
  const clientId = googleClientId();

  useEffect(() => {
    let live = true;
    checkLockStatus().then((r) => {
      if (!live) return;
      setState(r.state);
      setConfigured(r.configured);
      setUnreachable(r.unreachable);
    });
    return () => {
      live = false;
    };
  }, []);

  const googleReady = clientId !== null;
  // Checking / unreachable must never render as "not set up":
  // configured=null is UNKNOWN, and the app stays locked then.
  const view = ownerLockPanelView({ state, configured, unreachable, googleReady });
  const passwordSet = view.passwordStatus === 'set';
  const lockEngaged = view.lockEngaged;
  const showGoogleTest = view.showGoogleTest;

  useEffect(() => {
    if (!showGoogleTest || googleTestRenderedRef.current) return;
    let live = true;
    setGoogleTestState('loading');
    loadGoogleIdentity()
      .then(() => {
        if (!live) return;
        try {
          if (!googleTestButtonRef.current) {
            throw new Error('Google sign-in button container is missing.');
          }
          renderGoogleButton(googleTestButtonRef.current, (result) => {
            if (!live) return;
            if (result.ok && verifyGoogleEmail(result.email)) {
              setGoogleTestState('verified');
              setGoogleTestError(null);
            } else {
              setGoogleTestState('failed');
              setGoogleTestError(
                result.ok
                  ? `That Google account is not the owner's account. Sign in with ${OWNER_EMAIL}.`
                  : `Google sign-in could not be verified (${result.reason}). Try again.`,
              );
            }
          });
          googleTestRenderedRef.current = true;
          setGoogleTestState('ready');
        } catch {
          setGoogleTestState('failed');
          setGoogleTestError('Google sign-in button could not be rendered.');
        }
      })
      .catch(() => {
        if (!live) return;
        setGoogleTestState('failed');
        setGoogleTestError('Google sign-in could not be loaded — check the connection and try again.');
      });
    return () => {
      live = false;
    };
  }, [showGoogleTest]);

  return (
    <>
    <div className="mt-4 rounded-xl border border-white/10 bg-[#0A0A0A] p-4">
      <div className="mb-1 flex items-center gap-2">
        <LockKeyhole className="h-4 w-4 text-[#00B7FF]" />
        <h4 className="text-sm font-semibold">Owner lock</h4>
        <span
          className={`ml-auto rounded-full px-2 py-0.5 font-mono text-[10px] ${
            state === 'unlocked'
              ? 'bg-[#00B7FF]/15 text-[#00B7FF]'
              : state === 'locked'
                ? 'bg-[#FFB020]/15 text-[#FFB020]'
                : state === 'not-set-up'
                  ? 'bg-white/10 text-[#B8B8B8]'
                  : 'bg-white/10 text-[#B8B8B8]'
          }`}
        >
          {view.badge}
        </span>
      </div>
      <p className="mb-3 text-xs leading-relaxed text-[#B8B8B8]">
        The owner lock gates the whole app behind two checks, both required: the device signed
        in to {OWNER_EMAIL}, and the fresh app password. Nothing runs without both once the
        lock is set up.
      </p>
      <p className="mb-3 font-mono text-[10px] text-[#777]">
        Build {formatBuildId()}
      </p>

      <div className="space-y-2 text-xs">
        <div className="flex items-start gap-2">
          <ShieldCheck
            className={`mt-0.5 h-4 w-4 shrink-0 ${googleReady ? 'text-[#00B7FF]' : 'text-[#FFB020]'}`}
          />
          <div>
            <span className="font-semibold text-white">Step 1 — Google sign-in: </span>
            {googleReady ? (
              <span className="text-[#B8B8B8]">
                {passwordSet
                  ? `ready — the lock screen sign-in button checks the account against ${OWNER_EMAIL}.`
                  : showGoogleTest
                    ? `client ID configured — use the test sign-in below to verify ${OWNER_EMAIL}; the lock screen button appears after the app password is set.`
                    : 'client ID configured — whether the app password is set could not be checked yet, so no test sign-in is offered.'}
              </span>
            ) : (
              <span className="text-[#FFB020]">
                Google sign-in not set up yet — no OAuth client ID is configured.
              </span>
            )}
          </div>
        </div>
        <div className="flex items-start gap-2">
          <KeyRound
            className={`mt-0.5 h-4 w-4 shrink-0 ${passwordSet ? 'text-[#00B7FF]' : 'text-[#FFB020]'}`}
          />
          <div>
            <span className="font-semibold text-white">Step 2 — App password: </span>
            {view.passwordStatus === 'set' ? (
              <span className="text-[#B8B8B8]">
                set — {lockEngaged
                  ? 'both checks are configured, so the lock can be satisfied.'
                  : 'the lock screen is engaged, but it cannot be satisfied until the Google step above is set up too.'}{' '}
                The password itself is never stored in the app.
              </span>
            ) : view.passwordStatus === 'not-set' ? (
              <span className="text-[#FFB020]">
                app password not set — the lock is not engaged yet.
              </span>
            ) : view.passwordStatus === 'checking' ? (
              <span className="text-[#B8B8B8]">checking whether an app password is set…</span>
            ) : (
              <span className="text-[#FFB020]">
                UNKNOWN — whether an app password is set could not be checked. That is not
                the same as “not set”: the app stays locked rather than opening by default.
              </span>
            )}
          </div>
        </div>
        {unreachable && (
          <p className="rounded-lg bg-[#FFB020]/10 px-3 py-2 text-[#FFB020]">
            The gateway could not be reached, so the lock state could not be checked. The app
            stays locked rather than opening by default.
          </p>
        )}
        {showGoogleTest && (
          <div className="rounded-lg border border-[#00B7FF]/30 bg-[#00B7FF]/5 p-3">
            <p className="mb-2 font-semibold text-white">Test Google sign-in</p>
            <p className="mb-2 leading-relaxed text-[#B8B8B8]">
              Test only — this verifies the owner account. It does not unlock the app or mint
              a Control Plane session; both still require the app password on the lock screen.
            </p>
            <div ref={googleTestButtonRef} />
            {googleTestState === 'loading' && (
              <p className="text-[#B8B8B8]">Loading Google sign-in…</p>
            )}
            {googleTestState === 'verified' && (
              <p className="mt-2 text-[#32D74B]">
                Google test verified for {OWNER_EMAIL}. Set the app password to exercise the
                full lock and session mint.
              </p>
            )}
            {googleTestError && (
              <p className="mt-2 rounded-lg bg-[#FFB020]/10 px-3 py-2 text-[#FFB020]">
                {googleTestError}
              </p>
            )}
          </div>
        )}
      </div>

      {view.showSetup && (
        <div className="mt-3 rounded-lg border border-[#FFB020]/30 bg-[#FFB020]/5 p-3">
          <p className="mb-2 text-xs font-semibold text-white">To set up the lock:</p>
          <ol className="list-decimal space-y-1 pl-4 text-xs leading-relaxed text-[#B8B8B8]">
            {!passwordSet && (
              <li>
                Set the app password via the Secure Vault form — only its hash is stored (Netlify
                env var MTI6_APP_LOCK_HASH). Until then the app opens as today and the lock is
                not active.
              </li>
            )}
            {!googleReady && (
              <li>
                Create a Google Cloud OAuth client ID for the app, set it as
                VITE_MTI6_GOOGLE_CLIENT_ID in Netlify, and redeploy. Without it the Google step
                cannot run and the lock cannot be satisfied.
              </li>
            )}
          </ol>
        </div>
      )}

      {state === 'unlocked' && (
        <button
          onClick={() => {
            lockNow();
            window.location.reload();
          }}
          className="mt-3 flex items-center gap-2 rounded-lg border border-white/15 bg-[#202020] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#2A2A2A]"
        >
          <Lock className="h-3.5 w-3.5" /> Lock now
        </button>
      )}
    </div>
    {/* Screen Lock (display sleep) sits next to the owner lock it
        is confused with, labelled as a different thing entirely. */}
    <ScreenLockPanel />
    </>
  );
}
