/* Lane 6 performance/accessibility adoption (2026-12-16).
 * Static + pure-module checks only: rendered focus order and
 * screen-reader behaviour stay UNMEASURED without a browser
 * run; bundle numbers come from scripts/bundle-budget.mjs on
 * a real build, never asserted from source size here. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, finish, WORKTREE } from './workforce-test-helpers.mjs';

const P = await loadBundled('src/perf-a11y.ts', 'perf-a11y');
const T = await loadBundled('src/tokens.ts', 'tokens');
const I = await loadBundled('src/immersive-command.ts', 'immersive-command-perf');
const S = await loadBundled('src/sound-zoom-adoption.ts', 'sound-zoom-perf');
const { check, report } = makeChecks('Perf/a11y adoption');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');

/* --- Contrast: computed from exact palette tokens --- */
check('validator clean (contrast + roving + alert equivalents)',
  P.perfA11yProblems().length === 0, P.perfA11yProblems().join(','));
check('every palette pair meets its WCAG floor, ratios finite',
  P.PALETTE_CONTRAST_PAIRS.length === 12
  && P.PALETTE_CONTRAST_PAIRS.every((pair) => {
    const r = P.contrastRatio(pair.fg, pair.bg);
    return Number.isFinite(r) && r >= pair.minRatio;
  }));
check('pairs use exact token values, no invented hexes', (() => {
  const tokenValues = new Set([
    ...Object.values(T.MTI6_COLORS), T.MTI6_CHART.watch, '#000000',
  ]);
  return P.PALETTE_CONTRAST_PAIRS.every(
    (pair) => tokenValues.has(pair.fg) && tokenValues.has(pair.bg));
})());
check('contrast math sanity: white/black 21:1, same colour 1:1, bad hex NaN',
  Math.abs(P.contrastRatio('#FFFFFF', '#000000') - 21) < 0.01
  && P.contrastRatio('#101010', '#101010') === 1
  && Number.isNaN(P.contrastRatio('cyan', '#101010')));

/* --- Keyboard: roving tabindex math --- */
check('roving arrows wrap, Home/End jump, Tab untouched, empty null',
  P.rovingIndex(0, 'ArrowRight', 3) === 1
  && P.rovingIndex(2, 'ArrowRight', 3) === 0
  && P.rovingIndex(0, 'ArrowLeft', 3) === 2
  && P.rovingIndex(1, 'ArrowDown', 3) === 2
  && P.rovingIndex(1, 'ArrowUp', 3) === 0
  && P.rovingIndex(2, 'Home', 3) === 0
  && P.rovingIndex(0, 'End', 3) === 2
  && P.rovingIndex(0, 'Tab', 3) === null
  && P.rovingIndex(0, 'Enter', 3) === null
  && P.rovingIndex(0, 'ArrowRight', 0) === null);

/* --- Visible alert equivalents mirror the alert scale --- */
check('alert equivalents mirror ALERT_LEVELS level+priority exactly',
  P.ALERT_EQUIVALENTS.length === I.ALERT_LEVELS.length
  && P.ALERT_EQUIVALENTS.every((a, i) => a.level === I.ALERT_LEVELS[i].level
    && a.priority === I.ALERT_LEVELS[i].priority
    && a.text.includes(a.level) && a.text.includes(`priority ${a.priority}`)));
check('unknown alert level still gets text, never colour/sound only',
  P.visibleAlertEquivalent('mystery').includes('never colour or sound alone'));

/* --- Sound-off / quiet / reduced-motion respect --- */
check('silence equivalents: muted/volume-off/quiet/reduced-zoom named, none = null',
  /muted/.test(P.silenceVisibleEquivalent({ muted: true }))
  && /volume is off/.test(P.silenceVisibleEquivalent({ volumeOff: true }))
  && /Quiet mode/.test(P.silenceVisibleEquivalent({ quietMode: true }))
  && /Reduced motion/.test(P.silenceVisibleEquivalent({ reducedMotion: true, zoomCue: true }))
  && P.silenceVisibleEquivalent({ reducedMotion: true }) === null
  && P.silenceVisibleEquivalent({}) === null);
check('adoption gate agrees: mute/volume-off/quiet silence, critical breaks quiet',
  (() => {
    const armed = { ...S.DEFAULT_ADOPTION_PREFS, armed: true };
    return S.cueForScreenEvent('globe', 'tap', { ...armed, muted: true }).play === false
      && S.cueForScreenEvent('globe', 'tap', { ...armed, volume: 'off' }).play === false
      && S.cueForAlert('security', 'caution', { ...armed, quietMode: true }).play === false
      && S.cueForAlert('security', 'critical', { ...armed, quietMode: true }, { active: true }).play === true
      && S.cueForScreenEvent('globe', 'zoom-in', { ...armed, reducedMotion: true }).play === false
      && S.cueForScreenEvent('globe', 'tap', { ...armed, reducedMotion: true }).play === true;
  })());
check('every silent decision still carries a visible equivalent',
  (() => {
    const armed = { ...S.DEFAULT_ADOPTION_PREFS, armed: true };
    return [
      S.cueForScreenEvent('globe', 'tap', { ...armed, muted: true }),
      S.cueForAlert('security', 'high', { ...armed, volume: 'off' }),
      S.cueForScreenEvent('nope', 'tap', armed),
    ].every((d) => d.play === false && d.visibleEquivalent.length > 0);
  })());

/* --- Shared primitives: semantics + memoization --- */
const shared = read('src/screens/shared.tsx');
check('ScrollSelector is radiogroup/radio with aria-checked + roving tabindex + arrows',
  shared.includes('role="radiogroup"') && shared.includes('role="radio"')
  && shared.includes('aria-checked={activeId === o.id}')
  && shared.includes('tabIndex={i === tabbable ? 0 : -1}')
  && shared.includes('rovingIndex(') && shared.includes('onKeyDown'));
check('TabBar tabs expose role/aria-selected/roving tabindex',
  shared.includes('role="tablist"') && shared.includes('role="tab"')
  && shared.includes('aria-selected={active === t}'));
check('ToggleSwitch stays role=switch aria-checked labelled',
  shared.includes('role="switch"') && shared.includes('aria-checked={checked}')
  && shared.includes('aria-label={label}'));
check('hot primitives memoized (toggle/selector/tab/badge/pill)',
  (shared.match(/React\.memo/g) || []).length >= 5);
check('ProgressRing is a real progressbar with value bounds',
  shared.includes('role="progressbar"') && shared.includes('aria-valuenow={clamped}')
  && shared.includes('aria-valuemin={0}') && shared.includes('aria-valuemax={100}'));

/* --- Zoom sheet focus management + visible equivalents --- */
const immersive = read('src/components/settings/ImmersiveCommandPanel.tsx');
check('zoom bubbles: group, aria-expanded/controls, sheet labelled region',
  immersive.includes('role="group"') && immersive.includes('aria-expanded={zoom?.id === b}')
  && immersive.includes('aria-controls="mti6-zoom-sheet"')
  && immersive.includes('id="mti6-zoom-sheet"') && immersive.includes('aria-labelledby="mti6-zoom-sheet-title"'));
check('zoom sheet focus: heading focused on open, Escape closes, focus returns to bubble',
  immersive.includes('sheetTitleRef.current?.focus()')
  && immersive.includes("e.key === 'Escape'")
  && immersive.includes('bubbleRefs.current'));
check('aria-live status announces zoom/preview/silence (visible equivalent)',
  immersive.includes('aria-live="polite"') && immersive.includes('role="status"')
  && immersive.includes('silenceVisibleEquivalent'));
check('preview never overrides sound-off/quiet (no forced enable)',
  !immersive.includes('enabled: true, volume: prefs.volumes.master')
  && immersive.includes('prefs.volumes.master === \'off\''));
check('alert chips are a labelled list with text equivalents, not colour only',
  immersive.includes('aria-label="Alert priority levels"')
  && immersive.includes('visibleAlertEquivalent(a.level)'));
check('reduced motion drops zoom scale/transition in panel',
  immersive.includes('prefs.reducedMotion ? \'\' : \'transition-transform duration-300\''));

const controls = read('src/components/settings/ScreenControlsPanel.tsx');
check('screen zoom rows: aria-expanded/controls, Escape, focus return, live status',
  controls.includes('aria-expanded={focus?.id === c.id}')
  && controls.includes('aria-controls="mti6-screen-zoom-sheet"')
  && controls.includes("e.key === 'Escape'")
  && controls.includes('aria-live="polite"'));
check('screen controls respect reduced motion + sound-off visibly',
  controls.includes('loadStudioPrefs') && controls.includes('reducedMotion')
  && controls.includes('silenceVisibleEquivalent'));

/* --- Code-split heavy panels + memoization --- */
const settings = read('src/worlds/OtherWorlds-settings.tsx');
check('heavy settings panels lazy/code-split with status fallback',
  settings.includes("lazy(() => import('../components/settings/ImmersiveCommandPanel')")
  && settings.includes("lazy(() => import('../components/settings/ScreenControlsPanel')")
  && settings.includes('role="status"') && settings.includes('<Suspense'));
check('panels memoized, option lists memoized/module-level',
  immersive.includes('React.memo') && controls.includes('React.memo')
  && immersive.includes('useMemo') && controls.includes('useMemo'));

/* --- CSS: reduced motion + forced colours stay honoured --- */
const css = read('src/index.css');
check('CSS reduced-motion kills animation/transition/snap; forced-colors focus',
  css.includes('@media (prefers-reduced-motion: reduce)')
  && css.includes('scroll-snap-type: none')
  && css.includes('@media (forced-colors: active)')
  && css.includes('outline: 2px solid Highlight'));

check('execution still disabled, no canonical claim in helpers',
  S.EXECUTION_STATE === 'DISABLED'
  && read('src/perf-a11y.ts').includes('Nothing here touches canonical'));

finish(report);
