// Split from src/App.tsx (v265) — move-only refactor, no behaviour change.
// The public API is unchanged: see src/App.tsx (barrel).
import { LayoutGrid, Search, Sparkles } from 'lucide-react';
import { MTI6_TOPBAR } from './tokens';
import { type AppState } from './app-core';

export function SearchField({ app }: { app: AppState }) {
  const { openWebTab, searchFocus, searchQuery, searchResults, searchScope, selectSearchResult, selectWorkspaceResult, setSearchFocus, setSearchQuery, setSearchScope, setVoiceState, startVoice, voiceState, workspaceResults } = app;
  // The top-bar search field (owner revision, 2026-11-23). Two scopes,
  //  named on the toggle: SCREENS searches the 22 cockpit screens; WEB
  //  searches the web / opens an address — the page opens in a real
  //  browser tab and the cockpit keeps a pinnable tab for it. The mic
  //  talks to STAR.
  return (
    <div className="relative w-full">
      <div
        className="flex h-10 items-center gap-2 rounded-xl border px-3"
        style={{ backgroundColor: MTI6_TOPBAR.raised, borderColor: MTI6_TOPBAR.border }}
      >
        <Search className="h-4 w-4 shrink-0 text-[#B8B8B8]" />
        <input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => setSearchFocus(true)}
          onBlur={() => setTimeout(() => setSearchFocus(false), 120)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              if (searchScope === 'web') openWebTab(searchQuery);
              else if (searchResults.length > 0) selectSearchResult(searchResults[0].id);
            }
            if (e.key === 'Escape') {
              setSearchQuery('');
              setSearchFocus(false);
            }
          }}
          placeholder={searchScope === 'web' ? 'Search the web or type an address…' : 'Search screens…'}
          aria-label={
            searchScope === 'web'
              ? 'Search the web — opens in a new browser tab'
              : 'Search screens — scope: the 22 cockpit screens'
          }
          className="w-full min-w-0 bg-transparent text-sm text-white placeholder:text-[#B8B8B8] focus:outline-none"
        />
        <button
          type="button"
          onClick={startVoice}
          aria-label="Talk to STAR"
          title="Talk to STAR"
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border transition ${
            voiceState === 'listening'
              ? 'border-[#8B5CFF] bg-[#8B5CFF]/25 text-[#8B5CFF]'
              : 'border-white/15 text-[#B8B8B8] hover:border-[#8B5CFF]/60 hover:text-[#8B5CFF]'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setSearchScope((s) => (s === 'screens' ? 'web' : 'screens'))}
          aria-label={`Search scope: ${searchScope}. Tap to switch.`}
          title="Tap to switch search scope"
          className="shrink-0 rounded border border-white/15 px-1.5 py-0.5 font-mono text-[9px] tracking-widest text-[#B8B8B8] hover:border-[#00B7FF]/60 hover:text-white"
        >
          {searchScope === 'web' ? 'WEB' : 'SCREENS'}
        </button>
      </div>
      {voiceState === 'unavailable' && (
        <div className="absolute left-0 right-0 top-full z-40 mt-2 rounded-xl border border-white/15 bg-[#101010] px-3 py-2 text-[11px] text-[#B8B8B8] shadow-2xl">
          Voice input is not available in this browser — STAR cannot hear you here.
          <button
            type="button"
            onClick={() => setVoiceState('idle')}
            className="ml-2 font-semibold text-white"
          >
            OK
          </button>
        </div>
      )}
      {searchFocus && searchQuery.trim() && searchScope === 'screens' && (
        <div className="absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden rounded-xl border border-white/15 bg-[#101010] shadow-2xl">
          {searchResults.length > 0 || workspaceResults.length > 0 ? (
            <>
              {searchResults.map((w) => (
                <button
                  key={w.id}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    selectSearchResult(w.id);
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-white hover:bg-[#202020]"
                >
                  <span
                    className="flex h-4 w-4 shrink-0 items-center justify-center [&>svg]:h-4 [&>svg]:w-4"
                    style={{ color: w.accent }}
                  >
                    {w.icon}
                  </span>
                  <span className="whitespace-nowrap">{w.label}</span>
                </button>
              ))}
              {workspaceResults.map((w) => (
                <button
                  key={`ws-${w.id}`}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    selectWorkspaceResult(w.id);
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-white hover:bg-[#202020]"
                >
                  <LayoutGrid className="h-4 w-4 shrink-0 text-[#8B5CFF]" />
                  <span className="whitespace-nowrap">{w.title}</span>
                  <span className="ml-auto font-mono text-[9px] text-[#B8B8B8]">WORKSPACE</span>
                </button>
              ))}
            </>
          ) : (
            <div className="px-3 py-2 text-xs text-[#B8B8B8]">
              No matching screens or workspaces in this scope.
            </div>
          )}
          <div className="border-t border-white/10 px-3 py-1.5 text-[10px] text-[#B8B8B8]">
            Scope: Screens. Tap the scope chip to search the web instead.
          </div>
        </div>
      )}
      {searchFocus && searchScope === 'web' && (
        <div className="absolute left-0 right-0 top-full z-40 mt-2 rounded-xl border border-white/15 bg-[#101010] px-3 py-2 text-[11px] text-[#B8B8B8] shadow-2xl">
          Press Enter — the page opens in a new browser tab (search runs through
          DuckDuckGo, no key, no account). The cockpit keeps a tab for it below the
          bar, so you can pin it like a browser.
        </div>
      )}
    </div>
  );
}
