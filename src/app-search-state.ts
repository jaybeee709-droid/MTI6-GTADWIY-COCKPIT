// Split from src/App.tsx (v265) — move-only refactor, no behaviour change.
// The public API is unchanged: see src/App.tsx (barrel).
import { useEffect, useMemo, useState, type Dispatch, type SetStateAction } from 'react';
import { CRYPTO_WORKSPACES } from './crypto-workspaces-data';
import { createBotResearchRequest, loadBotResearch, parseSearchOrigin, saveBotResearch } from './bot-research';
import { ViewMode, WorldId, WorldDef, WebTab, AmountPanel, MAX_WEB_TABS, webSearchUrl, sortWebTabs, loadWebTabs, loadDisplayCurrency, WORLDS } from './app-types';
import type { DeepSearchResult, SearchHit } from './global-search';

export function useAppSearch(args: {
  setActiveWorld: Dispatch<SetStateAction<WorldId>>;
  setViewMode: Dispatch<SetStateAction<ViewMode>>;
  visibleWorlds: WorldDef[];
  sendStar: (raw: string) => void;
  setStarOrbOpen: Dispatch<SetStateAction<boolean>>;
}) {
  const { setActiveWorld, setViewMode, visibleWorlds, sendStar, setStarOrbOpen } = args;
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchFocus, setSearchFocus] = useState<boolean>(false);
  const [phoneSearchOpen, setPhoneSearchOpen] = useState<boolean>(false);

  // Owner revision (2026-11-23): the search bar is also a web browser
  // (scope toggle SCREENS / WEB, kept tabs with pinning), the mic talks
  // to STAR, and the amount is a currency selector with pinning.
  const [searchScope, setSearchScope] = useState<'screens' | 'web'>('screens');
  const [webTabs, setWebTabs] = useState<WebTab[]>(loadWebTabs);
  const [pinnedCurrency, setPinnedCurrency] = useState<string>(loadDisplayCurrency);
  const [amountPanel, setAmountPanel] = useState<AmountPanel>(null);
  const [voiceState, setVoiceState] = useState<'idle' | 'listening' | 'unavailable'>('idle');

  useEffect(() => {
    try {
      localStorage.setItem('mti6-web-tabs-v1', JSON.stringify(webTabs));
    } catch {
      /* storage unavailable — tabs simply do not persist */
    }
  }, [webTabs]);

  useEffect(() => {
    try {
      localStorage.setItem('mti6-display-currency-v1', pinnedCurrency);
    } catch {
      /* storage unavailable — the pin simply does not persist */
    }
  }, [pinnedCurrency]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return WORLDS.filter((w) => w.label.toLowerCase().includes(q)).slice(0, 8);
  }, [searchQuery]);

  const selectSearchResult = (id: WorldId) => {
    if (!visibleWorlds.some((w) => w.id === id)) setViewMode('All');
    setActiveWorld(id);
    setSearchQuery('');
    setSearchFocus(false);
    setPhoneSearchOpen(false);
  };

  // Workspace tap-through (v149, CW-0 Gap 12): the screens scope also
  // searches the 58 registry workspaces by title; choosing one lands
  // on the Crypto Workspaces screen with that row expanded.
  const [workspaceFocus, setWorkspaceFocus] = useState<string | null>(null);
  const workspaceResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return CRYPTO_WORKSPACES.filter((w) => w.title.toLowerCase().includes(q)).slice(0, 5);
  }, [searchQuery]);

  const selectWorkspaceResult = (workspaceId: string) => {
    if (!visibleWorlds.some((w) => w.id === 'crypto-workspaces')) setViewMode('All');
    setActiveWorld('crypto-workspaces');
    setWorkspaceFocus(workspaceId);
    setSearchQuery('');
    setSearchFocus(false);
    setPhoneSearchOpen(false);
  };

  // Lane K (2026-12-14): deep search across every cockpit record
  // set — screens, DEX58, encyclopedia 2,784, Angels 7, Tribes 12,
  // Earnings seams/categories, API panel. Hits carry provenance +
  // recorded truth state; selecting one lands on its screen (with
  // workspace focus where the record has a row). The web leg stays
  // the separate labelled exit (openWebTab), never blended in.
  // Lane 30 (2026-12-15) lazy perf: deep search reads the
  // 2,784-record encyclopedia index, which statically pulled it
  // into the precached entry. The search module now loads as a
  // lazy world-* chunk on the first non-empty query (runtime-
  // cached after first visit). Until it lands the field shows an
  // honest loading state — never NO_DATA for records not yet
  // searched, and indexed counts are only shown from the loaded
  // module's own result.
  const [deepModule, setDeepModule] = useState<typeof import('./global-search') | null>(null);
  const [deepLoadFailed, setDeepLoadFailed] = useState<boolean>(false);
  useEffect(() => {
    if (!searchQuery.trim() || deepModule) return;
    let live = true;
    import('./global-search')
      .then((m) => { if (live) { setDeepModule(m); setDeepLoadFailed(false); } })
      .catch(() => { if (live) setDeepLoadFailed(true); });
    return () => { live = false; };
  }, [searchQuery, deepModule]);
  const deepLoading = !!searchQuery.trim() && !deepModule && !deepLoadFailed;
  const deepResults: DeepSearchResult = useMemo(
    () =>
      deepModule
        ? deepModule.deepSearch(searchQuery, WORLDS.map((w) => ({ id: w.id, label: w.label, accent: w.accent })))
        : {
            query: searchQuery,
            groups: [],
            totalHits: 0,
            indexed: { screen: 0, workspace: 0, encyclopedia: 0, angel: 0, tribe: 0, earnings: 0, api: 0 },
            // Not EMPTY_QUERY / NO_DATA: the index has not been
            // searched and the zero denominators claim nothing.
            state: 'INDEX_NOT_LOADED' as const,
          },
    [deepModule, searchQuery],
  );
  const deepFlat = useMemo(
    () => (deepModule ? deepModule.flattenHits(deepResults) : []),
    [deepModule, deepResults],
  );
  const [deepCursor, setDeepCursor] = useState<number>(0);
  const [deepDetail, setDeepDetail] = useState<SearchHit | null>(null);
  useEffect(() => { setDeepCursor(0); setDeepDetail(null); }, [searchQuery]);
  // Honest state copy from the lazy module itself (denominators
  // derived there, never literals in the field). Null until the
  // index loads — the field then claims no denominator at all.
  const deepStateCopy = useMemo(
    () => (deepModule ? deepModule.describeSearchState(deepResults) : null),
    [deepModule, deepResults],
  );
  // Named fallback notice when a hit's recorded target is not a
  // known world (web parity with mobile CommandBar) — never a
  // silent cast of an unknown string into the shell.
  const [searchNotice, setSearchNotice] = useState<string | null>(null);

  const selectDeepResult = (hit: SearchHit) => {
    const resolved = deepModule
      ? deepModule.resolveSearchTarget(hit.targetWorld, WORLDS.map((w) => w.id))
      : { world: 'globe', known: false, notice: 'Record index not loaded — showing World Globe instead.' };
    const world = resolved.world as WorldId;
    if (!visibleWorlds.some((w) => w.id === world)) setViewMode('All');
    setActiveWorld(world);
    if (hit.focusId && resolved.known) setWorkspaceFocus(hit.focusId);
    setSearchNotice(resolved.notice);
    setSearchQuery('');
    setSearchFocus(false);
    setPhoneSearchOpen(false);
    setDeepDetail(null);
  };

  /** Web scope: a query becomes a manual web-leg search (provider
   *  seam: search-web-leg, keyless link-out), a typed
   *  address becomes the page itself. Either way the page opens in a
   *  real browser tab and the cockpit keeps a tab for it below the
   *  bar, ready to pin. */
  const openWebTab = (raw: string) => {
    const q = raw.trim();
    if (!q) return;
    // Universal Search Phase 2: `bot:` is the explicit BOT RESEARCH
    // opt-in — it plans a governed research request and lands on Bot
    // Operations. It never opens a web tab and a plain query never
    // becomes bot research. `onion:` stays blocked (Phase 4).
    const parsed = parseSearchOrigin(q);
    if (parsed.prefix === 'bot:' || parsed.blocked) {
      if (parsed.prefix === 'bot:' && parsed.query) {
        const { request } = createBotResearchRequest({ question: parsed.query, requestedBy: 'owner' });
        if (request) saveBotResearch([request, ...loadBotResearch()]);
      }
      if (!visibleWorlds.some((w) => w.id === 'bots')) setViewMode('All');
      setActiveWorld('bots');
      setSearchQuery('');
      setSearchFocus(false);
      setPhoneSearchOpen(false);
      return;
    }
    const looksLikeUrl =
      /^https?:\/\//i.test(q) || (!q.includes(' ') && /^[^\s]+\.[a-z]{2,}/i.test(q));
    const kind: WebTab['kind'] = looksLikeUrl ? 'page' : 'search';
    const url = looksLikeUrl
      ? q.startsWith('http')
        ? q
        : `https://${q}`
      : webSearchUrl(q);
    const title = looksLikeUrl ? q.replace(/^https?:\/\//, '') : q;
    const tab: WebTab = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title,
      url,
      pinned: false,
      query: q,
      kind,
    };
    setWebTabs((prev) => {
      const next = [...prev, tab];
      while (next.length > MAX_WEB_TABS) {
        const idx = next.findIndex((t) => !t.pinned);
        if (idx === -1) {
          next.pop(); // all pinned: drop the new tab, never a pinned one
          break;
        }
        next.splice(idx, 1);
      }
      return sortWebTabs(next);
    });
    window.open(url, '_blank', 'noopener,noreferrer');
    setSearchQuery('');
    setSearchFocus(false);
    setPhoneSearchOpen(false);
  };

  const togglePinTab = (id: string) =>
    setWebTabs((prev) =>
      sortWebTabs(prev.map((t) => (t.id === id ? { ...t, pinned: !t.pinned } : t))),
    );

  /** Move a tab one step within its own group (pinned tabs move among
   *  pinned, unpinned among unpinned) so pinned-first order is never
   *  broken. The stored order is the strip order, so the move
   *  persists across reloads via the same localStorage record. */
  const moveWebTab = (id: string, dir: -1 | 1) =>
    setWebTabs((prev) => {
      const idx = prev.findIndex((t) => t.id === id);
      if (idx === -1) return prev;
      const swap = idx + dir;
      if (swap < 0 || swap >= prev.length) return prev;
      if (prev[swap].pinned !== prev[idx].pinned) return prev;
      const next = [...prev];
      [next[idx], next[swap]] = [next[swap], next[idx]];
      return next;
    });

  /** Re-open a tab. A search tab re-runs its stored query (the
   *  web-leg URL is rebuilt from the query — results live on the
   *  search page itself, never invented here); a page tab re-opens
   *  its stored address. */
  const reopenWebTab = (tab: WebTab) => {
    const url = tab.kind === 'search' && tab.query ? webSearchUrl(tab.query) : tab.url;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const closeWebTab = (id: string) =>
    setWebTabs((prev) => prev.filter((t) => t.id !== id));

  /** Mic: tap and talk to STAR. Uses the browser's speech recognition
   *  where it exists; where it does not, the bar says so honestly
   *  instead of pretending to listen. The transcript opens the STAR
   *  panel and is sent as a chat message — answered live when a
   *  provider is configured, or with a labelled demo reply when not. */
  const startVoice = () => {
    const w = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
      };
      webkitSpeechRecognition?: unknown;
    };
    const Ctor =
      w.SpeechRecognition ??
      (w.webkitSpeechRecognition as typeof w.SpeechRecognition | undefined);
    if (!Ctor) {
      setVoiceState('unavailable');
      return;
    }
    try {
      const rec = new Ctor();
      rec.lang = 'en-US';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      setVoiceState('listening');
      rec.onresult = (e) => {
        const text = e.results?.[0]?.[0]?.transcript ?? '';
        setVoiceState('idle');
        if (text) {
          setStarOrbOpen(true);
          sendStar(text);
        }
      };
      rec.onerror = () => setVoiceState('idle');
      rec.onend = () => setVoiceState('idle');
      rec.start();
    } catch {
      setVoiceState('unavailable');
    }
  };

  return { searchQuery, setSearchQuery, searchFocus, setSearchFocus, phoneSearchOpen, setPhoneSearchOpen, searchScope, setSearchScope, webTabs, pinnedCurrency, setPinnedCurrency, amountPanel, setAmountPanel, voiceState, setVoiceState, workspaceFocus, setWorkspaceFocus, searchResults, selectSearchResult, workspaceResults, selectWorkspaceResult, deepResults, deepFlat, deepLoading, deepLoadFailed, deepStateCopy, searchNotice, setSearchNotice, deepCursor, setDeepCursor, deepDetail, setDeepDetail, selectDeepResult, openWebTab, togglePinTab, moveWebTab, reopenWebTab, closeWebTab, startVoice };
}
