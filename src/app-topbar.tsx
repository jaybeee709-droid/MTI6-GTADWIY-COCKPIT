// Split from src/App.tsx (v265) — move-only refactor, no behaviour change.
// The public API is unchanged: see src/App.tsx (barrel).
import React, { Suspense, useEffect, useRef } from 'react';
import { Activity, CreditCard, Search } from 'lucide-react';
import { TopBarClock, TopBarWeather } from './TopBarWidgets';
import { MTI6_RAIL, MTI6_TOPBAR, MTI6_WORLD_OS } from './tokens';
import { MoneyBoxMenu } from './MoneyBoxMenu';
import { PinnedList } from './worlds/PinnedPanels';
import { ViewMode, ExecutionMode, WORLDS, MENU_WORLD_IDS, MENU_DESC } from './app-types';
import { type AppState } from './app-core';
import { WORLD_ENGINE_STATS } from './world-engine-data';
import { SearchField } from './app-search-field';
// Sidebar PAPER scoreboard (Daniel 2026-12-19): lazy so the entry
// bundle stays inside budget; only fetched when the drawer opens.
const SidebarScoreboard = React.lazy(() => import('./SidebarScoreboard')
  .then((m) => ({ default: m.SidebarScoreboard })));

export function AppTopBar({ app }: { app: AppState }) {
  const { activeRailBtnRef, activeWorld, executionMode, menuOpen, openFloatingWindow, phoneSearchOpen, pinnedCurrency, selectFromMenu, setAccountsOpen, setActiveWorld, setExecutionMode, setMenuOpen, setNetlifyOpen, setPhoneSearchOpen, setPinnedCurrency, setViewMode, starConfigured, viewMode, visibleWorlds } = app;
  // Drawer a11y (Track 7): a closed drawer must leave the tab order
  // (inert), Esc closes, focus lands on Close when opened and
  // returns to the MTI6 logo button when closed.
  const logoRef = useRef<HTMLButtonElement | null>(null);
  const menuCloseRef = useRef<HTMLButtonElement | null>(null);
  const drawerRef = useRef<HTMLElement | null>(null);
  const menuWasOpen = useRef(false);
  useEffect(() => {
    const drawer = drawerRef.current as (HTMLElement & { inert?: boolean }) | null;
    if (drawer) drawer.inert = !menuOpen;
    if (menuOpen) {
      menuWasOpen.current = true;
      menuCloseRef.current?.focus();
      const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOpen(false); };
      document.addEventListener('keydown', onKey);
      return () => document.removeEventListener('keydown', onKey);
    }
    if (menuWasOpen.current) {
      menuWasOpen.current = false;
      logoRef.current?.focus();
    }
  }, [menuOpen, setMenuOpen]);
  return (
      <header
        className="sticky top-0 z-30 border-b"
        style={{ backgroundColor: MTI6_TOPBAR.surface, borderColor: MTI6_TOPBAR.border }}
      >
        <div className="mx-auto flex min-h-[60px] w-full max-w-[1600px] items-center gap-1.5 px-2 min-[420px]:gap-2 sm:px-4 md:min-h-[64px] md:gap-3">
          {/* 1 — the MTI6 LOGO is the menu control (owner spec
              2026-11-24: click the logo, not a 3-bar button.
              2026-12-13: the mark is the shared electric-blue
              wireframe globe — lat/long grid, glowing nodes,
              swivel rings, realistic continent outlines, small
              MTI6 GTADWIY at the centre — same as icons/icon.svg;
              the Crypto Globe is this same logo) */}
          <button
            ref={logoRef}
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="MTI6 menu"
            aria-expanded={menuOpen}
            aria-haspopup="dialog"
            aria-controls="mti6-platform-menu"
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-2 rounded-xl border border-[#00B7FF]/35 bg-[#00B7FF]/10 px-2 md:px-2.5"
          >
            {/* MTI6 writing lives in the CENTRE of the globe
                mark itself (Daniel 2026-12-13) — no separate
                top-left wordmark beside it. */}
            <img src="./logo-512.webp" alt="" width={48} height={48} className="h-11 w-11 shrink-0 rounded-full md:h-12 md:w-12" draggable={false} />
          </button>

          {/* 1b — world clock + weather (owner spec 2026-11-24):
              the time flips down the world time zones; the
              weather flips down home detail + world cities */}
          <div className="hidden min-[420px]:block"><TopBarClock /></div>
          {/* Weather yields first on narrow phones so the rail keeps room */}
          <div className="hidden min-[420px]:block"><TopBarWeather /></div>

          {/* 2 — search: inline from tablet up; icon + sheet on phone */}
          <div className="hidden min-w-0 max-w-md flex-1 md:block"><SearchField app={app} /></div>
          <button
            onClick={() => setPhoneSearchOpen((v) => !v)}
            aria-label="Search screens"
            aria-expanded={phoneSearchOpen}
            aria-controls="mti6-phone-search"
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#151515] text-[#B8B8B8] md:hidden"
          >
            <Search className="h-4 w-4" />
          </button>

          {/* 3 — black card glyph → the Wallet (currencies held +
              transactions; Accounts Center rails below them) */}
          <button
            onClick={() => setAccountsOpen(true)}
            aria-label="Wallet"
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg border md:w-12"
            style={{
              backgroundColor: MTI6_TOPBAR.cardGlyph,
              borderColor: MTI6_TOPBAR.cardGlyphEdge,
            }}
          >
            <CreditCard className="h-5 w-5 text-[#B8B8B8]" />
          </button>

          {/* 4 — money box (owner direction 2026-12-12): click the
              dollar box → REAL CRYPTO section (watch / NO DATA)
              separate from FAKE/PAPER (set amount + any crypto,
              simulation only). */}
<div className="hidden min-[420px]:block">          <MoneyBoxMenu
            pinnedCurrency={pinnedCurrency}
            setPinnedCurrency={setPinnedCurrency}
            setAccountsOpen={setAccountsOpen}
          /></div>
          {/* 5 — screens rail (v212, owner spec 2026-11-24):
              IN the one top line now — the flexible tail after
              the asset amount; scrollable, never wraps, active
              centred */}
        <nav
          aria-label="Screens"
          className="flex min-w-[72px] flex-1 items-center overflow-x-auto py-1 [mask-image:linear-gradient(to_right,black_calc(100%-18px),transparent)]"
          style={{ gap: MTI6_RAIL.gapPx }}
        >
          {visibleWorlds.map((w) => {
            const active = activeWorld === w.id;
            return (
              <button
                key={w.id}
                ref={active ? activeRailBtnRef : undefined}
                aria-current={active ? 'page' : undefined}
                onClick={() => setActiveWorld(w.id)}
                className="flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border py-1.5 text-xs font-medium transition"
                style={{
                  paddingInline: MTI6_RAIL.itemPadXPx,
                  backgroundColor: active ? MTI6_RAIL.activeBg : MTI6_RAIL.idleBg,
                  borderColor: active ? MTI6_RAIL.activeBorder : MTI6_RAIL.idleBorder,
                  color: active ? '#FFFFFF' : '#B8B8B8',
                }}
              >
                {/* Nav-overlap fix (Phase 1 follow-up, 2026-11-22) kept:
                    the icon lives in a fixed MTI6_RAIL.iconBoxPx (16px)
                    flex box that can neither shrink nor overflow, and the
                    label is shrink-0 + nowrap, so the icon can never cover
                    the label's first letters. */}
                <span
                  className="flex shrink-0 items-center justify-center [&>svg]:h-4 [&>svg]:w-4 [&>svg]:shrink-0"
                  style={{
                    width: MTI6_RAIL.iconBoxPx,
                    height: MTI6_RAIL.iconBoxPx,
                    color: active ? w.accent : undefined,
                  }}
                >
                  {w.icon}
                </span>
                <span className="shrink-0 whitespace-nowrap">{w.label}</span>
              </button>
            );
          })}
        </nav>
        </div>

        {/* Phone search sheet — full width under the bar */}
        {phoneSearchOpen && (
          <div id="mti6-phone-search" className="border-t border-white/10 px-4 py-2 md:hidden">
            <SearchField app={app} />
          </div>
        )}

        {/* ☰ PLATFORM MENU (owner revision, 2026-11-23): the logo is
            the menu, and the menu shows EVERYTHING the platform does —
            all ten worlds as cards, all fourteen screens as rows, one tap
            to navigate — over the shell controls in its footer. Always
            mounted (hidden while closed) so the controls, and the
            "Execution disabled by design" notice, stay in the header. */}
        {/* Side drawer (v218, owner spec 2026-11-24): the menu
            slides in from the LEFT as a fixed drawer with a
            backdrop — it no longer drops down below the top row.
            The logo button toggles it; the backdrop, the close
            button, or picking a screen all close it. */}
        <div
          aria-hidden={!menuOpen}
          onClick={() => setMenuOpen(false)}
          className={`fixed inset-0 z-40 bg-black/60 transition-opacity duration-200 ${
            menuOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
        />
        <aside
          ref={drawerRef}
          id="mti6-platform-menu"
          role="dialog"
          aria-modal={menuOpen}
          aria-label="Platform menu"
          aria-hidden={!menuOpen}
          className={`fixed left-0 top-0 z-50 flex h-dvh w-[86vw] max-w-[380px] flex-col overflow-y-auto border-r border-white/10 bg-[#0B0B0B] shadow-2xl transition-transform duration-200 ${
            menuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <span className="font-mono text-[11px] font-semibold tracking-widest text-white">MTI6 MENU</span>
            <button
              ref={menuCloseRef}
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
              className="flex min-h-[44px] items-center rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 font-mono text-[11px] text-[#E8EAF0]"
            >
              ✕ CLOSE
            </button>
          </div>
          <div className="space-y-4 px-4 py-4">
            {/* Brand + platform status */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-sm font-bold tracking-wide">
                  {MTI6_WORLD_OS?.name ?? 'MTI6 GTADWIY COCKPIT'}
                </div>
                <div className="text-[11px] text-[#B8B8B8]">
                  Everything the platform does — every world, every screen, one tap away.
                </div>
              </div>
              <div className="font-mono text-[10px] text-[#B8B8B8]">
                WORLD ENGINE {WORLD_ENGINE_STATS.nodeCount} NODES (FROZEN) · ENCYCLOPEDIA 2,784 · ENTITIES 50 · STAR{' '}
                  {starConfigured ? 'CONNECTED' : 'DEMO / NOT_CONNECTED'}
              </div>
            </div>

            {/* PAPER bot scoreboard (Daniel 2026-12-19): STAR + 12
                Tribes Arena A fair scorecard in the sidebar, big
                readable + read-to-me, Arena B separate, PAPER only.
                Rendered only while the drawer is open. */}
            {menuOpen && (
              <Suspense fallback={<p className="text-base text-[#B8B8B8]">Loading PAPER scoreboard…</p>}>
                <SidebarScoreboard />
              </Suspense>
            )}

            {/* Worlds */}
            <div>
              <div className="mb-2 font-mono text-[10px] tracking-widest text-[#00B7FF]">WORLDS</div>
              <div className="grid grid-cols-2 gap-2">
                {MENU_WORLD_IDS.map((id) => WORLDS.find((w) => w.id === id)!).map((w) => {
                  const active = activeWorld === w.id;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => selectFromMenu(w.id)}
                      className={`rounded-xl border p-3 text-left transition ${
                        active
                          ? 'border-[#00B7FF] bg-[#00B7FF]/10'
                          : 'border-white/10 bg-[#101010] hover:border-[#00B7FF]/50'
                      }`}
                    >
                      <span
                        className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#151515] [&>svg]:h-4 [&>svg]:w-4"
                        style={{ color: w.accent }}
                      >
                        {w.icon}
                      </span>
                      <span className="block text-xs font-semibold text-white">{w.label}</span>
                      <span className="mt-0.5 block text-[10px] leading-snug text-[#B8B8B8]">
                        {MENU_DESC[w.id]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Screens */}
            <div>
              <div className="mb-2 font-mono text-[10px] tracking-widest text-[#00B7FF]">SCREENS</div>
              <div className="grid grid-cols-2 gap-1.5">
                {WORLDS.filter((w) => !MENU_WORLD_IDS.includes(w.id)).map((w) => {
                  const active = activeWorld === w.id;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => selectFromMenu(w.id)}
                      className={`flex min-h-[44px] items-center gap-2 rounded-lg border px-2.5 py-2 text-left transition ${
                        active
                          ? 'border-[#00B7FF] bg-[#00B7FF]/10 text-white'
                          : 'border-white/10 bg-[#101010] text-[#B8B8B8] hover:border-[#00B7FF]/50 hover:text-white'
                      }`}
                    >
                      <span
                        className="flex h-4 w-4 shrink-0 items-center justify-center [&>svg]:h-4 [&>svg]:w-4"
                        style={{ color: w.accent }}
                      >
                        {w.icon}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[11px] font-semibold">{w.label}</span>
                        <span className="block truncate text-[10px] text-[#B8B8B8]">
                          {MENU_DESC[w.id]}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Pinned panels (v247) — the general pinning system:
                any pop-out panel can be pinned anywhere on screen,
                cast to a chosen monitor, and reopened from here.
                Netlify is the first pinned screen. */}
            <div>
              <div className="mb-2 font-mono text-[10px] tracking-widest text-[#8B5CFF]">PINNED</div>
              <PinnedList />
              <button
                type="button"
                onClick={() => {
                  setNetlifyOpen(true);
                  setMenuOpen(false);
                }}
                className="mt-2 flex min-h-[44px] w-full items-center justify-between rounded-lg border border-[#8B5CFF]/40 bg-[#101010] px-2.5 py-2 text-left hover:border-[#8B5CFF]"
              >
                <span className="text-[11px] font-semibold text-white">NETLIFY — PINNED SCREEN</span>
                <span className="text-[10px] text-[#B8B8B8]">DEPLOY · PREVIEW</span>
              </button>
              <p className="mt-1.5 text-[10px] leading-snug text-[#B8B8B8]">
                Pinned panels stay where you put them — drag, cast to a monitor, or unpin from
                any panel. Manage every screen in Settings → Devices.
              </p>
            </div>

            {/* Shell controls footer */}
            <div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-3">
              {/* View Modes (Standard | Advanced | All) */}
              <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#151515] p-1">
                {(['Standard', 'Advanced', 'All'] as ViewMode[]).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setViewMode(mode)}
                    className={`min-h-[44px] rounded-lg px-3 py-1 text-xs font-medium transition ${
                      viewMode === mode
                        ? 'bg-[#00B7FF] text-black font-semibold'
                        : 'text-[#B8B8B8] hover:text-white'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>

              {/* Execution Mode Strip */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-mono text-[#B8B8B8]">Execution: owner signs</span>
                <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#151515] px-2 py-1">
                  <Activity className="h-3.5 w-3.5 text-[#00B7FF] mr-1" />
                  {(['Read-Only', 'Paper / Sim', 'Guarded Auto'] as ExecutionMode[]).map(
                    (em) => (
                      <button
                        key={em}
                        onClick={() => setExecutionMode(em)}
                        className={`min-h-[44px] rounded-md px-2.5 py-0.5 text-[11px] font-medium transition ${
                          executionMode === em
                            ? 'bg-[#8B5CFF] text-[#050505]'
                            : 'text-[#B8B8B8] hover:text-white'
                        }`}
                      >
                        {em}
                      </button>
                    ),
                  )}
                </div>

                <button
                  onClick={() => openFloatingWindow(activeWorld)}
                  className="min-h-[44px] rounded-xl border border-white/15 bg-[#151515] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#202020]"
                >
                  Pop Out World
                </button>
              </div>
            </div>
          </div>
        </aside>

      </header>
  );
}
