// Split from src/App.tsx (v265) — move-only refactor, no behaviour change.
// The public API is unchanged: see src/App.tsx (barrel).
// Lane K (2026-12-14): SCREENS scope became deep search — grouped
// result cards across screens, DEX58, encyclopedia, Angels, Tribes,
// Earnings and the API panel, each with provenance + recorded truth
// state, keyboard/touch navigation and a pop-up detail sheet. The
// web leg stays a separate labelled exit card, never blended in.
import { lazy, Suspense, useState } from 'react';
import { Globe, Info, Search, Sparkles, Star, X } from 'lucide-react';
// Lane2 Dec19: STAR full-screen search + Browser Extensions,
// lazy so the entry bundle stays within ceiling.
const StarSearchOverlay = lazy(() => import('./StarSearchOverlay'));
import { MTI6_TOPBAR } from './tokens';
import { type AppState } from './app-core';
import { type SearchHit } from './global-search';
import { WEB_SEARCH_LEG } from './search-web-leg';

function TruthChip({ hit }: { hit: SearchHit }) {
  const amber = ['UNVERIFIED', 'NOT_CONNECTED', 'GATED'].includes(hit.truthState);
  return (
    <span
      className="shrink-0 rounded border px-1.5 py-0.5 font-mono text-[10px] tracking-widest"
      style={{
        color: amber ? '#FFB020' : '#C8CFD8',
        borderColor: amber ? 'rgba(255,176,32,0.45)' : 'rgba(255,255,255,0.18)',
      }}
    >
      {hit.truthState}
    </span>
  );
}

export function SearchField({ app }: { app: AppState }) {
  const {
    deepCursor, deepDetail, deepFlat, deepLoadFailed, deepLoading, deepResults, deepStateCopy, openWebTab, searchFocus,
    searchNotice, searchQuery, searchScope, selectDeepResult, setDeepCursor, setDeepDetail,
    setSearchFocus, setSearchNotice, setSearchQuery, setSearchScope, setVoiceState, startVoice,
    voiceState,
  } = app;
  // SCREENS scope deep-searches recorded cockpit records (25 screens + registries); WEB opens a real browser tab. Mic talks to STAR.
  const [starOpen, setStarOpen] = useState(false);
  const showDeep = searchFocus && searchQuery.trim() && searchScope === 'screens';
  const indexedTotal = Object.values(deepResults.indexed).reduce((a, b) => a + b, 0);

  return (
    <div className="relative w-full">
      <div
        className="flex min-h-[44px] items-center gap-2 rounded-xl border px-3"
        style={{ backgroundColor: MTI6_TOPBAR.raised, borderColor: MTI6_TOPBAR.border }}
      >
        <button type="button" onClick={() => setStarOpen(true)} aria-label="Open STAR full-screen search" title="STAR search" className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg text-[#8B5CFF] hover:bg-[#8B5CFF]/15">
          <Star className="h-5 w-5" fill="currentColor" />
        </button>
        <Search className="h-4 w-4 shrink-0 text-[#B8B8B8]" />
        <input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => setSearchFocus(true)}
          onBlur={() => setTimeout(() => setSearchFocus(false), 150)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown' && showDeep) {
              e.preventDefault();
              setDeepCursor((c) => Math.min(c + 1, Math.max(deepFlat.length - 1, 0)));
            } else if (e.key === 'ArrowUp' && showDeep) {
              e.preventDefault();
              setDeepCursor((c) => Math.max(c - 1, 0));
            } else if (e.key === 'Enter') {
              if (searchScope === 'web') openWebTab(searchQuery);
              else if (deepFlat[deepCursor]) selectDeepResult(deepFlat[deepCursor]);
              else if (searchQuery.trim()) openWebTab(searchQuery);
            } else if (e.key === 'Escape') {
              if (deepDetail) setDeepDetail(null);
              else { setSearchQuery(''); setSearchFocus(false); }
            }
          }}
          placeholder={searchScope === 'web' ? 'Search the web or type an address…' : 'Search everything in the cockpit…'}
          aria-label={
            searchScope === 'web'
              ? 'Search the web — opens in a new browser tab'
              : deepResults.state === 'INDEX_NOT_LOADED'
                ? 'Deep search — cockpit record index not loaded yet: screens, DEX58, encyclopedia, Angels, Tribes, Earnings, API panel'
                : `Deep search — ${indexedTotal.toLocaleString()} cockpit records: screens, DEX58, encyclopedia, Angels, Tribes, Earnings, API panel`
          }
          className="w-full min-w-0 bg-transparent text-sm text-white placeholder:text-[#B8B8B8]"
        />
        <button
          type="button"
          onClick={startVoice}
          aria-label="Talk to STAR"
          title="Talk to STAR"
          className={`flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg border transition ${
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
          className="min-h-[44px] shrink-0 rounded border border-white/15 px-2 py-0.5 font-mono text-[10px] tracking-widest text-[#B8B8B8] hover:border-[#00B7FF]/60 hover:text-white"
        >
          {searchScope === 'web' ? 'WEB' : 'COCKPIT'}
        </button>
      </div>
      {voiceState === 'unavailable' && (
        <div className="absolute left-0 right-0 top-full z-40 mt-2 rounded-xl border border-white/15 bg-[#101010] px-3 py-2 text-[11px] text-[#B8B8B8] shadow-2xl">
          Voice input is not available in this browser — STAR cannot hear you here.
          <button
            type="button"
            onClick={() => setVoiceState('idle')}
            className="ml-2 min-h-[44px] px-2 font-semibold text-white"
          >
            OK
          </button>
        </div>
      )}
      {searchNotice && !showDeep && (
        <div className="absolute left-0 right-0 top-full z-40 mt-2 rounded-xl border border-amber-400/40 bg-[#101010] px-3 py-2 text-[11px] text-amber-200 shadow-2xl" role="status">
          {searchNotice}
          <button
            type="button"
            onClick={() => setSearchNotice(null)}
            className="ml-2 min-h-[44px] px-2 font-semibold text-white"
          >
            OK
          </button>
        </div>
      )}
      {showDeep && (
        <div className="absolute left-0 right-0 top-full z-40 mt-2 max-h-[70vh] overflow-y-auto rounded-2xl border border-white/15 bg-[#0A0F1E] shadow-2xl">
          {deepDetail ? (
            <div className="p-4">
              <div className="flex items-start gap-3">
                <span
                  className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border font-mono text-[10px] font-bold"
                  style={{ color: deepDetail.accent, borderColor: `${deepDetail.accent}66`, backgroundColor: `${deepDetail.accent}14` }}
                >
                  {deepDetail.kind.slice(0, 2).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-white">{deepDetail.title}</span>
                    <TruthChip hit={deepDetail} />
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#C8CFD8]">{deepDetail.subtitle}</p>
                  <p className="mt-2 font-mono text-[10px] tracking-wide text-[#8A94A6]">
                    {deepDetail.provenance} · match {deepDetail.matchBand} · record {deepDetail.id}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Close detail"
                  onMouseDown={(e) => { e.preventDefault(); setDeepDetail(null); }}
                  className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg border border-white/15 text-[#B8B8B8] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <button
                type="button"
                onMouseDown={(e) => { e.preventDefault(); selectDeepResult(deepDetail); }}
                className="mt-4 flex min-h-[44px] w-full items-center justify-center rounded-xl border text-sm font-semibold text-white"
                style={{ borderColor: `${deepDetail.accent}88`, backgroundColor: `${deepDetail.accent}1F` }}
              >
                Open in cockpit
              </button>
            </div>
          ) : deepLoading ? (
            <div className="px-4 py-6 text-center font-mono text-[10px] tracking-[0.2em] text-cyan-300/80">
              LOADING WORLD RECORDS…
            </div>
          ) : deepLoadFailed ? (
            <div className="px-4 py-6 text-center text-xs text-amber-300">
              Record index not loaded on this device yet and could not be fetched (offline?). Web scope still works.
            </div>
          ) : deepResults.state === 'RESULTS' ? (
            <>
              <div className="flex items-center justify-between px-3 pb-1 pt-3">
                <span className="font-mono text-[10px] tracking-[0.2em] text-[#8A94A6]">
                  {deepResults.totalHits.toLocaleString()} RECORDED MATCH{deepResults.totalHits === 1 ? '' : 'ES'}
                </span>
                <span className="font-mono text-[10px] tracking-[0.2em] text-[#8A94A6]">
                  {indexedTotal.toLocaleString()} RECORDS SEARCHED
                </span>
              </div>
              {deepResults.groups.map((group) => (
                <div key={group.kind} className="px-2 pb-2">
                  <div className="flex items-center gap-2 px-1 py-1.5">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: group.accent }} />
                    <span className="font-mono text-[10px] font-bold tracking-[0.2em]" style={{ color: group.accent }}>
                      {group.label.toUpperCase()}
                    </span>
                    <span className="font-mono text-[10px] text-[#8A94A6]">
                      {group.total}{group.total > group.hits.length ? ` · showing ${group.hits.length}` : ''}
                    </span>
                  </div>
                  {group.hits.map((hit) => {
                    const flatIdx = deepFlat.indexOf(hit);
                    const active = flatIdx === deepCursor;
                    return (
                      <div
                        key={hit.id}
                        className="flex items-stretch gap-1 rounded-xl"
                        style={active ? { backgroundColor: `${hit.accent}14`, boxShadow: `inset 0 0 0 1px ${hit.accent}55` } : undefined}
                      >
                        <button
                          type="button"
                          onMouseDown={(e) => { e.preventDefault(); selectDeepResult(hit); }}
                          onMouseEnter={() => setDeepCursor(flatIdx)}
                          className="flex min-h-[44px] min-w-0 flex-1 items-center gap-2.5 rounded-xl px-2 py-2 text-left"
                        >
                          <span
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border font-mono text-[10px] font-bold"
                            style={{ color: hit.accent, borderColor: `${hit.accent}55`, backgroundColor: `${hit.accent}10` }}
                          >
                            {hit.kind.slice(0, 2).toUpperCase()}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block min-w-0 truncate text-xs font-semibold text-white">{hit.title}</span>
                            <span className="block truncate text-[10px] text-[#8A94A6]">{hit.subtitle}</span>
                          </span>
                          <TruthChip hit={hit} />
                        </button>
                        <button
                          type="button"
                          aria-label={`Detail for ${hit.title}`}
                          onMouseDown={(e) => { e.preventDefault(); setDeepDetail(hit); }}
                          className="flex min-w-[44px] shrink-0 items-center justify-center rounded-xl text-[#8A94A6] hover:text-white"
                        >
                          <Info className="h-4 w-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              ))}
            </>
          ) : (
            <div className="px-4 py-3 text-xs leading-relaxed text-[#C8CFD8]">
              {deepStateCopy
                ? `${deepStateCopy.headline} for “${searchQuery.trim()}”. ${deepStateCopy.detail} Try the web leg below.`
                : `No recorded cockpit match for “${searchQuery.trim()}”. Nothing invented — try the web leg below.`}
            </div>
          )}
          {!deepDetail && (
            <button
              type="button"
              onMouseDown={(e) => { e.preventDefault(); openWebTab(searchQuery); }}
              className="flex min-h-[44px] w-full items-center gap-2.5 border-t border-white/10 px-4 py-2.5 text-left text-xs text-[#C8CFD8] hover:bg-white/5"
            >
              <Globe className="h-4 w-4 shrink-0 text-[#00B7FF]" />
              <span className="min-w-0 flex-1 truncate">
                Search the web for “{searchQuery.trim()}”
              </span>
              <span className="shrink-0 font-mono text-[10px] tracking-widest text-[#8A94A6]">
                {WEB_SEARCH_LEG.providerLabel.toUpperCase()} · NEW TAB
              </span>
            </button>
          )}
        </div>
      )}
      {searchFocus && searchScope === 'web' && (
        <div className="absolute left-0 right-0 top-full z-40 mt-2 rounded-xl border border-white/15 bg-[#101010] px-3 py-2 text-[11px] text-[#B8B8B8] shadow-2xl">
          Press Enter — the page opens in a new browser tab (search runs through
          {' '}{WEB_SEARCH_LEG.providerLabel}, {WEB_SEARCH_LEG.note}). The cockpit keeps a tab for it below the
          bar, so you can pin it like a browser.
        </div>
      )}
      {starOpen && (
        <Suspense fallback={null}>
          <StarSearchOverlay app={app} open={starOpen} onClose={() => setStarOpen(false)} />
        </Suspense>
      )}
    </div>
  );
}
