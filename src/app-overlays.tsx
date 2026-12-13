// Split from src/App.tsx (v265) — move-only refactor, no behaviour change.
// The public API is unchanged: see src/App.tsx (barrel).
import { Wallet, X } from 'lucide-react';
import { DISPLAY_CURRENCIES } from './currencies';
import { NetlifyPanel } from './worlds/NetlifyPanel';
import { PinnablePanel } from './worlds/PinnedPanels';
import { type AppState } from './app-core';

export function NetlifyOverlay({ app }: { app: AppState }) {
  const { netlifyOpen, setNetlifyOpen } = app;
  return (
    <>
      {/* Netlify pinned screen (v247) — the first pinned screen, opened
          from the menu. Wrapped in PinnablePanel: PIN, open-on-monitor,
          CAST, and close controls live on its title bar. */}
      {netlifyOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-[560px]">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-[10px] tracking-widest text-white">
                NETLIFY — PINNED SCREEN
              </span>
              <button
                type="button"
                onClick={() => setNetlifyOpen(false)}
                aria-label="Close Netlify screen"
                className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 font-mono text-[11px] text-[#E8EAF0]"
              >
                ✕ CLOSE
              </button>
            </div>
            <PinnablePanel panelId="netlify" title="Netlify">
              <NetlifyPanel />
            </PinnablePanel>
          </div>
        </div>
      )}
    </>
  );
}

export function WalletSlideOver({ app }: { app: AppState }) {
  const { accountsOpen, executionMode, setAccountsOpen } = app;
  return (
    <>
      {/* Wallet Slide-Over (the black card's panel) */}
      {accountsOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm">
          <div className="h-full w-full max-w-md border-l border-white/15 bg-[#101010] p-6 overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h3 className="text-base font-semibold">Wallet</h3>
                <div className="text-[11px] text-[#B8B8B8]">
                  Currencies held · transactions · accounts rails
                </div>
              </div>
              <button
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
                      <span className="font-mono text-[9px] text-[#B8B8B8]">UNAVAILABLE</span>
                    </div>
                  ))}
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
