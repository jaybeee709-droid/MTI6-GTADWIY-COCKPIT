// Split from src/App.tsx (v265) — move-only refactor, no behaviour change.
// The public API is unchanged: see src/App.tsx (barrel).
import { SPACE_BG } from './space-bg';
import { lazy, Suspense, useEffect, useState } from 'react';
const BrowserCommandCenter = lazy(() => import('./BrowserCommandCenter').then((m) => ({ default: m.BrowserCommandCenter })));
const ToolboxPanel = lazy(() => import('./ToolboxPanel').then((m) => ({ default: m.ToolboxPanel })));
const PaperStandingsPanel = lazy(() => import('./PaperStandingsPanel').then((m) => ({ default: m.PaperStandingsPanel })));
const StrategyBox = lazy(() => import('./StrategyBox').then((m) => ({ default: m.StrategyBox })));
const BotPracticePanel = lazy(() => import('./BotPracticePanel').then((m) => ({ default: m.BotPracticePanel })));
const CloudOperations = lazy(() => import('./CloudOperations').then((m) => ({ default: m.CloudOperations })));
const StarAssistOverlay = lazy(() => import('./StarAssistOverlay').then((m) => ({ default: m.StarAssistOverlay })));
const LandmarkWindows = lazy(() => import('./LandmarkWindows').then((m) => ({ default: m.LandmarkWindows })));
const DesignSettingsPanel = lazy(() => import('./DesignSettingsPanel').then((m) => ({ default: m.DesignSettingsPanel })));
const AssistantAppPanel = lazy(() => import('./AssistantAppPanel').then((m) => ({ default: m.AssistantAppPanel })));
const LiveFeedsPanel = lazy(() => import('./LiveFeedsPanel').then((m) => ({ default: m.LiveFeedsPanel })));
const UniversalCatalogPanel = lazy(() => import('./UniversalCatalogPanel').then((m) => ({ default: m.UniversalCatalogPanel })));
const StartMenu = lazy(() => import('./StartMenu').then((m) => ({ default: m.StartMenu })));
const LogoSplash = lazy(() => import('./LogoSplash').then((m) => ({ default: m.LogoSplash })));
// Wave2-g perf: NetlifyPanel renders only for ?panel=netlify — lazy
// chunk (world-* naming, runtime-cached) instead of entry-static.
const NetlifyPanel = lazy(() => import('./worlds/NetlifyPanel').then((m) => ({ default: m.NetlifyPanel })));
const OneMapOverlay = lazy(() => import('./worlds/OneMapOverlay').then((m) => ({ default: m.OneMapOverlay })));
import { PinnedPanels } from './worlds/PinnedPanels';
import { useAppShellState } from './app-shell-state';
import { useStarChat } from './app-star';
import { useAppSearch } from './app-search-state';
import { WorldContent } from './app-worlds';
import { AppTopBar } from './app-topbar';
import { WebTabStrip, FloatingWindows } from './app-strips';
import { NetlifyOverlay, WalletSlideOver } from './app-overlays';
import { StarOrb } from './app-star-orb';
import { BigScreenPopout, OwnerLockScreen } from './app-popouts';

export type AppState = ReturnType<typeof useAppShellState> &
  ReturnType<typeof useStarChat> &
  ReturnType<typeof useAppSearch>;

/* Entry loading (owner Jan 1 2027 white screen after email sign-in):
 * StartMenu/LogoSplash are lazy chunks; the old bare bg-[#050505]
 * fallback is remapped to cream by Eye Comfort day, so a slow/dead
 * chunk read as a blank white screen with no way out. Inline dark
 * styles (never remapped), plain words, and after 8s one-tap
 * Reload / Clear old copy & reload. Saved data never touched. */
export function EntryLoading({ label }: { label: string }) {
  const [stuck, setStuck] = useState(false);
  useEffect(() => { const t = setTimeout(() => setStuck(true), 8000); return () => clearTimeout(t); }, []);
  const btn = { minHeight: 68, width: 'min(92vw,420px)', fontSize: 21, fontWeight: 800, borderRadius: 16,
    border: '3px solid #00B7FF', background: '#101010', color: '#fff', cursor: 'pointer' } as const;
  const clearOld = () => {
    const done = () => window.location.reload();
    const jobs: Promise<unknown>[] = [];
    try {
      if ('serviceWorker' in navigator) jobs.push(navigator.serviceWorker.getRegistrations().then((rs) => Promise.all(rs.map((r) => r.unregister()))));
      if (window.caches) jobs.push(caches.keys().then((ks) => Promise.all(ks.map((k) => caches.delete(k)))));
    } catch { /* reload anyway */ }
    Promise.all(jobs).then(done, done);
    window.setTimeout(done, 4000);
  };
  return (
    <main role="status" aria-label={label} style={{ minHeight: '100dvh', background: '#050505', color: '#fff',
      display: 'grid', placeItems: 'center', textAlign: 'center', padding: 24 }}>
      <div style={{ display: 'grid', gap: 16, justifyItems: 'center' }}>
        <div style={{ fontSize: 34, fontWeight: 900, color: '#00B7FF' }}>MTI6</div>
        <p style={{ fontSize: 20, margin: 0 }}>{stuck ? 'This is taking too long — usually an old saved copy after an update. Your saved data is safe.' : label}</p>
        {stuck && <>
          <button type="button" style={btn} onClick={() => window.location.reload()}>Reload MTI6</button>
          <button type="button" style={btn} onClick={clearOld}>Clear old copy &amp; reload</button>
        </>}
      </div>
    </main>
  );
}

export function App() {
  const shell = useAppShellState();
  const star = useStarChat({ setStarOrbOpen: shell.setStarOrbOpen, onCryptoRoute: () => shell.setActiveWorld('globe') });
  const search = useAppSearch({
    setActiveWorld: shell.setActiveWorld,
    setViewMode: shell.setViewMode,
    visibleWorlds: shell.visibleWorlds,
    sendStar: star.sendStar,
    setStarOrbOpen: shell.setStarOrbOpen,
  });
  const app: AppState = { ...shell, ...star, ...search };
  const [browserCcOpen, setBrowserCcOpen] = useState(false);
  const [toolboxOpen, setToolboxOpen] = useState(false);
  const [paperOpen, setPaperOpen] = useState(false);
  const [strategyBoxOpen, setStrategyBoxOpen] = useState(false);
  const [practiceOpen, setPracticeOpen] = useState(false);
  const [cloudOpsOpen, setCloudOpsOpen] = useState(false);
  const [starAssistOpen, setStarAssistOpen] = useState(false);
  const [designOpen, setDesignOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [liveFeedsOpen, setLiveFeedsOpen] = useState(false);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [oneMap, setOneMap] = useState<null | 'selector' | 'crypto' | 'gps'>(null);
  useEffect(() => { if (app.lockState === 'locked' || app.lockState === 'checking') {
    void import('./StartMenu').catch(() => {}); void import('./LogoSplash').catch(() => {}); } }, [app.lockState]);
  useEffect(() => { const h = (e: Event) => setOneMap(((e as CustomEvent).detail === 'gps' ? 'gps' : 'selector') as typeof oneMap);
    window.addEventListener('mti6:open-onemap', h); return () => window.removeEventListener('mti6:open-onemap', h); }, []);
  const [entered, setEntered] = useState(() => { try { return sessionStorage.getItem('mti6_entered') === '1'; } catch { return false; } });
  // Big logo screen (owner Dec 26): after signing in, before the
  // platform. logoGate arms on every fresh unlock; a not-yet-entered
  // session arms it too (below). A plain reload while already entered
  // and still unlocked does not replay it. Tap / key / 7s enters.
  const [logoGate, setLogoGate] = useState(false);
  const [logoDone, setLogoDone] = useState(false);
  // The lock gate / particle layer / viewport below were written against
  // App-scope locals in the original; here those names live on `app`.
  const { activeWorld, lockState, lockUnreachable, mood, particleCount, setLockState } = app;
  // v248 part 1 — owner lock gate. While the lock state is being
  // checked, show a bare loading screen (never the app shell); while
  // locked, the lock screen is the whole app. 'not-set-up' and
  // 'unlocked' fall through and the app opens as today. The gate
  // sits before the ?panel= pop-outs too: no window of the app runs
  // without both checks once the lock is configured.
  if (lockState === 'checking') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#050505] text-white">
        <p role="status" aria-live="polite" className="font-mono text-xs text-[#B8B8B8]">Checking the owner lock…</p>
      </div>
    );
  }
  if (lockState === 'locked') {
    return (
      <OwnerLockScreen
        unreachable={lockUnreachable}
        onUnlocked={() => { setLockState('unlocked'); setLogoDone(false); setLogoGate(true); }}
      />
    );
  }

  // v247 — ?panel= contract (pinning system): a pop-out window loads
  // the app with ?panel=<id> and renders just that panel alone.
  // 'netlify' renders the Netlify panel; 'big-screen' renders the Bot
  // Theater (display copy — live run state lives in the main window).
  // Unknown ids render an honest message, never a guessed panel.
  const panelParam =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('panel')
      : null;
  // Entry order (owner Dec 26; lane 20 audit 2026-12-27):
  // Google/password (owner lock above) -> PIN/start menu ->
  // big logo ~7s tap-skip -> app. The logo must NOT precede
  // the PIN: a not-yet-entered session goes to StartMenu first
  // (its enter() shows LogoSplash after PIN/bypass). Only an
  // already-entered session fresh-unlocking (PIN already done
  // this session) shows the logo gate directly here.
  // ?panel= pop-outs never see it; logo shows once per entry.
  if (!panelParam && !logoDone && logoGate && entered) {
    return (<Suspense fallback={<EntryLoading label="Opening MTI6…" />}>
      <LogoSplash onDone={() => setLogoDone(true)} />
    </Suspense>);
  }
  if (!entered && !panelParam) {
    return (<Suspense fallback={<EntryLoading label="Opening your start screen…" />}>
      <StartMenu onEnter={() => { try { sessionStorage.setItem('mti6_entered', '1'); } catch {} shell.setActiveWorld('globe'); setEntered(true); }} />
    </Suspense>);
  }
  if (panelParam === 'netlify') {
    return (
      <div className="min-h-screen bg-[#050505] p-4 text-white">
        <Suspense fallback={<p role="status" className="font-mono text-xs text-[#B8B8B8]">LOADING PANEL…</p>}>
          <NetlifyPanel />
        </Suspense>
      </div>
    );
  }
  if (panelParam === 'big-screen') {
    return <BigScreenPopout />;
  }
  if (panelParam) {
    return (
      <div className="min-h-screen bg-[#050505] p-4 font-mono text-[12px] text-white">
        Unknown panel &ldquo;{panelParam}&rdquo; — panels available: netlify, big-screen.
      </div>
    );
  }

  return (
    <div
      className={`relative ${activeWorld === 'globe' ? 'h-dvh overflow-hidden' : 'min-h-screen'} text-white flex flex-col`}
      style={{ backgroundColor: 'var(--mti6-bg, #050505)', ...SPACE_BG }}
      data-mti6-mood={mood}
    >
      {/* v223 — particle layer: pure CSS dots, count from the
          effects level. Zero data behind them; disable in the Studio. */}
      {particleCount > 0 && (
        <div className="mti6-particles" aria-hidden="true">
          {Array.from({ length: particleCount }, (_, i) => (
            <span
              key={i}
              style={{
                left: `${(i * 37 + 11) % 100}%`,
                width: `${2 + (i % 3)}px`,
                height: `${2 + (i % 3)}px`,
                animationDuration: `${9 + (i % 5) * 3}s`,
                animationDelay: `${(i * 1.7) % 12}s`,
              }}
            />
          ))}
        </div>
      )}
      {/* Phase 2 Top Bar — REPLACES the Phase 1 dock (owner directive
          2026-11-23). One row, left to right: ☰ (the logo AND the menu
          control — one control, two jobs), the search bar (scope named
          in the UI: Screens), the black card glyph (opens Accounts
          Center), the asset amount (NO DATA — never $0.00; hidden on
          phone, never shrunk to fit), and the screens rail below the
          bar: horizontally scrollable, never wrapping, active screen
          centred. The rail keeps its own row at every tier — the
          directive moves it inline on ultra-wide only if all 25 screens
          fit; they do not fit a 1600px bar, so that condition is
          never met. */}
    <a href="#mti6-main" className="mti6-skip-link">Skip to main content</a>
    {/* Owner Dec 26: map covers the entire screen, everything sits
        on it. On globe home chrome floats over the full-screen map. */}
    <div className={activeWorld === 'globe' ? 'pointer-events-none absolute inset-x-0 top-0 z-30 [&>*]:pointer-events-auto' : undefined}>
    <AppTopBar app={app} />
    <WebTabStrip app={app} />
    {/* Browser Command Center (owner Dec 19): permanent pinned
        finance tabs. Pinning != connecting; NOT_CONNECTED. */}
    <div className="border-b border-white/10 bg-[#0b0b0b]/85 backdrop-blur" role="region" aria-label="Pinned finance tabs">
      <div className="mx-auto flex w-full max-w-[1600px] flex-nowrap items-center gap-2 overflow-x-auto px-4 py-1.5 [&>button]:shrink-0">
        <button type="button" onClick={() => setStarAssistOpen(true)} aria-haspopup="dialog"
          aria-label="STAR Assist: huge text, talk or type, read aloud"
          className="flex min-h-[64px] items-center gap-2 rounded-xl border-2 border-[#8B5CFF] bg-[#8B5CFF]/20 px-5 text-lg font-extrabold">★ STAR Assist</button>
        <button type="button" onClick={() => setAssistantOpen(true)} aria-expanded={assistantOpen} aria-haspopup="dialog"
          aria-label="STAR App: your assistant inside MTI6"
          className="flex min-h-[64px] items-center gap-2 rounded-xl border-2 border-[#8B5CFF] bg-[#8B5CFF]/25 px-5 text-lg font-extrabold">★ STAR App</button>
        <button type="button" onClick={() => setDesignOpen(true)} aria-expanded={designOpen} aria-haspopup="dialog"
          aria-label="Design Settings: change any colour, screens to bots"
          className="flex min-h-[56px] items-center gap-2 rounded-xl border border-[#D9A441]/70 bg-[#D9A441]/10 px-4 text-sm font-bold">🎨 Design</button>
        <button type="button" onClick={() => setLiveFeedsOpen(true)} aria-expanded={liveFeedsOpen} aria-haspopup="dialog"
          aria-label="Live Feeds: keyless public sources, no account, no key"
          className="flex min-h-[56px] items-center gap-2 rounded-xl border border-[#00B7FF]/70 bg-[#00B7FF]/15 px-4 text-sm font-bold">📡 Live Feeds</button>
        <button type="button" onClick={() => setCatalogOpen(true)} aria-expanded={catalogOpen} aria-haspopup="dialog"
          aria-label="Universal Catalog: wear jewels cars planes bikes watches hats phones sneakers land formal"
          className="flex min-h-[56px] items-center gap-2 rounded-xl border border-[#D9A441] bg-[#D9A441]/15 px-4 text-sm font-bold">🌐 Catalog</button>
        <button type="button" onClick={() => setBrowserCcOpen(true)} aria-expanded={browserCcOpen}
          className="flex min-h-[56px] items-center gap-2 rounded-xl border border-[#00B7FF]/60 bg-[#00B7FF]/10 px-4 text-sm font-bold">🌐 Browser</button>
        <button type="button" onClick={() => setToolboxOpen(true)} aria-expanded={toolboxOpen}
          className="flex min-h-[56px] items-center gap-2 rounded-xl border border-[#8B5CFF]/60 bg-[#8B5CFF]/10 px-4 text-sm font-bold">🧰 Toolbox</button>
        <button type="button" onClick={() => setCloudOpsOpen(true)} aria-expanded={cloudOpsOpen}
          className="flex min-h-[56px] items-center gap-2 rounded-xl border border-[#00B7FF]/60 bg-[#00B7FF]/10 px-4 text-sm font-bold">☁️ Cloud Ops <span className="font-mono text-[10px] text-[#FFB020]">NOT_READY</span></button>
        {[['Cash App', '#00D632'], ['PayPal', '#00B7FF'], ['Chime', '#32D74B']].map(([label, accent]) => (
          <button key={label} type="button" onClick={() => setBrowserCcOpen(true)}
            aria-label={`${label}, pinned, not connected`}
            className="flex min-h-[56px] items-center gap-2 rounded-xl border px-4 text-sm font-bold" style={{ borderColor: accent }}>
            📌 {label} <span className="font-mono text-[10px] text-[#FFB020]">NOT_CONNECTED</span>
          </button>
        ))}
        <button type="button" onClick={() => setPaperOpen(true)} aria-expanded={paperOpen}
          className="flex min-h-[56px] items-center gap-2 rounded-xl border border-[#D9A441]/70 bg-[#D9A441]/10 px-4 text-sm font-bold">🏆 Paper Standings</button>
        <button type="button" onClick={() => setPracticeOpen(true)} aria-expanded={practiceOpen}
          className="flex min-h-[56px] items-center gap-2 rounded-xl border border-[#32D74B]/60 bg-[#32D74B]/10 px-4 text-sm font-bold">🥋 Bot Practice</button>
        <button type="button" onClick={() => setStrategyBoxOpen(!strategyBoxOpen)} aria-expanded={strategyBoxOpen}
          aria-label="Strategy Box, paper playbooks"
          className="flex min-h-[56px] items-center gap-2 rounded-xl border border-[#D9A441]/60 bg-[#D9A441]/10 px-4 text-sm font-bold">🧰 Strategy Box</button>
      </div>
    </div>
    </div>
    {paperOpen && (
      <Suspense fallback={<p role="status" className="p-4 font-mono text-xs text-[#B8B8B8]">LOADING PAPER STANDINGS…</p>}>
        <PaperStandingsPanel onClose={() => setPaperOpen(false)} />
      </Suspense>
    )}
    {cloudOpsOpen && (
      <Suspense fallback={<p role="status" className="p-4 font-mono text-xs text-[#B8B8B8]">LOADING CLOUD OPS…</p>}>
        <CloudOperations onClose={() => setCloudOpsOpen(false)} />
      </Suspense>
    )}
    {browserCcOpen && (
      <Suspense fallback={<p role="status" className="p-4 font-mono text-xs text-[#B8B8B8]">LOADING BROWSER…</p>}>
        <BrowserCommandCenter onClose={() => setBrowserCcOpen(false)} onStar={() => { setBrowserCcOpen(false); shell.setStarOrbOpen(true); }} />
      </Suspense>
    )}
    {toolboxOpen && (
      <Suspense fallback={<p role="status" className="p-4 font-mono text-xs text-[#B8B8B8]">LOADING TOOLBOX…</p>}>
        <ToolboxPanel onClose={() => setToolboxOpen(false)} />
      </Suspense>
    )}
    {practiceOpen && (
      <Suspense fallback={<p role="status" className="p-4 font-mono text-xs text-[#B8B8B8]">LOADING BOT PRACTICE…</p>}>
        <BotPracticePanel onClose={() => setPracticeOpen(false)} />
      </Suspense>
    )}
    {strategyBoxOpen && (
      <Suspense fallback={<p role="status" className="p-4 font-mono text-xs text-[#B8B8B8]">LOADING STRATEGY BOX…</p>}>
        <StrategyBox onClose={() => setStrategyBoxOpen(false)} onStar={() => { setStrategyBoxOpen(false); shell.setStarOrbOpen(true); }} />
      </Suspense>
    )}
    {designOpen && (
      <Suspense fallback={<p role="status" className="p-4 font-mono text-xs text-[#B8B8B8]">LOADING DESIGN SETTINGS…</p>}>
        <DesignSettingsPanel onClose={() => setDesignOpen(false)} />
      </Suspense>
    )}
    {liveFeedsOpen && (
      <Suspense fallback={<p role="status" className="p-4 font-mono text-xs text-[#B8B8B8]">FETCHING LIVE FEEDS…</p>}>
        <LiveFeedsPanel onClose={() => setLiveFeedsOpen(false)} />
      </Suspense>
    )}
    {catalogOpen && (
      <Suspense fallback={<p role="status" className="p-4 font-mono text-xs text-[#B8B8B8]">LOADING CATALOG…</p>}>
        <UniversalCatalogPanel onClose={() => setCatalogOpen(false)} />
      </Suspense>
    )}
    {assistantOpen && (
      <Suspense fallback={<p role="status" className="p-4 font-mono text-xs text-[#B8B8B8]">STAR IS COMING…</p>}>
        <AssistantAppPanel onClose={() => setAssistantOpen(false)} onDesign={() => { setAssistantOpen(false); setDesignOpen(true); }} />
      </Suspense>
    )}
      {/* Main World Viewport */}
      <main id="mti6-main" tabIndex={-1} aria-label={`${activeWorld} world`} className={activeWorld === 'globe' ? 'absolute inset-0 z-0 w-full max-w-none p-0' : 'mx-auto w-full max-w-[1600px] flex-1 p-4 pb-24 md:p-6 md:pb-24'}>
        <WorldContent app={app} id={activeWorld} />
      </main>
    <Suspense fallback={null}><LandmarkWindows /></Suspense>
    <FloatingWindows app={app} />
      {/* Pinned panels layer (v247) — mounted once at the app root;
          renders open pinned panels whose source screen is not mounted. */}
      <PinnedPanels />
    <NetlifyOverlay app={app} />
    <WalletSlideOver app={app} />
    {starAssistOpen && (
      <Suspense fallback={<p role="status" className="fixed inset-0 z-[80] flex items-center justify-center bg-black text-2xl font-bold">STAR is coming…</p>}>
        <StarAssistOverlay onClose={() => setStarAssistOpen(false)}
          sendStar={(t) => { star.sendStar(t); }} />
      </Suspense>
    )}
    {activeWorld === 'gtadwiy' /* owner Dec 26: MAPS/GPS ON the map edge in Free-Roam/Drone, never screen top-right */ && (
      <div className="fixed right-2 top-[21rem] z-[60] flex flex-col gap-2" role="group" aria-label="One Map toggle">
        <button type="button" onClick={() => setOneMap('selector')} aria-haspopup="dialog"
          aria-label="MAPS: switch map view — World, DEX and CEX, Markets, Earnings, Free-Roam, Drone. One tap, same place"
          className="flex min-h-[64px] min-w-[64px] items-center justify-center gap-1 rounded-2xl border-2 border-cyan-300 bg-black/85 px-3 text-base font-extrabold text-cyan-100">🗺️ MAPS</button>
        <button type="button" onClick={() => setOneMap('gps')} aria-haspopup="dialog"
          aria-label="GPS: guide and navigate to places — pins, arrows, categories: residents, businesses, exchanges, earning, all"
          className="flex min-h-[64px] min-w-[64px] items-center justify-center gap-1 rounded-2xl border-2 border-[#32D74B] bg-black/85 px-3 text-base font-extrabold text-green-100">🧭 GPS</button>
      </div>
    )}
    {oneMap && (
      <Suspense fallback={<p role="status" className="fixed inset-0 z-[90] flex items-center justify-center bg-black text-2xl font-bold">ONE MAP…</p>}>
        <OneMapOverlay initial={oneMap} onClose={() => setOneMap(null)}
          onNavigate={(id) => shell.setActiveWorld(id as typeof activeWorld)} />
      </Suspense>
    )}
    <StarOrb app={app} />
    </div>
  );
}

export default App;
