// Split from src/App.tsx (v265) — move-only refactor, no behaviour change.
// The public API is unchanged: see src/App.tsx (barrel).
import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, Minimize2, Pin, Search, X } from 'lucide-react';
import { type AppState } from './app-core';
import { WorldContent } from './app-worlds';

export function WebTabStrip({ app }: { app: AppState }) {
  const { closeWebTab, moveWebTab, reopenWebTab, togglePinTab, webTabs } = app;
  return (
    <>
      {/* Web tab strip — the cockpit's kept browser tabs (owner
          revision, 2026-11-23). Shown only when web tabs exist.
          Clicking a tab re-opens its page in a real browser tab;
          pinning keeps it across sessions. */}
      {webTabs.length > 0 && (
        <div className="border-b border-white/10 bg-[#0b0b0b]">
          <div role="region" aria-label="Web tabs" className="mx-auto flex w-full max-w-[1600px] items-center gap-1.5 overflow-x-auto px-4 py-1.5">
            <span className="shrink-0 font-mono text-[9px] tracking-widest text-[#B8B8B8]">
              WEB TABS
              {webTabs.some((t) => t.pinned)
                ? ` · ${webTabs.filter((t) => t.pinned).length} pinned`
                : ''}
            </span>
            {webTabs.map((tab) => (
              <div
                key={tab.id}
                className={`flex shrink-0 items-center gap-1 rounded-lg border px-1.5 py-1 text-[11px] ${
                  tab.pinned
                    ? 'border-[#8B5CFF]/60 bg-[#8B5CFF]/10 text-white'
                    : 'border-white/10 bg-[#121212] text-[#B8B8B8]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => moveWebTab(tab.id, -1)}
                  aria-label={`Move tab ${tab.title} left`}
                  title="Move left"
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center text-[#B8B8B8] hover:text-white md:min-h-[36px] md:min-w-[36px]"
                >
                  <ChevronLeft className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => moveWebTab(tab.id, 1)}
                  aria-label={`Move tab ${tab.title} right`}
                  title="Move right"
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center text-[#B8B8B8] hover:text-white md:min-h-[36px] md:min-w-[36px]"
                >
                  <ChevronRight className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => togglePinTab(tab.id)}
                  aria-label={tab.pinned ? `Unpin tab ${tab.title}` : `Pin tab ${tab.title}`}
                  title={tab.pinned ? 'Pinned — tap to unpin' : 'Pin this tab'}
                  className={`flex min-h-[44px] min-w-[44px] items-center justify-center md:min-h-[36px] md:min-w-[36px] ${tab.pinned ? 'text-[#8B5CFF]' : 'text-[#B8B8B8] hover:text-white'}`}
                >
                  <Pin className="h-3 w-3" />
                </button>
                {tab.kind === 'search' && (
                  <Search className="h-3 w-3 shrink-0 text-[#B8B8B8]" aria-hidden="true" />
                )}
                <button
                  type="button"
                  onClick={() => reopenWebTab(tab)}
                  className="flex min-h-[44px] max-w-[160px] items-center truncate hover:text-white md:min-h-[36px]"
                  title={
                    tab.kind === 'search' ? `Search: ${tab.query}` : tab.url
                  }
                >
                  {tab.title}
                </button>
                <button
                  type="button"
                  onClick={() => closeWebTab(tab.id)}
                  aria-label={`Close tab ${tab.title}`}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center text-[#B8B8B8] hover:text-white md:min-h-[36px] md:min-w-[36px]"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

export function FloatingWindows({ app }: { app: AppState }) {
  const { closeFloatingWindow, floatingWindows, toggleMinimizeWindow } = app;
  // Esc closes the most recent floating window (keyboard parity).
  useEffect(() => {
    if (floatingWindows.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeFloatingWindow(floatingWindows[floatingWindows.length - 1].id);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [floatingWindows, closeFloatingWindow]);
  return (
    <>
      {/* Floating Window Manager */}
      {floatingWindows.length > 0 && (
        <div className="fixed left-4 right-4 z-40 flex max-h-[calc(100dvh-8rem)] flex-wrap gap-3 overflow-y-auto sm:right-auto" style={{ bottom: 'calc(5.5rem + env(safe-area-inset-bottom))' }}>
          {floatingWindows.map((win) => (
            <div
              key={win.id}
              role="region"
              aria-label={`${win.title} floating window`}
              className="mti6-float-win w-[min(380px,calc(100vw-2rem))] max-h-[calc(100dvh-9rem)] overflow-y-auto rounded-2xl border border-white/20 bg-[#101010] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 bg-[#181818] px-3 py-2">
                <span className="text-xs font-semibold text-white">{win.title} · Floating</span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => toggleMinimizeWindow(win.id)}
                    aria-label={win.minimized ? 'Restore window' : 'Minimize window'} className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded text-[#B8B8B8] hover:bg-white/10 hover:text-white"
                  >
                    {win.minimized ? (
                      <Maximize2 className="h-3.5 w-3.5" />
                    ) : (
                      <Minimize2 className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    onClick={() => closeFloatingWindow(win.id)}
                    aria-label="Close window" className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded text-[#B8B8B8] hover:bg-white/10 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              {!win.minimized && (
                <div className="max-h-[320px] overflow-y-auto p-3">
                  <WorldContent app={app} id={win.id} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
