// Split from src/App.tsx (v265) — move-only refactor, no behaviour change.
// The public API is unchanged: see src/App.tsx (barrel).
import { useEffect, useMemo, useRef, useState } from 'react';
import { applyAppearance, loadAppearance, saveAppearance, type AppearanceSettings } from './appearance';
import { isVerifiedActiveAlert, loadAngelStore } from './angel-security';
import { checkLockStatus, type LockState } from './owner-lock';
import { ViewMode, ExecutionMode, WorldId, FloatingWin, WORLDS } from './app-types';

export function useAppShellState() {
  const [activeWorld, setActiveWorld] = useState<WorldId>('globe');
  const [viewMode, setViewMode] = useState<ViewMode>('All');
  const [executionMode, setExecutionMode] = useState<ExecutionMode>('Read-Only');
  // v223 — Visual Universe: the Appearance Studio's settings live
  // here, apply live (no save step) and persist. The Studio screen
  // edits them; the shell (orb, windows, particles, mood) reads them.
  const [appearance, setAppearanceState] = useState<AppearanceSettings>(loadAppearance);
  const updateAppearance = (next: AppearanceSettings) => {
    setAppearanceState(next);
    saveAppearance(next);
    applyAppearance(next);
  };
  // Dynamic Living World mood — driven ONLY by real state: red
  // ONLY for a verified active alert (canonical
  // isVerifiedActiveAlert); CONFIRMED (not yet active)
  // is amber ('confirmed' mood), never red.
  // Profit mood has no live source and is never faked. Re-checked
  // whenever the user navigates or changes appearance.
  const mood = useMemo(() => {
    if (!appearance.dynamicMood) return 'normal';
    try {
      const store = loadAngelStore();
      const activeCritical = store.alerts.some((a) => isVerifiedActiveAlert(a));
      if (activeCritical) return 'alert';
      const confirmed = store.alerts.some((a) => a.state === 'CONFIRMED');
      return confirmed ? 'confirmed' : 'normal';
    } catch {
      return 'normal';
    }
  }, [appearance.dynamicMood, activeWorld]);
  const particleCount = !appearance.particlesEnabled
    ? 0
    : appearance.effectsLevel === 'minimal'
      ? 8
      : appearance.effectsLevel === 'standard'
        ? 16
        : appearance.effectsLevel === 'enhanced'
          ? 32
          : appearance.effectsLevel === 'cinematic'
            ? 56
            : 96;

  const [floatingWindows, setFloatingWindows] = useState<FloatingWin[]>([]);
  const [accountsOpen, setAccountsOpen] = useState<boolean>(false);
  const [starOrbOpen, setStarOrbOpen] = useState<boolean>(false);
  // Phase 2 top bar state: the ☰ menu panel, and the screen search
  // (scope: the 25 cockpit screens — named in the UI, see renderSearchField).
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  // v247 — the pinned Netlify screen overlay (first pinned screen).
  const [netlifyOpen, setNetlifyOpen] = useState<boolean>(false);

  // v248 part 1 — owner lock. checkLockStatus is the authority: the
  // app opens as today when no lock hash is configured ('not-set-up'),
  // and stays behind the lock screen when one is ('locked') until
  // BOTH the Google step and the password step pass this session.
  // An unreachable gateway fails closed (locked + unreachable).
  const [lockState, setLockState] = useState<LockState>('checking');
  const [lockUnreachable, setLockUnreachable] = useState(false);
  useEffect(() => {
    let live = true;
    checkLockStatus().then((r) => {
      if (!live) return;
      setLockState(r.state);
      setLockUnreachable(r.unreachable);
    });
    return () => {
      live = false;
    };
  }, []);

  const activeRailBtnRef = useRef<HTMLButtonElement | null>(null);

  const visibleWorlds = useMemo(() => {
    if (viewMode === 'Standard') return WORLDS.filter((w) => w.tier === 'Standard');
    if (viewMode === 'Advanced') return WORLDS.filter((w) => w.tier === 'Advanced' || w.id === 'globe');
    return WORLDS;
  }, [viewMode]);

  // Keep the active screen centred in the rail whenever it changes.
  // Guarded: some environments (jsdom, older engines) have no
  // scrollIntoView — centring is an enhancement, never a requirement.
  useEffect(() => {
    const el = activeRailBtnRef.current;
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    }
  }, [activeWorld, viewMode]);

  const handleSelectWorld = (worldId: string) => {
    const match = WORLDS.find((w) => w.id === worldId);
    if (match) {
      setActiveWorld(match.id);
      return;
    }
    if (worldId === 'wallet' || worldId === 'urban-wallet') setActiveWorld('wallet');
    else if (worldId === 'bots' || worldId === 'bot-operations') setActiveWorld('bots');
    // Unknown id (Lane 10): pass it through so WorldContent's
    // named UNKNOWN WORLD banner shows exactly what was
    // requested above the globe — never a silent globe landing
    // that pretends the requested world opened.
    else setActiveWorld(worldId as WorldId);
  };

  /** Menu navigation: the menu shows everything, so a target outside
   *  the current view-mode filter first widens the filter to All. */
  const selectFromMenu = (id: WorldId) => {
    if (!visibleWorlds.some((w) => w.id === id)) setViewMode('All');
    setActiveWorld(id);
    setMenuOpen(false);
  };

  const openFloatingWindow = (id: WorldId) => {
    const def = WORLDS.find((w) => w.id === id);
    if (!def) return;
    setFloatingWindows((prev) => {
      if (prev.some((w) => w.id === id)) return prev;
      return [...prev, { id, title: def.label, minimized: false }];
    });
  };

  const closeFloatingWindow = (id: WorldId) => {
    setFloatingWindows((prev) => prev.filter((w) => w.id !== id));
  };

  const toggleMinimizeWindow = (id: WorldId) => {
    setFloatingWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, minimized: !w.minimized } : w)),
    );
  };

  return { activeWorld, setActiveWorld, viewMode, setViewMode, executionMode, setExecutionMode, appearance, updateAppearance, mood, particleCount, floatingWindows, accountsOpen, setAccountsOpen, starOrbOpen, setStarOrbOpen, menuOpen, setMenuOpen, netlifyOpen, setNetlifyOpen, lockState, setLockState, lockUnreachable, activeRailBtnRef, visibleWorlds, handleSelectWorld, selectFromMenu, openFloatingWindow, closeFloatingWindow, toggleMinimizeWindow };
}
