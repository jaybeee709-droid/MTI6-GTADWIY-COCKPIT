// Split from src/App.tsx (v265) — move-only refactor, no behaviour change.
// The public API is unchanged: see src/App.tsx (barrel).
import { lazy, Suspense, useEffect, useRef } from 'react';
import { Wallet, X } from 'lucide-react';
import { DISPLAY_CURRENCIES } from './currencies';
// Wave2-g perf: lazy — renders only when the overlay opens.
const NetlifyPanel = lazy(() => import('./worlds/NetlifyPanel').then((m) => ({ default: m.NetlifyPanel })));
import { PinnablePanel } from './worlds/PinnedPanels';
import { type AppState } from './app-core';

// Track 7 overlay a11y: Esc closes, focus lands on Close on open
// and returns to the invoking control on close.
function useOverlayFocus(open: boolean, onClose: () => void) {
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const closeFn = useRef(onClose);
  closeFn.current = onClose;
  useEffect(() => {
    if (!open) return;
    const returnTo = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { closeFn.current(); return; }
      if (e.key !== 'Tab') return;
      // Lane S: aria-modal means Tab must stay inside the dialog.
      const dialog = closeRef.current?.closest('[role="dialog"]');
      if (!dialog) return;
      const focusables = Array.from(dialog.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'));
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!dialog.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
      else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      returnTo?.focus?.();
    };
  }, [open]);
  return closeRef;
}

export function NetlifyOverlay({ app }: { app: AppState }) {
  const { netlifyOpen, setNetlifyOpen } = app;
  const closeRef = useOverlayFocus(netlifyOpen, () => setNetlifyOpen(false));
  return (
    <>
      {/* Netlify pinned screen (v247) — the first pinned screen, opened
          from the menu. Wrapped in PinnablePanel: PIN, open-on-monitor,
          CAST, and close controls live on its title bar. */}
      {netlifyOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm"
          onClick={(e) => { if (e.target === e.currentTarget) setNetlifyOpen(false); }}>
          <div role="dialog" aria-modal="true" aria-labelledby="mti6-netlify-title" className="w-full max-w-[560px]">
            <div className="mb-2 flex items-center justify-between">
              <span id="mti6-netlify-title" className="font-mono text-[10px] tracking-widest text-white">
                NETLIFY — PINNED SCREEN
              </span>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setNetlifyOpen(false)}
                aria-label="Close Netlify screen"
                className="flex min-h-[44px] items-center rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 font-mono text-[11px] text-[#E8EAF0]"
              >
                ✕ CLOSE
              </button>
            </div>
            <PinnablePanel panelId="netlify" title="Netlify">
              <Suspense fallback={<p role="status" className="font-mono text-xs text-[#B8B8B8]">LOADING PANEL…</p>}>
                <NetlifyPanel />
              </Suspense>
            </PinnablePanel>
          </div>
        </div>
      )}
    </>
  );
}

export function WalletSlideOver({ app }: { app: AppState }) {
  const { accountsOpen, executionMode, setAccountsOpen } = app;
  const closeRef = useOverlayFocus(accountsOpen, () => setAccountsOpen(false));
  return (
    <>
      {/* Wallet Slide-Over (the black card's panel) */}
      {accountsOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm"
          onClick={(e) => { if (e.target === e.currentTarget) setAccountsOpen(false); }}>
          <div role="dialog" aria-modal="true" aria-labelledby="mti6-wallet-title" className="h-full w-[min(28rem,100vw)] border-l border-white/15 bg-[#101010] p-6 overflow-y-auto" style={{ paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom))', paddingRight: 'calc(1.5rem + env(safe-area-inset-right))' }}>
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h3 id="mti6-wallet-title" className="text-base font-semibold">Wallet</h3>
                <div className="text-[11px] text-[#B8B8B8]">
                  Currencies held · transactions · accounts rails
                </div>
              </div>
              <button
                ref={closeRef}
                onClick={() => setAccountsOpen(false)}
                aria-label="Close wallet" className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#B8B8B8] hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-5 space-y-3 text-xs">
              <div className="rounded-xl bg-[#151515] p-3.5">
                <div className="font-semibold text-white">Currencies Held</div>
                <div className="mt-1 text-[#B8B8B8]">
                  No wallet is connected — holdings are UNAVAILABLE for every
                  currency, never $0.00.
                </div>
                <div className="mt-2 grid grid-cols-2 gap-1.5">
                  {DISPLAY_CURRENCIES.map((c) => (
                    <div
                      key={c.code}
                      className="flex items-center justify-between rounded-lg bg-[#101010] px-2 py-1.5"
                    >
                      <span className="font-semibold text-white">{c.code}</span>
                      <span className="font-mono text-[10px] text-[#B8B8B8]">UNAVAILABLE</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-xl bg-[#151515] p-3.5">
                <div className="font-semibold text-white">Wallet Strategy</div>
                <div className="mt-1 text-[#B8B8B8]">
                  Vault (Ledger/Trezor hardware) · Operations (Rabby first / MetaMask on
                  Ethereum, Base, Arbitrum, Optimism, Polygon, Avalanche, BNB; Phantom/Backpack
                  on Solana) · Tracking (STAR + 12 Tribe read the same public addresses, no
                  wallet per bot). Tap-to-Pay prepares an unsigned intent — Daniel tap-signs in
                  his own wallet; Galaxy counter-tap is NOT_CONNECTED/PLANNED (crypto-card
                  route). Financial authority defaults LOCKED / OFF — No Authority Granted.
                  Full panel: Our Accounts → Wallet Strategy.
                </div>
              </div>
              <div className="rounded-xl bg-[#151515] p-3.5">
                <div className="font-semibold text-white">Transactions</div>
                <div className="mt-1 font-mono text-[11px] text-[#B8B8B8]">
                  NO DATA — no wallet connected; no transactions are recorded.
                </div>
              </div>
              <div className="rounded-xl bg-[#151515] p-3.5">
                <div className="font-semibold text-white">Sovereign Treasury Profile</div>
                <div className="mt-1 text-[#B8B8B8]">Execution Mode: {executionMode}</div>
              </div>
              <div className="rounded-xl bg-[#151515] p-3.5">
                <div className="font-semibold text-white">RAIL-A USD/JPY Custody</div>
                <div className="mt-1 text-[#FFB020] font-semibold">EXECUTE DISABLED / READ-ONLY</div>
              </div>
              <div className="rounded-xl bg-[#151515] p-3.5">
                <div className="font-semibold text-white">RAIL-B EUR &amp; RAIL-C GBP/CAD</div>
                <div className="mt-1 text-[#FFB020] font-semibold">READ-ONLY / DISABLED · Balance UNAVAILABLE</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
