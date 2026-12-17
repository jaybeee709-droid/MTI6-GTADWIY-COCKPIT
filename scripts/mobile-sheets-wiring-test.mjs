// Mobile sheets wiring — 25 decks bottom-sheet + zoom
// full-screen sheet at phone widths, wired to real
// components/CSS; Galaxy proof stays UNMEASURED.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('mobile-sheets-wiring');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/mobile-sheets.ts', 'mobile-sheets');
const c = m.mobileSheetsCensus();
console.log('mobile-sheets:', { screens: c.screens, rows: c.rows, bp: c.breakpointPx });

check('census: 25 screens, rows>0, execution DISABLED, no violations',
  c.screens === 25 && c.rows > 100 && c.execution === 'DISABLED'
  && c.canExecute === false && c.violations.length === 0, c.violations.join(','));
check('breakpoints: 360 phone+tight, 640 phone, 641 wide, 1280 wide',
  m.isPhoneWidth(360) && m.isTightPhoneWidth(360) && m.isPhoneWidth(640)
  && !m.isPhoneWidth(641) && !m.isPhoneWidth(1280) && !m.isPhoneWidth(0)
  && m.PHONE_MEDIA_QUERY === '(max-width: 640px)');
check('forms: 360 bottom/full-screen sheet, wide inline deck/panel',
  m.deckFormForWidth(360) === 'bottom-sheet' && m.zoomFormForWidth(360) === 'full-screen-sheet'
  && m.deckFormForWidth(1280) === 'inline-deck' && m.zoomFormForWidth(1280) === 'inline-panel');
check('every wiring row: phone forms, safe-area, reduced motion, preserved, UNMEASURED',
  c.wiring.every((w) => w.deckFormPhone === 'bottom-sheet'
    && w.zoomFormPhone === 'full-screen-sheet' && w.breakpointPx === 640
    && w.tightBreakpointPx === 360 && w.safeArea === 'env-insets'
    && w.reducedMotion === 'prefers-reduced-motion' && w.starOrbPreserved
    && w.popoutPreserved && w.returnsToOriginOnClose
    && w.galaxyProof === 'UNMEASURED' && w.rendered360px === 'UNMEASURED'
    && w.affectsCanonical === false && w.toggles >= 1 && w.selectors >= 1));
check('wiringFor resolves known, null unknown; ids unique',
  m.mobileSheetWiringFor('globe')?.screenId === 'globe'
  && m.mobileSheetWiringFor('nope') === null
  && new Set(c.wiring.map((w) => w.screenId)).size === 25);
check('z-order popout<backdrop<bottom<zoom<STAR orb',
  m.SHEET_Z.popoutWindow < m.SHEET_Z.bottomSheetBackdrop
  && m.SHEET_Z.bottomSheetBackdrop < m.SHEET_Z.bottomSheet
  && m.SHEET_Z.bottomSheet < m.SHEET_Z.zoomSheet
  && m.SHEET_Z.zoomSheet < m.SHEET_Z.starOrb && m.SHEET_Z.starOrb === 70);
check('device proof UNMEASURED, owner Daniel (never device-verified)',
  c.device.galaxyProof === 'UNMEASURED' && c.device.rendered360px === 'UNMEASURED'
  && c.device.owner === 'Daniel' && !/device-verified|Galaxy verified/i.test(c.note));

// Wired to actual components + CSS (source cross-checks).
const css = read('src/index.css');
check('CSS: sheet classes, 640/360 breakpoints, safe-area, reduced motion, z 49/50/60/70',
  ['.mti6-bottom-sheet', '.mti6-zoom-sheet', '.mti6-sheet-backdrop',
    '.mti6-sheet-handle', '.mti6-popout-window', '.mti6-star-orb',
    '@media (max-width: 640px)', '@media (max-width: 360px)',
    'env(safe-area-inset-bottom)', 'env(safe-area-inset-top)',
    'env(safe-area-inset-left)', 'env(safe-area-inset-right)',
    'z-index: 49', 'z-index: 50', 'z-index: 60', 'z-index: 70',
    '100dvh'].every((t) => css.includes(t))
  && /prefers-reduced-motion: reduce\) \{\s*\.mti6-bottom-sheet/.test(css));
const comp = read('src/components/mobile-sheets.tsx');
check('components: usePhoneWidth matchMedia, BottomSheet/ZoomSheet dialogs, Esc+focus return',
  comp.includes('PHONE_MEDIA_QUERY') && comp.includes('matchMedia')
  && comp.includes('data-mobile-sheet="bottom-sheet"')
  && comp.includes('data-mobile-sheet="full-screen-sheet"')
  && comp.includes('data-mobile-sheet="inline-panel"')
  && comp.includes('role="dialog"') && comp.includes("e.key === 'Escape'")
  && comp.includes('opener.focus()'));
const deck = read('src/components/settings/ScreenControlsPanel.tsx');
check('deck host wired: phone trigger, BottomSheet deck, ZoomSheet focus, wiring map read',
  deck.includes('usePhoneWidth') && deck.includes('<BottomSheet')
  && deck.includes('<ZoomSheet') && deck.includes('data-mobile-sheet-trigger="bottom-sheet"')
  && deck.includes('mobileSheetWiringFor') && deck.includes('Galaxy proof UNMEASURED'));
const imm = read('src/components/settings/ImmersiveCommandPanel.tsx');
check('contextual zoom wired: isPhoneWidth feeds makeZoomWindow, ZoomSheet renders',
  imm.includes('isPhoneWidth(window.innerWidth)') && imm.includes('<ZoomSheet')
  && imm.includes('full-screen-sheet'));
check('STAR orb + popout preserved hooks in shell components',
  read('src/app-star-orb.tsx').includes('mti6-star-orb')
  && read('src/app-star-orb.tsx').includes('safe-area-inset-bottom')
  && read('src/app-strips.tsx').includes('mti6-popout-window')
  && read('src/app-strips.tsx').includes('mti6-float-win'));
check('parity checklist still honest: Expo SPECIFIED_NOT_WIRED, web wiring noted',
  read('src/mobile-parity-expansion.ts').includes('SPECIFIED_NOT_WIRED')
  && read('src/mobile-parity-expansion.ts').includes('Web bottom-sheet wiring landed'));

// Negative controls: validator must bite.
const promoted = c.wiring.map((w, i) => i === 0 ? { ...w, galaxyProof: 'VERIFIED' } : w);
check('negative: promoting Galaxy proof bites',
  m.mobileSheetsProblems(promoted).some((v) => v.includes('device proof promoted')));
const wrongForm = c.wiring.map((w, i) => i === 0 ? { ...w, zoomFormPhone: 'inline-panel' } : w);
check('negative: zoom not full-screen on phone bites',
  m.mobileSheetsProblems(wrongForm).some((v) => v.includes('zoom not full-screen')));
check('negative: dropping a screen bites (24 != 25 + id drift)',
  m.mobileSheetsProblems(c.wiring.slice(1)).length >= 2);

check('pure module, no fetch, doc honest UNMEASURED',
  !/from 'node:|fetch\(|process\.env/.test(read('src/mobile-sheets.ts'))
  && fetchCalls === 0
  && read('docs/MOBILE-SHEETS-WIRING.md').includes('UNMEASURED')
  && read('docs/MOBILE-SHEETS-WIRING.md').includes('SPECIFIED_NOT_WIRED'));
finish(report());
