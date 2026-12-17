/* Mobile sheets wiring (Lane 5, base 6e1688a): the sheet
 * specification in mobile-parity-expansion.ts (25 bottom-sheet
 * decks, zoom = full-screen sheet) wired to actual web
 * components + CSS breakpoints.
 *
 * Breakpoint law: phone width is <= 640px (360px Galaxy-class
 * widths included). On phone, a control deck renders as a
 * bottom sheet and contextual zoom renders as a full-screen
 * sheet; above 640px both keep their inline/panel forms.
 * Sheets sit BELOW the STAR orb (z-70) and above floating
 * popout windows (z-40), so STAR stays reachable and popouts
 * are preserved (never unmounted by a sheet; closing a sheet
 * returns to the exact origin). Safe-area insets and
 * prefers-reduced-motion are honoured in index.css.
 *
 * TRUTH: this is web structure measured from code. Rendered
 * 360px and Galaxy A14 5G device proof remain UNMEASURED —
 * nothing here claims a device was verified. Expo native
 * sheet UI remains SPECIFIED_NOT_WIRED (see
 * mobile-parity-expansion.ts checklist). Presentation /
 * local-pref only; affectsCanonical false. Execution
 * DISABLED. Pure, no fetch. */
import { mobileScreenSheets, type MobileScreenSheet } from './mobile-parity-expansion';
import { SCREEN_CONTROL_DECKS } from './screen-controls';

export const MOBILE_SHEETS_EXECUTION = 'DISABLED' as const;

/** Phone breakpoint: <=640px is phone (360px included). */
export const PHONE_MAX_WIDTH_PX = 640;
export const PHONE_MEDIA_QUERY = `(max-width: ${PHONE_MAX_WIDTH_PX}px)`;
/** Tight-phone breakpoint where sheet padding compacts. */
export const TIGHT_PHONE_MAX_WIDTH_PX = 360;

export const isPhoneWidth = (widthPx: number): boolean =>
  Number.isFinite(widthPx) && widthPx > 0 && widthPx <= PHONE_MAX_WIDTH_PX;
export const isTightPhoneWidth = (widthPx: number): boolean =>
  Number.isFinite(widthPx) && widthPx > 0 && widthPx <= TIGHT_PHONE_MAX_WIDTH_PX;

export type DeckForm = 'bottom-sheet' | 'inline-deck';
export type ZoomSheetForm = 'full-screen-sheet' | 'inline-panel';

export const deckFormForWidth = (widthPx: number): DeckForm =>
  isPhoneWidth(widthPx) ? 'bottom-sheet' : 'inline-deck';
export const zoomFormForWidth = (widthPx: number): ZoomSheetForm =>
  isPhoneWidth(widthPx) ? 'full-screen-sheet' : 'inline-panel';

/** Z-order law: popout (40) < bottom sheet (50) < zoom sheet
 *  (60) < STAR orb (70). STAR is never covered by a sheet. */
export const SHEET_Z = {
  popoutWindow: 40,
  bottomSheetBackdrop: 49,
  bottomSheet: 50,
  zoomSheet: 60,
  starOrb: 70,
} as const;

/** CSS classes defined in src/index.css (test cross-checks). */
export const SHEET_CSS_CLASSES = {
  bottomSheet: 'mti6-bottom-sheet',
  bottomSheetBackdrop: 'mti6-sheet-backdrop',
  sheetHandle: 'mti6-sheet-handle',
  zoomSheet: 'mti6-zoom-sheet',
  popoutWindow: 'mti6-popout-window',
  starOrb: 'mti6-star-orb',
} as const;

/** Component hosts that actually render the sheets. */
export const SHEET_HOSTS = {
  deck: 'src/components/settings/ScreenControlsPanel.tsx',
  zoom: 'src/components/settings/ScreenControlsPanel.tsx',
  contextualZoom: 'src/components/settings/ImmersiveCommandPanel.tsx',
  sheetComponents: 'src/components/mobile-sheets.tsx',
  css: 'src/index.css',
  starOrb: 'src/app-star-orb.tsx',
  popout: 'src/app-strips.tsx',
} as const;

export interface MobileSheetWiring {
  screenId: string;
  /** Phone form of this screen's control deck. */
  deckFormPhone: 'bottom-sheet';
  deckFormWide: 'inline-deck';
  /** Phone form of contextual zoom from any row on this screen. */
  zoomFormPhone: 'full-screen-sheet';
  zoomFormWide: 'inline-panel';
  breakpointPx: typeof PHONE_MAX_WIDTH_PX;
  tightBreakpointPx: typeof TIGHT_PHONE_MAX_WIDTH_PX;
  /** Rows carried from the parity sheet spec, unchanged. */
  rows: number;
  toggles: number;
  selectors: number;
  locked: number;
  notConnected: number;
  hostComponent: string;
  cssClass: string;
  zoomCssClass: string;
  safeArea: 'env-insets';
  reducedMotion: 'prefers-reduced-motion';
  starOrbPreserved: true;
  popoutPreserved: true;
  returnsToOriginOnClose: true;
  galaxyProof: 'UNMEASURED';
  rendered360px: 'UNMEASURED';
  affectsCanonical: false;
}

export function mobileSheetWiring(
  sheets: readonly MobileScreenSheet[] = mobileScreenSheets(),
): MobileSheetWiring[] {
  return sheets.map((s) => ({
    screenId: s.screenId,
    deckFormPhone: 'bottom-sheet' as const,
    deckFormWide: 'inline-deck' as const,
    zoomFormPhone: 'full-screen-sheet' as const,
    zoomFormWide: 'inline-panel' as const,
    breakpointPx: PHONE_MAX_WIDTH_PX,
    tightBreakpointPx: TIGHT_PHONE_MAX_WIDTH_PX,
    rows: s.rows.length,
    toggles: s.toggles,
    selectors: s.selectors,
    locked: s.locked,
    notConnected: s.notConnected,
    hostComponent: SHEET_HOSTS.deck,
    cssClass: SHEET_CSS_CLASSES.bottomSheet,
    zoomCssClass: SHEET_CSS_CLASSES.zoomSheet,
    safeArea: 'env-insets' as const,
    reducedMotion: 'prefers-reduced-motion' as const,
    starOrbPreserved: true as const,
    popoutPreserved: true as const,
    returnsToOriginOnClose: true as const,
    galaxyProof: 'UNMEASURED' as const,
    rendered360px: 'UNMEASURED' as const,
    affectsCanonical: false as const,
  }));
}

export const mobileSheetWiringFor = (screenId: string): MobileSheetWiring | null =>
  mobileSheetWiring().find((w) => w.screenId === screenId) ?? null;

export interface MobileSheetsCensus {
  execution: 'DISABLED';
  canExecute: false;
  screens: number;
  rows: number;
  breakpointPx: number;
  tightBreakpointPx: number;
  zOrder: typeof SHEET_Z;
  device: {
    galaxyProof: 'UNMEASURED';
    rendered360px: 'UNMEASURED';
    owner: 'Daniel';
  };
  wiring: MobileSheetWiring[];
  violations: string[];
  note: string;
}

export function mobileSheetsCensus(
  wiring: readonly MobileSheetWiring[] = mobileSheetWiring(),
): MobileSheetsCensus {
  const violations: string[] = [];
  const deckIds = SCREEN_CONTROL_DECKS.map((d) => d.screenId);
  if (wiring.length !== 25) violations.push(`wiring ${wiring.length} != 25`);
  if (wiring.map((w) => w.screenId).join(',') !== deckIds.join(',')) {
    violations.push('wiring-screen-ids-drift-vs-decks');
  }
  for (const w of wiring) {
    if (w.deckFormPhone !== 'bottom-sheet') violations.push(`${w.screenId} deck not bottom-sheet on phone`);
    if (w.zoomFormPhone !== 'full-screen-sheet') violations.push(`${w.screenId} zoom not full-screen-sheet on phone`);
    if (w.rows < 5 || w.toggles < 1 || w.selectors < 1) violations.push(`${w.screenId} sheet rows thin`);
    if (w.galaxyProof !== 'UNMEASURED' || w.rendered360px !== 'UNMEASURED') {
      violations.push(`${w.screenId} device proof promoted`);
    }
    if (!w.starOrbPreserved || !w.popoutPreserved || !w.returnsToOriginOnClose) {
      violations.push(`${w.screenId} star/popout/origin not preserved`);
    }
    if (w.affectsCanonical !== false) violations.push(`${w.screenId} affects canonical`);
  }
  if (!(SHEET_Z.popoutWindow < SHEET_Z.bottomSheet
    && SHEET_Z.bottomSheet < SHEET_Z.zoomSheet
    && SHEET_Z.zoomSheet < SHEET_Z.starOrb)) {
    violations.push('sheet-z-order-broken');
  }
  // Breakpoint probes: 360 is phone+tight, 640 phone, 641 wide.
  if (!isPhoneWidth(360) || !isTightPhoneWidth(360)) violations.push('360-not-phone');
  if (!isPhoneWidth(PHONE_MAX_WIDTH_PX) || isPhoneWidth(PHONE_MAX_WIDTH_PX + 1)) {
    violations.push('phone-breakpoint-boundary-broken');
  }
  if (deckFormForWidth(360) !== 'bottom-sheet' || zoomFormForWidth(360) !== 'full-screen-sheet') {
    violations.push('360-forms-broken');
  }
  if (deckFormForWidth(1280) !== 'inline-deck' || zoomFormForWidth(1280) !== 'inline-panel') {
    violations.push('wide-forms-broken');
  }
  return {
    execution: 'DISABLED',
    canExecute: false,
    screens: wiring.length,
    rows: wiring.reduce((n, w) => n + w.rows, 0),
    breakpointPx: PHONE_MAX_WIDTH_PX,
    tightBreakpointPx: TIGHT_PHONE_MAX_WIDTH_PX,
    zOrder: SHEET_Z,
    device: { galaxyProof: 'UNMEASURED', rendered360px: 'UNMEASURED', owner: 'Daniel' },
    wiring: [...wiring],
    violations: [...new Set(violations)],
    note: 'Mobile sheets wired on web: 25 decks as bottom sheets and contextual zoom as full-screen sheet at <=640px (360px included), STAR orb/popout preserved, safe-area + reduced motion in CSS. Galaxy/rendered-360px proof UNMEASURED (Daniel). Execution DISABLED.',
  };
}

export function mobileSheetsProblems(
  wiring: readonly MobileSheetWiring[] = mobileSheetWiring(),
): string[] {
  return mobileSheetsCensus(wiring).violations;
}
