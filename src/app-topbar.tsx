// Split from src/App.tsx (v265) — move-only refactor, no behaviour change.
// The public API is unchanged: see src/App.tsx (barrel).
import { Activity, BookOpen, CreditCard, Pin, Search, Settings, TrendingUp } from 'lucide-react';
import { TopBarClock, TopBarWeather } from './TopBarWidgets';
import { MTI6_AMOUNT, MTI6_RAIL, MTI6_TOPBAR, MTI6_WORLD_OS } from './tokens';
import { DISPLAY_CURRENCIES, currencyOf } from './currencies';
import { PinnedList } from './worlds/PinnedPanels';
import { ViewMode, ExecutionMode, WORLDS, MENU_WORLD_IDS, MENU_DESC } from './app-types';
import { type AppState } from './app-core';
import { SearchField } from './app-search-field';

export function AppTopBar({ app }: { app: AppState }) {
  const { activeRailBtnRef, activeWorld, amountPanel, executionMode, menuOpen, openFloatingWindow, phoneSearchOpen, pinnedCurrency, selectFromMenu, setAccountsOpen, setActiveWorld, setAmountPanel, setExecutionMode, setMenuOpen, setNetlifyOpen, setPhoneSearchOpen, setPinnedCurrency, setViewMode, starConfigured, viewMode, visibleWorlds } = app;
  return (
      <header
        className="sticky top-0 z-30 border-b"
        style={{ backgroundColor: MTI6_TOPBAR.surface, borderColor: MTI6_TOPBAR.border }}
      >
        <div className="mx-auto flex min-h-[56px] w-full max-w-[1600px] items-center gap-3 px-4 md:min-h-[64px]">
          {/* 1 — the MTI6 LOGO is the menu control (owner spec
              2026-11-24: click the logo, not a 3-bar button — the
              mark echoes icons/icon.svg's rings with STAR's star
              at the centre) */}
          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="MTI6 menu"
            aria-expanded={menuOpen}
            className="flex h-9 shrink-0 items-center justify-center gap-2 rounded-xl border border-[#00B7FF]/35 bg-[#00B7FF]/10 px-2 md:h-10 md:px-2.5"
          >
            <svg viewBox="0 0 512 512" className="h-5 w-5 md:h-6 md:w-6" aria-hidden="true">
              <circle cx="256" cy="256" r="200" fill="none" stroke="#00d4ff" strokeWidth="30" />
              <circle cx="256" cy="256" r="128" fill="none" stroke="#0a7ea6" strokeWidth="16" />
              <path
                d="M256 176 L276 236 L340 236 L288 272 L308 336 L256 298 L204 336 L224 272 L172 236 L236 236 Z"
                fill="#00B7FF"
              />
            </svg>
            <span className="hidden text-sm font-bold tracking-wide text-white md:block">
              MTI6
            </span>
          </button>

          {/* 1b — world clock + weather (owner spec 2026-11-24):
              the time flips down the world time zones; the
              weather flips down home detail + world cities */}
          <TopBarClock />
          <TopBarWeather />

          {/* 2 — search: inline from tablet up; icon + sheet on phone */}
          <div className="hidden min-w-0 max-w-md flex-1 md:block"><SearchField app={app} /></div>
          <button
            onClick={() => setPhoneSearchOpen((v) => !v)}
            aria-label="Search screens"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#151515] text-[#B8B8B8] md:hidden"
          >
            <Search className="h-4 w-4" />
          </button>

          {/* 3 — black card glyph → the Wallet (currencies held +
              transactions; Accounts Center rails below them) */}
          <button
            onClick={() => setAccountsOpen(true)}
            aria-label="Wallet"
            className="flex h-9 w-11 shrink-0 items-center justify-center rounded-lg border md:h-10 md:w-12"
            style={{
              backgroundColor: MTI6_TOPBAR.cardGlyph,
              borderColor: MTI6_TOPBAR.cardGlyphEdge,
            }}
          >
            <CreditCard className="h-5 w-5 text-[#B8B8B8]" />
          </button>

          {/* 4 — asset amount: NO DATA with nothing connected, never
              $0.00. Hidden on phone — it does not shrink. Tappable
              (owner revision, 2026-11-23): opens the currency selector;
              choosing a currency offers Pin / Info / How it earns. */}
          <div className="relative hidden shrink-0 md:block">
            <button
              type="button"
              onClick={() => setAmountPanel((p) => (p ? null : { mode: 'list' }))}
              aria-label={`Display currency: ${pinnedCurrency}. Tap to select a currency.`}
              className="flex flex-col items-end leading-tight"
            >
              <span className="font-mono text-[9px] tracking-widest text-[#B8B8B8]">
                ASSETS · {pinnedCurrency}
              </span>
              <span className="text-sm font-semibold" style={{ color: MTI6_AMOUNT.noData }}>
                NO DATA
              </span>
            </button>
            {amountPanel && (
              <div className="absolute right-0 top-full z-40 mt-2 w-72 rounded-xl border border-white/15 bg-[#101010] p-3 text-xs shadow-2xl">
                {amountPanel.mode === 'list' && (
                  <>
                    <div className="mb-2 font-mono text-[10px] tracking-widest text-[#B8B8B8]">
                      DISPLAY CURRENCY — SELECT
                    </div>
                    <div className="max-h-64 space-y-1 overflow-y-auto">
                      {DISPLAY_CURRENCIES.map((c) => (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => setAmountPanel({ mode: 'actions', code: c.code })}
                          className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left hover:bg-[#202020]"
                        >
                          <span className="font-semibold text-white">
                            {c.code}
                            <span className="ml-2 font-normal text-[#B8B8B8]">{c.name}</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            {c.code === pinnedCurrency && (
                              <Pin className="h-3 w-3 text-[#00B7FF]" />
                            )}
                            <span className="rounded border border-white/15 px-1 py-0.5 font-mono text-[9px] uppercase text-[#B8B8B8]">
                              {c.kind}
                            </span>
                          </span>
                        </button>
                      ))}
                    </div>
                  </>
                )}
                {amountPanel.mode === 'actions' && (
                  <>
                    <div className="mb-1 font-semibold text-white">
                      {amountPanel.code} · {currencyOf(amountPanel.code).name}
                    </div>
                    <div className="mb-2 text-[11px] text-[#B8B8B8]">
                      What do you want to do with this currency?
                    </div>
                    <div className="space-y-1">
                      <button
                        type="button"
                        onClick={() => {
                          setPinnedCurrency(amountPanel.code);
                          setAmountPanel(null);
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-white hover:bg-[#202020]"
                      >
                        <Pin className="h-3.5 w-3.5 text-[#00B7FF]" /> Pin as the display currency
                      </button>
                      <button
                        type="button"
                        onClick={() => setAmountPanel({ mode: 'info', code: amountPanel.code })}
                        className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-white hover:bg-[#202020]"
                      >
                        <BookOpen className="h-3.5 w-3.5 text-[#00B7FF]" /> Currency info
                      </button>
                      <button
                        type="button"
                        onClick={() => setAmountPanel({ mode: 'earns', code: amountPanel.code })}
                        className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-white hover:bg-[#202020]"
                      >
                        <TrendingUp className="h-3.5 w-3.5 text-[#00B7FF]" /> How {amountPanel.code} earns on MTI6
                      </button>
                      <button
                        type="button"
                        onClick={() => setAmountPanel({ mode: 'list' })}
                        className="w-full rounded-lg px-2 py-1.5 text-left text-[#B8B8B8] hover:bg-[#202020]"
                      >
                        ← All currencies
                      </button>
                    </div>
                  </>
                )}
                {amountPanel.mode === 'info' && (
                  <>
                    <div className="mb-1 font-semibold text-white">
                      {amountPanel.code} · {currencyOf(amountPanel.code).name}
                    </div>
                    <p className="text-[11px] leading-relaxed text-[#B8B8B8]">
                      {currencyOf(amountPanel.code).info}
                    </p>
                    <p className="mt-2 font-mono text-[10px] text-[#B8B8B8]">
                      HOLDINGS: UNAVAILABLE — no wallet connected
                    </p>
                    <button
                      type="button"
                      onClick={() => setAmountPanel({ mode: 'actions', code: amountPanel.code })}
                      className="mt-2 w-full rounded-lg px-2 py-1.5 text-left text-[#B8B8B8] hover:bg-[#202020]"
                    >
                      ← Back
                    </button>
                  </>
                )}
                {amountPanel.mode === 'earns' && (
                  <>
                    <div className="mb-1 font-semibold text-white">
                      How {amountPanel.code} earns on MTI6
                    </div>
                    <div className="mb-2 text-[11px] text-[#B8B8B8]">
                      Catalogue routes in {currencyOf(amountPanel.code).earnWorld}:
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {currencyOf(amountPanel.code).earnRoutes.map((r) => (
                        <span
                          key={r}
                          className="rounded border border-white/15 bg-[#151515] px-1.5 py-0.5 text-[10px] text-white"
                        >
                          {r}
                        </span>
                      ))}
                    </div>
                    <p className="mt-2 text-[10px] leading-relaxed text-[#B8B8B8]">
                      Routes are catalogue entries — nothing is live. Feeds are
                      NOT_CONNECTED and execution is DISABLED, so no earnings are
                      claimed for {amountPanel.code} yet.
                    </p>
                    <button
                      type="button"
                      onClick={() => setAmountPanel({ mode: 'actions', code: amountPanel.code })}
                      className="mt-1 w-full rounded-lg px-2 py-1.5 text-left text-[#B8B8B8] hover:bg-[#202020]"
                    >
                      ← Back
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
          {/* 5 — screens rail (v212, owner spec 2026-11-24):
              IN the one top line now — the flexible tail after
              the asset amount; scrollable, never wraps, active
              centred */}
        <nav
          className="flex min-w-0 flex-1 items-center overflow-x-auto py-1"
          style={{ gap: MTI6_RAIL.gapPx }}
        >
          {visibleWorlds.map((w) => {
            const active = activeWorld === w.id;
            return (
              <button
                key={w.id}
                ref={active ? activeRailBtnRef : undefined}
                onClick={() => setActiveWorld(w.id)}
                className="flex shrink-0 items-center gap-2 rounded-xl border py-1.5 text-xs font-medium transition"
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
          <div className="border-t border-white/10 px-4 py-2 md:hidden">
            <SearchField app={app} />
          </div>
        )}

        {/* ☰ PLATFORM MENU (owner revision, 2026-11-23): the logo is
            the menu, and the menu shows EVERYTHING the platform does —
            all ten worlds as cards, all twelve screens as rows, one tap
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
          aria-label="Platform menu"
          aria-hidden={!menuOpen}
          className={`fixed left-0 top-0 z-50 flex h-dvh w-[86vw] max-w-[380px] flex-col overflow-y-auto border-r border-white/10 bg-[#0B0B0B] shadow-2xl transition-transform duration-200 ${
            menuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <span className="font-mono text-[11px] font-semibold tracking-widest text-white">MTI6 MENU</span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
              className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 font-mono text-[11px] text-[#E8EAF0]"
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
                WORLD ENGINE 957 NODES · ENCYCLOPEDIA 2,784 · ENTITIES 50 · STAR{' '}
                  {starConfigured ? 'CONNECTED' : 'DEMO / NOT_CONNECTED'}
              </div>
            </div>

            {/* Worlds */}
            <div>
              <div className="mb-2 font-mono text-[10px] tracking-widest text-[#00B7FF]">WORLDS</div>
              <div className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-5">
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
              <div className="grid grid-cols-2 gap-1.5 md:grid-cols-3 xl:grid-cols-4">
                {WORLDS.filter((w) => !MENU_WORLD_IDS.includes(w.id)).map((w) => {
                  const active = activeWorld === w.id;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => selectFromMenu(w.id)}
                      className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left transition ${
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
                        <span className="block truncate text-[9px] text-[#B8B8B8]">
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
                className="mt-2 flex w-full items-center justify-between rounded-lg border border-[#8B5CFF]/40 bg-[#101010] px-2.5 py-2 text-left hover:border-[#8B5CFF]"
              >
                <span className="text-[11px] font-semibold text-white">NETLIFY — PINNED SCREEN</span>
                <span className="text-[9px] text-[#B8B8B8]">DEPLOY · PREVIEW</span>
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
                    className={`rounded-lg px-3 py-1 text-xs font-medium transition ${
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
                        className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition ${
                          executionMode === em
                            ? 'bg-[#8B5CFF] text-white'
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
                  className="rounded-xl border border-white/15 bg-[#151515] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#202020]"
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
