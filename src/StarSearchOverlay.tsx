/* STAR search overlay (2026-12-19, lane2 worker B).
 *
 * One full-screen, one-tap surface: STAR orb + greeting, a huge
 * search input bound to the SAME app.searchQuery the top bar uses
 * (so deep results, voice and web exits behave identically), big
 * voice button, quick-action chips, recorded cockpit results with
 * their truth state shown as recorded, a pinned-news strip, and
 * the browser-extensions panel below.
 *
 * Honesty rules kept here:
 *  - News cards open a WEB SEARCH in a new tab. No live feed is
 *    claimed, because none is wired.
 *  - Extensions are NOT_CONNECTED until the owner taps through on
 *    the official site himself. Bots prepare-only: nothing here
 *    installs, connects, signs in, spends or signs anything.
 *  - A search hit is a record, not a verification: truth chips are
 *    rendered exactly as recorded, never upgraded.
 *
 * INTEGRATION CONTRACT — verified against src/browser-extensions.ts
 * (parallel lane, landed 2026-12-19):
 *   BROWSER_EXTENSIONS: readonly BrowserExtension[]
 *     { id, name, category, blurb, officialUrl, status, risk, ... }
 *   EXTENSION_CATEGORIES: readonly { id, label, accent, blurb }[]
 *   filterExtensions(query: string, category?: id | 'all')
 *   extensionCounts() -> { total, notConnected, canExecute,
 *                          byCategory, byRisk }
 *   NEWS_CATEGORIES: readonly { id, label, accent, query,
 *                               defaultPinned }[]
 *   loadPinnedNews() -> string[]  (defaults applied by the helper)
 *   savePinnedNews(ids) -> string[]  (persisted, cleaned)
 *   togglePinnedNews(id, current) -> string[]  (persists itself;
 *     unpinning the last pin returns [] without persisting, so
 *     defaults return next load — respected here, never re-saved)
 * Helpers are still consumed through a small validating boundary
 * below, so a future shape change degrades to local derivation
 * from the exported arrays instead of crashing the overlay.
 * AppState fields used (all already on app-core's AppState):
 *   searchQuery, setSearchQuery, deepResults, deepFlat,
 *   selectDeepResult, openWebTab, startVoice, voiceState.
 */
import {
  useEffect, useMemo, useRef, useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
} from 'react';
import {
  ChevronRight, Coins, ExternalLink, Globe, LayoutGrid, Mic,
  MoreVertical, Newspaper, Pin, PinOff, Puzzle, Search,
  ShieldAlert, Sparkles, Star, TrendingUp, X,
} from 'lucide-react';
import type { AppState } from './app-core';
import {
  BROWSER_EXTENSIONS, EXTENSION_CATEGORIES, NEWS_CATEGORIES,
  extensionCounts, filterExtensions, loadPinnedNews,
  savePinnedNews, togglePinnedNews,
} from './browser-extensions';

/* ------------------------------------------------------------------ */
/* Parallel-module boundary: normalise + validate, never crash.       */
/* ------------------------------------------------------------------ */

interface ExtensionItem {
  id: string;
  name: string;
  category: string;
  blurb: string;
  officialUrl: string;
  status: string;
  risk: string;
  intelligence?: { assignment?: string; strategy?: string };
}

interface NewsCategory {
  id: string;
  label: string;
  accent: string;
  query: string;
  defaultPinned?: boolean;
}

const EXTENSIONS: ExtensionItem[] = Array.isArray(BROWSER_EXTENSIONS)
  ? (BROWSER_EXTENSIONS as unknown as ExtensionItem[])
  : [];

const NEWS: NewsCategory[] = Array.isArray(NEWS_CATEGORIES)
  ? (NEWS_CATEGORIES as unknown as NewsCategory[])
  : [];

interface ExtCategory { id: string; label: string; accent?: string }

const EXT_CATEGORIES: ExtCategory[] = (() => {
  const raw = Array.isArray(EXTENSION_CATEGORIES)
    ? (EXTENSION_CATEGORIES as unknown as Array<
        string | { id?: string; label?: string; name?: string; accent?: string }
      >)
    : [];
  const cats = raw
    .map((c) =>
      typeof c === 'string'
        ? { id: c, label: c }
        : {
            id: c.id ?? c.label ?? c.name ?? '',
            label: c.label ?? c.name ?? c.id ?? '',
            accent: c.accent,
          },
    )
    .filter((c) => c.id && c.id.toLowerCase() !== 'all');
  if (cats.length > 0) return cats;
  // No category list exported yet — derive it from the records.
  const seen = new Map<string, ExtCategory>();
  for (const ext of EXTENSIONS) {
    if (ext.category && !seen.has(ext.category)) {
      seen.set(ext.category, { id: ext.category, label: ext.category });
    }
  }
  return [...seen.values()];
})();

const filterExtensionsFn = filterExtensions as unknown as (
  query: string,
  category?: string,
) => unknown;
const extensionCountsFn = extensionCounts as unknown as () => unknown;
const loadPinnedNewsFn = loadPinnedNews as unknown as () => unknown;
const savePinnedNewsFn = savePinnedNews as unknown as (
  ids: string[],
) => unknown;
const togglePinnedNewsFn = togglePinnedNews as unknown as (
  id: string,
  pinned: string[],
) => unknown;

function isExtensionList(v: unknown): v is ExtensionItem[] {
  return (
    Array.isArray(v) &&
    v.every(
      (item) =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as ExtensionItem).id === 'string' &&
        typeof (item as ExtensionItem).name === 'string',
    )
  );
}

function localFilterExtensions(categoryId: string): ExtensionItem[] {
  if (categoryId === 'all') return EXTENSIONS;
  const cat = EXT_CATEGORIES.find((c) => c.id === categoryId);
  return EXTENSIONS.filter(
    (ext) => ext.category === categoryId || ext.category === cat?.label,
  );
}

function safeFilterExtensions(categoryId: string): ExtensionItem[] {
  const local = localFilterExtensions(categoryId);
  try {
    const result = filterExtensionsFn('', categoryId);
    if (isExtensionList(result) && result.length > 0) return result;
  } catch {
    /* helper shape differs — local derivation below is the answer */
  }
  return local;
}

function safeExtensionCounts(): Record<string, number> {
  try {
    const raw = extensionCountsFn();
    if (raw && typeof raw === 'object') {
      const rec = raw as Record<string, unknown>;
      const source =
        rec.byCategory && typeof rec.byCategory === 'object'
          ? (rec.byCategory as Record<string, unknown>)
          : rec;
      const out: Record<string, number> = {};
      for (const [key, value] of Object.entries(source)) {
        if (typeof value === 'number') out[key] = value;
      }
      if (typeof rec.total === 'number') out.all = rec.total;
      if (Object.keys(out).length > 0) return out;
    }
  } catch {
    /* fall through to local counts */
  }
  const out: Record<string, number> = { all: EXTENSIONS.length };
  for (const cat of EXT_CATEGORIES) {
    out[cat.id] = localFilterExtensions(cat.id).length;
  }
  return out;
}

/** Accept string[] / Set<string> / Record<id, boolean>; else null. */
function toIdArray(v: unknown): string[] | null {
  if (Array.isArray(v)) {
    return v.every((x) => typeof x === 'string') ? (v as string[]) : null;
  }
  if (v instanceof Set) {
    const arr = [...v];
    return arr.every((x) => typeof x === 'string')
      ? (arr as string[])
      : null;
  }
  if (v && typeof v === 'object') {
    return Object.entries(v as Record<string, unknown>)
      .filter(([, on]) => on === true)
      .map(([id]) => id);
  }
  return null;
}

function safeLoadPinned(): string[] {
  try {
    const loaded = toIdArray(loadPinnedNewsFn());
    if (loaded) return loaded;
  } catch {
    /* no saved preference readable — use recorded defaults */
  }
  return NEWS.filter((n) => n.defaultPinned).map((n) => n.id);
}

function safeTogglePinned(id: string, pinned: string[]): string[] {
  try {
    const result = toIdArray(togglePinnedNewsFn(id, pinned));
    // Trust the helper only if it returned known category ids.
    // It persists itself — do not re-save (an empty result means
    // "last pin removed, defaults return next load" by design).
    if (
      result &&
      (NEWS.length === 0 || result.every((p) => NEWS.some((n) => n.id === p)))
    ) {
      return result;
    }
  } catch {
    /* fall through to the local toggle */
  }
  const next = pinned.includes(id)
    ? pinned.filter((p) => p !== id)
    : [...pinned, id];
  if (next.length > 0) {
    try {
      savePinnedNewsFn(next);
    } catch {
      /* persistence unavailable — the pin still applies this session */
    }
  }
  return next;
}

/* ------------------------------------------------------------------ */
/* Shared style fragments (colour law: violet STAR/AI, cyan command,  */
/* amber caution, green verified only, red never for an absence).     */
/* ------------------------------------------------------------------ */

const FOCUS =
  ' focus-visible:ring-2 focus-visible:ring-[#00B7FF] ' +
  ' ';
const CHIP =
  'flex sso-h56 min-w-0 items-center justify-center gap-2 rounded-full ' +
  'border-2 border-white/25 bg-white/5 px-5 text-base font-bold text-white ' +
  ' transition  hover:bg-[#8B5CFF]/25 ' +
  ` ${FOCUS}`;

const OVERLAY_CSS = `.sso-t1{color:#C8CFD8}.sso-t2{color:#8A94A6}.sso-bg{background-color:#0A0F1E}
.sso-h56{min-height:56px}.sso-w56{min-width:56px}.sso-h64{min-height:64px}.sso-h96{min-height:96px}.sso-h128{min-height:124px}.sso-w112{min-width:112px}.sso-mtauto{margin-top:auto}.sso-z90{z-index:90}.sso-dvh{height:100dvh}.sso-drawerw{width:min(92vw,380px)}

@keyframes sso-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes sso-orb-in {
  0% { opacity: 0; transform: scale(0.55) translateY(20px); }
  60% { opacity: 1; transform: scale(1.06) translateY(-2px); }
  100% { opacity: 1; transform: scale(1) translateY(0); }
}
@keyframes sso-rise {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes sso-ring {
  0% { transform: scale(0.84); opacity: 0.55; }
  100% { transform: scale(1.5); opacity: 0; }
}
@keyframes sso-orbit { to { transform: rotate(360deg); } }
@keyframes sso-drawer-in {
  from { transform: translateX(100%); }
  to { transform: translateX(0); }
}
@keyframes sso-listening {
  0%, 100% { box-shadow: 0 0 0 0 rgba(139,92,255,0.55); }
  50% { box-shadow: 0 0 0 16px rgba(139,92,255,0); }
}
.sso-root { animation: sso-fade 0.28s ease-out both; }
.sso-orb { animation: sso-orb-in 0.65s cubic-bezier(0.2,0.9,0.25,1.15) both; }
.sso-rise { animation: sso-rise 0.5s ease-out both; }
.sso-ring { animation: sso-ring 2.8s ease-out infinite; }
.sso-orbit { animation: sso-orbit 16s linear infinite; }
.sso-drawer { animation: sso-drawer-in 0.3s ease-out both; }
.sso-listening { animation: sso-listening 1.2s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) {
  .sso-root, .sso-orb, .sso-rise, .sso-ring, .sso-orbit,
  .sso-drawer, .sso-listening { animation: none !important; }
}
`;

function TruthChip({ truthState }: { truthState: string }) {
  const amber = ['UNVERIFIED', 'NOT_CONNECTED', 'GATED', 'NO_DATA'].includes(
    truthState,
  );
  const green = truthState === 'VERIFIED';
  return (
    <span
      className="shrink-0 rounded-md border px-2 py-1 font-mono text-[10px] font-bold tracking-widest"
      style={{
        color: green ? '#32D74B' : amber ? '#FFB020' : '#C8CFD8',
        borderColor: green
          ? 'rgba(50,215,75,0.5)'
          : amber
            ? 'rgba(255,176,32,0.5)'
            : 'rgba(255,255,255,0.22)',
        backgroundColor: green
          ? 'rgba(50,215,75,0.08)'
          : amber
            ? 'rgba(255,176,32,0.08)'
            : 'rgba(255,255,255,0.04)',
      }}
    >
      {truthState}
    </span>
  );
}

function SectionHeading({
  icon,
  title,
  sub,
}: {
  icon: React.ReactNode;
  title: string;
  sub: string;
}) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-[#8B5CFF]/50 bg-[#8B5CFF]/15 text-[#8B5CFF]">
        {icon}
      </span>
      <span className="min-w-0">
        <h3 className="text-xl font-bold leading-tight text-white ">
          {title}
        </h3>
        <p className="mt-0.5 text-sm leading-relaxed sso-t1">{sub}</p>
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Extensions panel — standalone (no props) and reused in overlay.    */
/* ------------------------------------------------------------------ */

export function ExtensionsPanel() {
  const [category, setCategory] = useState<string>('all');
  const counts = useMemo(() => safeExtensionCounts(), []);
  const shown = useMemo(() => safeFilterExtensions(category), [category]);
  const countFor = (cat: ExtCategory) =>
    counts[cat.id] ?? counts[cat.label] ?? localFilterExtensions(cat.id).length;

  return (
    <div className="min-w-0">
      <SectionHeading
        icon={<Puzzle className="h-6 w-6" aria-hidden="true" />}
        title="Browser extensions"
        sub="Recorded catalogue — every one starts NOT_CONNECTED."
      />
      <p className="mt-4 flex items-start gap-3 rounded-2xl border-2 border-[#FFB020]/50 bg-[#FFB020]/10 px-4 py-3 text-base leading-relaxed text-[#FFB020]">
        <ShieldAlert className="mt-0.5 h-6 w-6 shrink-0" aria-hidden="true" />
        <span>
          Connect = your tap on the official site; bots prepare-only.
          Nothing installs, connects, or signs in from here.
        </span>
      </p>

      <div
        role="group"
        aria-label="Filter extensions by category"
        className="mt-5 flex gap-2 overflow-x-auto pb-2  "
      >
        {[{ id: 'all', label: 'All' }, ...EXT_CATEGORIES].map((cat) => {
          const active = category === cat.id;
          const count =
            cat.id === 'all' ? (counts.all ?? EXTENSIONS.length) : countFor(cat);
          return (
            <button
              key={cat.id}
              type="button"
              aria-pressed={active}
              onClick={() => setCategory(cat.id)}
              className={`flex sso-h56 shrink-0 items-center gap-2 rounded-full border-2 px-5 text-base font-bold  transition ${FOCUS} ${
                active
                  ? 'border-[#8B5CFF]/60 bg-[#8B5CFF]/30 text-white'
                  : 'border-white/25 bg-white/[0.04] sso-t1  hover:text-white'
              }`}
            >
              {'accent' in cat && cat.accent ? (
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: cat.accent }}
                />
              ) : null}
              {cat.label}
              <span className="font-mono text-xs font-bold opacity-70">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <p role="status" aria-live="polite" className="mt-2 text-sm sso-t1">
        Showing {shown.length} of {EXTENSIONS.length} recorded extensions.
      </p>

      {shown.length === 0 ? (
        <p className="mt-4 rounded-2xl border-2 border-dashed border-white/20 px-4 py-5 text-center text-base sso-t1">
          No extensions recorded in this category yet — nothing invented
          to fill the space.
        </p>
      ) : (
        <ul className="mt-4 grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((ext) => {
            const official =
              typeof ext.officialUrl === 'string' &&
              /^https:\/\//i.test(ext.officialUrl)
                ? ext.officialUrl
                : null;
            const riskHigh = /high|critical/i.test(ext.risk ?? '');
            return (
              <li
                key={ext.id}
                className="flex min-w-0 flex-col gap-3 rounded-3xl border border-white/15 bg-white/[0.04] p-4"
              >
                <div className="flex min-w-0 items-start justify-between gap-2">
                  <h4 className="min-w-0 break-words text-lg font-bold leading-tight text-white">
                    {ext.name || 'Unnamed extension'}
                  </h4>
                  <TruthChip truthState={ext.status || 'NOT_CONNECTED'} />
                </div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#00B7FF]">
                  {EXT_CATEGORIES.find((c) => c.id === ext.category)?.label ??
                    ext.category ??
                    'General'}
                </p>
                <p className="min-w-0 flex-1 text-sm leading-relaxed sso-t1">
                  {ext.blurb || 'No description recorded yet.'}
                </p>
                <p
                  className={`flex items-start gap-2 text-sm leading-relaxed ${
                    riskHigh ? 'text-[#FFB020]' : 'sso-t1'
                  }`}
                >
                  <ShieldAlert
                    className="mt-0.5 h-5 w-5 shrink-0"
                    aria-hidden="true"
                  />
                  <span className="min-w-0">
                    <span className="font-bold">Risk:</span>{' '}
                    {ext.risk || 'Not recorded — treat as unknown, not safe.'}
                  </span>
                </p>
                {ext.intelligence?.assignment && (
                  <p className="text-sm leading-relaxed sso-t1">
                    <span className="font-bold text-white">
                      Prepare-only watch:
                    </span>{' '}
                    {ext.intelligence.assignment}
                  </p>
                )}
                {official ? (
                  <a
                    href={official}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open the official site for ${ext.name} in a new tab`}
                    className={`sso-mtauto flex sso-h56 items-center justify-center gap-2 rounded-2xl border-2 border-[#00B7FF]/60 bg-[#00B7FF]/10 px-4 text-base font-bold text-white  transition  ${FOCUS}`}
                  >
                    Official site
                    <ExternalLink className="h-5 w-5" aria-hidden="true" />
                  </a>
                ) : (
                  <p className="sso-mtauto flex sso-h56 items-center justify-center rounded-2xl border-2 border-dashed border-white/20 px-4 text-center text-sm font-bold sso-t1">
                    Official link not recorded
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* STAR overlay.                                                      */
/* ------------------------------------------------------------------ */

export function StarSearchOverlay({
  app,
  open,
  onClose,
}: {
  app: AppState;
  open: boolean;
  onClose: () => void;
}) {
  const {
    searchQuery, setSearchQuery, deepResults, deepFlat,
    selectDeepResult, openWebTab, startVoice, voiceState,
  } = app;

  const [pinned, setPinned] = useState<string[]>(() => safeLoadPinned());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [voiceAttempted, setVoiceAttempted] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const moreBtnRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const drawerCloseRef = useRef<HTMLButtonElement>(null);
  const extensionsRef = useRef<HTMLDivElement>(null);

  const query = searchQuery.trim();
  const listening = voiceState === 'listening';
  const pinnedNews = useMemo(
    () => NEWS.filter((n) => pinned.includes(n.id)),
    [pinned],
  );
  const indexedTotal = useMemo(
    () => Object.values(deepResults.indexed).reduce((a, b) => a + b, 0),
    [deepResults],
  );

  /* Open: lock body scroll, refresh pins, focus the big input.
     Close: restore scroll + focus to wherever the owner was. */
  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    setDrawerOpen(false);
    setNotice(null);
    setVoiceAttempted(false);
    setPinned(safeLoadPinned());
    const t = window.setTimeout(
      () => inputRef.current?.focus({ preventScroll: true }),
      80,
    );
    return () => {
      window.clearTimeout(t);
      document.body.style.overflow = prevOverflow;
      prevFocus?.focus?.({ preventScroll: true });
    };
  }, [open]);

  useEffect(() => {
    if (drawerOpen) {
      const t = window.setTimeout(
        () => drawerCloseRef.current?.focus({ preventScroll: true }),
        60,
      );
      return () => window.clearTimeout(t);
    }
  }, [drawerOpen]);

  if (!open) return null;

  const closeDrawer = () => {
    setDrawerOpen(false);
    window.setTimeout(
      () => moreBtnRef.current?.focus({ preventScroll: true }),
      0,
    );
  };

  const focusInput = () =>
    inputRef.current?.focus({ preventScroll: true });

  const webExit = (raw: string) => {
    if (!raw.trim()) return;
    openWebTab(raw);
    onClose();
  };

  const newsQueryFor = (needle: string, fallback: string) =>
    NEWS.find(
      (n) =>
        n.id.toLowerCase().includes(needle) ||
        n.label.toLowerCase().includes(needle),
    )?.query || fallback;

  const scrollToExtensions = () => {
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    extensionsRef.current?.scrollIntoView({
      behavior: reduced ? 'auto' : 'smooth',
      block: 'start',
    });
    window.setTimeout(
      () => extensionsRef.current?.focus({ preventScroll: true }),
      reduced ? 0 : 450,
    );
  };

  const onRootKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      if (drawerOpen) closeDrawer();
      else onClose();
      return;
    }
    if (e.key !== 'Tab') return;
    /* Keep Tab inside the dialog (or inside the drawer while open). */
    const container = drawerOpen ? drawerRef.current : rootRef.current;
    if (!container) return;
    const focusables = Array.from(
      container.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((el) => el.getClientRects().length > 0);
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const onBackdropClick = (e: ReactMouseEvent<HTMLElement>) => {
    if (e.target === e.currentTarget && !drawerOpen) onClose();
  };

  const quickChips: Array<{
    label: string;
    icon: React.ReactNode;
    action: () => void;
  }> = [
    {
      label: 'Search cockpit',
      icon: <LayoutGrid className="h-5 w-5 shrink-0" aria-hidden="true" />,
      action: () => {
        setNotice(
          query
            ? 'Your cockpit matches are listed below — tap one to open it.'
            : 'Type above, or tap Talk and say what you are looking for.',
        );
        focusInput();
      },
    },
    {
      label: 'Search web',
      icon: <Globe className="h-5 w-5 shrink-0" aria-hidden="true" />,
      action: () => {
        if (query) webExit(searchQuery);
        else {
          setNotice('Type what to search first, then tap Search web.');
          focusInput();
        }
      },
    },
    {
      label: 'Earning news',
      icon: <Coins className="h-5 w-5 shrink-0" aria-hidden="true" />,
      action: () =>
        webExit(newsQueryFor('earn', 'earning opportunities news today')),
    },
    {
      label: 'Crypto news',
      icon: <TrendingUp className="h-5 w-5 shrink-0" aria-hidden="true" />,
      action: () =>
        webExit(newsQueryFor('crypto', 'cryptocurrency news today')),
    },
    {
      label: 'Extensions',
      icon: <Puzzle className="h-5 w-5 shrink-0" aria-hidden="true" />,
      action: scrollToExtensions,
    },
    {
      label: 'Close',
      icon: <X className="h-5 w-5 shrink-0" aria-hidden="true" />,
      action: onClose,
    },
  ];

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="STAR search and assist"
      onKeyDown={onRootKeyDown}
      onClick={onBackdropClick}
      className="sso-root fixed inset-0 sso-z90 overflow-x-hidden overflow-y-auto text-white"
      style={{
        backgroundColor: 'rgba(4,6,12,0.94)',
        backdropFilter: 'blur(18px)',
        WebkitBackdropFilter: 'blur(18px)',
      }}
    >
      <style>{OVERLAY_CSS}</style>

      {/* Ambient glows — decorative only, fixed so they hold still
          while the owner scrolls to extensions. */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="absolute left-1/2 sso-neg h-72 w-full  -translate-x-1/2 rounded-full opacity-60 blur-lg"
          style={{
            background:
              'radial-gradient(closest-side, rgba(139,92,255,0.55), rgba(139,92,255,0) 72%)',
          }}
        />
        <div
          className="absolute sso-neg top-0 h-72 w-full  rounded-full opacity-60 blur-lg"
          style={{
            background:
              'radial-gradient(closest-side, rgba(0,183,255,0.45), rgba(0,183,255,0) 72%)',
          }}
        />
        <div
          className="absolute sso-neg sso-neg h-72 w-full  rounded-full opacity-25 blur-lg"
          style={{
            background:
              'radial-gradient(closest-side, rgba(139,92,255,0.4), rgba(139,92,255,0) 72%)',
          }}
        />
      </div>

      <button
        type="button"
        onClick={onClose}
        aria-label="Close STAR search"
        className={`fixed z-20 flex sso-h56 items-center gap-2 rounded-full border-2 border-white/30 sso-bg px-5 text-base font-bold text-white  transition  ${FOCUS}`}
        style={{
          top: 'calc(1rem + env(safe-area-inset-top))',
          right: 'calc(1rem + env(safe-area-inset-right))',
        }}
      >
        <X className="h-6 w-6" aria-hidden="true" />
        Close
      </button>

      <div
        className="relative z-10 mx-auto w-full min-w-0 max-w-3xl px-4 pb-12 pt-14 "
        style={{
          paddingBottom: 'calc(5rem + env(safe-area-inset-bottom))',
        }}
      >
        {/* ── Hero: orb, greeting, search ─────────────────────────── */}
        <div className="mx-auto min-w-0 max-w-2xl">
          <div
            aria-hidden="true"
            className="sso-orb relative mx-auto h-28 w-28  "
          >
            <span className="sso-ring absolute inset-0 rounded-full border-2 border-[#8B5CFF]/60" />
            <span
              className="sso-ring absolute inset-0 rounded-full border-2 border-[#00B7FF]/50"
              style={{ animationDelay: '1.4s' }}
            />
            <span className="sso-orbit absolute -inset-3">
              <span className="absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-[#00B7FF] " />
              <span className="absolute bottom-1 left-0 h-2 w-2 rounded-full bg-[#8B5CFF] " />
            </span>
            <span
              className={`absolute inset-0 flex items-center justify-center rounded-full ${
                listening ? 'sso-listening' : ''
              }`}
              style={{
                background:
                  'radial-gradient(circle at 32% 26%, #EFE7FF 0%, #8B5CFF 36%, #3B1D8F 70%, #0A0F2E 100%)',
                boxShadow:
                  '0 0 44px rgba(139,92,255,0.65), 0 0 90px rgba(0,183,255,0.3), inset 0 -10px 24px rgba(0,0,0,0.45)',
              }}
            >
              <Star
                className="h-11 w-11 text-white "
                fill="currentColor"
                aria-hidden="true"
              />
              <Sparkles
                className="absolute right-4 top-3 h-5 w-5 text-[#00B7FF]"
                aria-hidden="true"
              />
            </span>
          </div>

          <p
            className="sso-rise mt-6 text-center font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#00B7FF]"
            style={{ animationDelay: '0.1s' }}
          >
            STAR · MTI6 Assist
          </p>
          <h2
            className="sso-rise mt-2 text-center text-2xl font-bold leading-tight text-white sm:text-2xl"
            style={{ animationDelay: '0.16s' }}
          >
            How can I assist you, family?
          </h2>
          <p
            className="sso-rise mx-auto mt-3 max-w-xl text-center text-base leading-relaxed sso-t1 sm:text-lg"
            style={{ animationDelay: '0.22s' }}
          >
            Type, tap Talk and speak, or tap a big button below.
            STAR prepares — you approve.
          </p>

          <div
            className="sso-rise mt-6 flex min-w-0 items-stretch gap-2 rounded-3xl border-2 border-white/25 sso-bg p-2 shadow-2xl transition "
            style={{ animationDelay: '0.28s' }}
          >
            <span className="flex shrink-0 items-center pl-2 text-[#8B5CFF]">
              <Search className="h-6 w-6" aria-hidden="true" />
            </span>
            <input
              ref={inputRef}
              type="text"
              inputMode="search"
              enterKeyHint="search"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key !== 'Enter') return;
                e.preventDefault();
                if (deepFlat[0]) {
                  selectDeepResult(deepFlat[0]);
                  onClose();
                } else if (query) {
                  webExit(searchQuery);
                }
              }}
              placeholder="Search your cockpit…"
              aria-label="Search your cockpit records — screens, DEX workspaces, encyclopedia, Angels, Tribes, Earnings, API panel"
              aria-describedby="sso-search-hint"
              className="sso-h56 w-full min-w-0 flex-1 bg-transparent px-1 text-lg text-white  outline-none sm:text-lg"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  focusInput();
                }}
                aria-label="Clear search"
                className={`flex sso-h56 sso-w56 shrink-0 items-center justify-center rounded-2xl border-2 border-white/20 sso-t1  transition hover:border-white/40 hover:text-white ${FOCUS}`}
              >
                <X className="h-6 w-6" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setVoiceAttempted(true);
                startVoice();
              }}
              aria-pressed={listening}
              aria-label={
                listening
                  ? 'Listening — speak now'
                  : 'Talk to STAR using your voice'
              }
              className={`flex sso-h64 min-w-[72px] shrink-0 flex-col items-center justify-center gap-1 rounded-2xl border-2 px-3  transition ${FOCUS} ${
                listening
                  ? 'sso-listening border-[#8B5CFF]/60 bg-[#8B5CFF] text-white'
                  : 'border-[#8B5CFF]/60 bg-[#8B5CFF]/20 text-white hover:bg-[#8B5CFF]/25'
              }`}
            >
              <Mic className="h-6 w-6" aria-hidden="true" />
              <span className="text-xs font-bold leading-none">
                {listening ? 'Listening' : 'Talk'}
              </span>
            </button>
          </div>

          <p
            id="sso-search-hint"
            className="sso-rise mt-3 text-center text-sm leading-relaxed sso-t1"
            style={{ animationDelay: '0.34s' }}
          >
            Searching your cockpit records. Press Enter for the first
            match, or tap Search web to open a web search in a new tab.
          </p>

          <div aria-live="polite">
            {listening && (
              <p className="mt-3 rounded-2xl border-2 border-[#8B5CFF]/60 bg-[#8B5CFF]/15 px-4 py-3 text-center text-base font-bold text-white">
                Listening — speak now. STAR opens with what you say.
              </p>
            )}
            {voiceState === 'unavailable' && voiceAttempted && (
              <p className="mt-3 rounded-2xl border-2 border-[#FFB020]/50 bg-[#FFB020]/10 px-4 py-3 text-center text-base text-[#FFB020]">
                Voice input is not available in this browser — STAR
                cannot hear you here. Typing and the big buttons still work.
              </p>
            )}
            {notice && !listening && (
              <p className="mt-3 rounded-2xl border-2 border-[#00B7FF]/50 bg-[#00B7FF]/10 px-4 py-3 text-center text-base text-white">
                {notice}
              </p>
            )}
          </div>

          <div
            role="group"
            aria-label="Quick actions"
            className="sso-rise mt-6 flex flex-wrap justify-center gap-2"
            style={{ animationDelay: '0.4s' }}
          >
            {quickChips.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={chip.action}
                className={CHIP}
              >
                {chip.icon}
                {chip.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── Deep results ────────────────────────────────────────── */}
        {query && (
          <section aria-label="Cockpit search results" className="mt-8 min-w-0">
            <SectionHeading
              icon={<Search className="h-6 w-6" aria-hidden="true" />}
              title="In your cockpit"
              sub={
                deepResults.state === 'RESULTS'
                  ? `${deepResults.totalHits.toLocaleString()} recorded match${
                      deepResults.totalHits === 1 ? '' : 'es'
                    } · ${indexedTotal.toLocaleString()} records searched · showing top ${Math.min(12, deepFlat.length)}`
                  : deepResults.state === 'INDEX_NOT_LOADED'
                    ? 'Loading cockpit records…'
                    : `${indexedTotal.toLocaleString()} records searched`
              }
            />
            {deepResults.state === 'INDEX_NOT_LOADED' ? (
              <p
                role="status"
                className="mt-4 rounded-3xl border border-white/15 bg-white/[0.04] px-4 py-5 text-center text-base sso-t1"
              >
                Loading the record index — it loads on first search.
                Nothing is claimed until it lands.
              </p>
            ) : deepFlat.length > 0 ? (
              <ul className="mt-4 min-w-0 overflow-hidden rounded-3xl border border-white/15 sso-bg">
                {deepFlat.slice(0, 12).map((hit) => (
                  <li key={hit.id} className="border-b border-white/10 ">
                    <button
                      type="button"
                      onClick={() => {
                        selectDeepResult(hit);
                        onClose();
                      }}
                      aria-label={`Open ${hit.title}. ${hit.subtitle}. ${hit.provenance}. Truth state ${hit.truthState}.`}
                      className={`flex sso-h56 w-full min-w-0 items-center gap-3 px-3 py-2 text-left  transition hover:bg-white/10  sm:px-4 ${FOCUS}`}
                    >
                      <span
                        aria-hidden="true"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 font-mono text-xs font-bold"
                        style={{
                          color: hit.accent,
                          borderColor: `${hit.accent}66`,
                          backgroundColor: `${hit.accent}14`,
                        }}
                      >
                        {hit.kind.slice(0, 2).toUpperCase()}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-base font-bold leading-tight text-white sm:text-lg">
                          {hit.title}
                        </span>
                        <span className="block truncate text-sm leading-tight sso-t1">
                          {hit.subtitle}
                        </span>
                      </span>
                      <TruthChip truthState={hit.truthState} />
                      <ChevronRight
                        className="h-6 w-6 shrink-0 sso-t2"
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 rounded-3xl border border-white/15 bg-white/[0.04] px-4 py-5 text-center text-base leading-relaxed sso-t1">
                No recorded cockpit match for &ldquo;{query}&rdquo;.
                Nothing invented — try the web search below.
              </p>
            )}
            <button
              type="button"
              onClick={() => webExit(searchQuery)}
              className={`mt-3 flex sso-h56 w-full min-w-0 items-center gap-3 rounded-3xl border-2 border-[#00B7FF]/50 bg-[#00B7FF]/10 px-4 text-left  transition  ${FOCUS}`}
            >
              <Globe className="h-6 w-6 shrink-0 text-[#00B7FF]" aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate text-base font-bold text-white">
                Search the web for &ldquo;{query}&rdquo;
              </span>
              <span className="shrink-0 font-mono text-[10px] font-bold tracking-widest sso-t1">
                NEW TAB
              </span>
            </button>
          </section>
        )}

        {/* ── Pinned news ─────────────────────────────────────────── */}
        <section aria-label="Pinned news" className="mt-8 min-w-0">
          <div className="flex min-w-0 items-start gap-2">
            <div className="min-w-0 flex-1">
              <SectionHeading
                icon={<Newspaper className="h-6 w-6" aria-hidden="true" />}
                title="Your news"
                sub="Tap a card to search the web — opens web search, no live feed claimed."
              />
            </div>
            <button
              ref={moreBtnRef}
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-expanded={drawerOpen}
              aria-label="Edit pinned news categories"
              className={`flex sso-h56 sso-w56 shrink-0 items-center justify-center rounded-2xl border-2 border-white/25 bg-white/5 text-white  transition  ${FOCUS}`}
            >
              <MoreVertical className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>

          {pinnedNews.length > 0 ? (
            <ul
              aria-label="Pinned news categories"
              className="-mx-3 mt-5 flex  gap-3 overflow-x-auto px-4 pb-3  "
            >
              {pinnedNews.map((cat) => {
                const accent = cat.accent || '#00B7FF';
                return (
                  <li key={cat.id} className="shrink-0 ">
                    <button
                      type="button"
                      onClick={() => webExit(cat.query)}
                      aria-label={`${cat.label} news — opens a web search in a new tab`}
                      className={`flex sso-h128 w-44 flex-col gap-2 rounded-3xl border-2 border-white/15 bg-white/[0.04] p-4 text-left  transition hover:bg-white/10 ${FOCUS}`}
                      style={{ boxShadow: `inset 0 4px 0 ${accent}` }}
                    >
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 rounded-full"
                        style={{
                          backgroundColor: accent,
                          boxShadow: `0 0 10px ${accent}`,
                        }}
                      />
                      <span className="text-lg font-bold leading-tight text-white">
                        {cat.label}
                      </span>
                      <span className="line-clamp-2 min-w-0 text-sm leading-tight sso-t1">
                        {cat.query}
                      </span>
                      <span className="sso-mtauto flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#00B7FF]">
                        <Globe className="h-4 w-4" aria-hidden="true" />
                        Web search
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className={`mt-5 flex sso-h96 w-full items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-white/25 px-4 text-center text-base font-bold text-white  transition  ${FOCUS}`}
            >
              <Pin className="h-6 w-6 shrink-0 text-[#8B5CFF]" aria-hidden="true" />
              No news pinned yet — tap here to pin categories.
            </button>
          )}
        </section>

        {/* ── Extensions ──────────────────────────────────────────── */}
        <section
          ref={extensionsRef}
          tabIndex={-1}
          aria-label="Browser extensions"
          className="mt-8 min-w-0  outline-none"
        >
          <ExtensionsPanel />
        </section>

        <p className="mt-8 text-center text-sm leading-relaxed sso-t2">
          STAR prepares — you approve and sign. Nothing here spends,
          signs, connects an account, or claims data it does not have.
        </p>
      </div>

      {/* ── Pin editor drawer ─────────────────────────────────────── */}
      {drawerOpen && (
        <>
          <button
            type="button"
            aria-label="Close pin editor"
            onClick={closeDrawer}
            className="fixed inset-0 z-30  bg-black/60 backdrop-blur-sm"
          />
          <div
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Edit pinned news categories"
            className="sso-drawer fixed right-0 top-0 z-40 flex sso-dvh sso-drawerw min-w-0 flex-col border-l-2 border-white/20 sso-bg text-white shadow-2xl"
            style={{ backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)' }}
          >
            <div
              className="flex items-start gap-2 border-b border-white/10 px-4 pb-4"
              style={{ paddingTop: 'calc(1rem + env(safe-area-inset-top))' }}
            >
              <div className="min-w-0 flex-1">
                <h3 className="text-xl font-bold leading-tight">
                  Pin your news
                </h3>
                <p className="mt-1 text-sm leading-relaxed sso-t1">
                  Pinned categories show in Your news. Tapping one opens
                  a web search — no live feed claimed.
                </p>
              </div>
              <button
                ref={drawerCloseRef}
                type="button"
                onClick={closeDrawer}
                aria-label="Close pin editor"
                className={`flex sso-h56 sso-w56 shrink-0 items-center justify-center rounded-2xl border-2 border-white/25 text-white  transition  ${FOCUS}`}
              >
                <X className="h-6 w-6" aria-hidden="true" />
              </button>
            </div>

            {NEWS.length === 0 ? (
              <p className="px-4 py-5 text-base leading-relaxed sso-t1">
                No news categories recorded yet.
              </p>
            ) : (
              <ul className="min-w-0 flex-1   overflow-y-auto px-4">
                {NEWS.map((cat) => {
                  const isPinned = pinned.includes(cat.id);
                  const accent = cat.accent || '#00B7FF';
                  return (
                    <li
                      key={cat.id}
                      className="flex min-w-0 items-center gap-3 py-3"
                    >
                      <span
                        aria-hidden="true"
                        className="h-3 w-3 shrink-0 rounded-full"
                        style={{
                          backgroundColor: accent,
                          boxShadow: `0 0 10px ${accent}`,
                        }}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-base font-bold text-white">
                          {cat.label}
                        </span>
                        <span className="block truncate text-sm sso-t1">
                          {cat.query}
                        </span>
                      </span>
                      <button
                        type="button"
                        aria-pressed={isPinned}
                        aria-label={`${isPinned ? 'Unpin' : 'Pin'} ${cat.label} news`}
                        onClick={() =>
                          setPinned((prev) => safeTogglePinned(cat.id, prev))
                        }
                        className={`flex sso-h56 sso-w112 shrink-0 items-center justify-center gap-2 rounded-2xl border-2 px-4 text-base font-bold  transition ${FOCUS} ${
                          isPinned
                            ? 'border-[#8B5CFF]/60 bg-[#8B5CFF]/30 text-white'
                            : 'border-white/25 bg-white/[0.04] sso-t1  hover:text-white'
                        }`}
                      >
                        {isPinned ? (
                          <PinOff className="h-5 w-5" aria-hidden="true" />
                        ) : (
                          <Pin className="h-5 w-5" aria-hidden="true" />
                        )}
                        {isPinned ? 'Unpin' : 'Pin'}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}

            <div
              className="border-t border-white/10 px-4 pt-4"
              style={{
                paddingBottom: 'calc(1rem + env(safe-area-inset-bottom))',
              }}
            >
              <button
                type="button"
                onClick={closeDrawer}
                className={`flex sso-h56 w-full items-center justify-center rounded-2xl border-2 border-[#8B5CFF]/60 bg-[#8B5CFF]/25 text-base font-bold text-white  transition  ${FOCUS}`}
              >
                Done — {pinned.length} pinned
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default StarSearchOverlay;
