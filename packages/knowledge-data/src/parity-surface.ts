/**
 * Track 6 mobile/tablet parity contract (2026-12-13), landed on
 * development from the coordinator draft with two integration
 * fixes against base 34f65e6: globeSize preserves the landed
 * mobile sizing (560/500/320/300, width*0.78, height*0.58) and
 * earnings categories use the canonical names from
 * earnings-world.ts. Single home: web src/parity-surface.ts and
 * mobile/src/theme/responsive.ts both re-export it, neither
 * copies it. Pure logic only: no React, no React Native,
 * no DOM, no fetch — so the parity harness can prove every rule
 * headlessly and phone/tablet/web cannot drift.
 *
 * Truth law: this module owns layout/state *rules* only. It holds
 * no prices, balances, earnings, bot activity or telemetry, and it
 * never turns UNAVAILABLE into zero or a demo state into live.
 */

// ---------------------------------------------------------------- bands
// Move of mobile/src/theme/responsive.ts into the shared home.
// Mobile keeps a shim re-exporting this file; web imports it for
// its A-E band checks instead of re-deriving breakpoints.

export type ResponsiveBand = 'phone' | 'compact' | 'tablet' | 'large';

export interface ResponsiveLayout {
  band: ResponsiveBand;
  width: number;
  height: number;
  isLandscape: boolean;
  isTablet: boolean;
  columns: number;
  contentMaxWidth: number | undefined;
  contentPadding: number;
  globeSize: number;
  tabPosition: 'bottom' | 'left';
  starSheet: 'bottom' | 'right';
  starSheetWidth: number | undefined;
  edgeTabs: 'strip' | 'rails';
  /** Crypto 58: single column phone, list+detail two-pane tablet. */
  cryptoPanes: 'single' | 'two-pane';
  /** Globe: deck below globe phone, overlay sheet tablet. */
  globeDeck: 'below' | 'overlay';
}

export function bandForWidth(width: number): ResponsiveBand {
  if (width >= 1200) return 'large';
  if (width >= 840) return 'tablet';
  if (width >= 600) return 'compact';
  return 'phone';
}

export function layoutFor(width: number, height: number): ResponsiveLayout {
  const band = bandForWidth(width);
  const isTablet = band === 'tablet' || band === 'large';
  const columns = band === 'large' ? 4 : band === 'tablet' ? 3 : band === 'compact' ? 2 : 1;
  return {
    band,
    width,
    height,
    isLandscape: width > height,
    isTablet,
    columns,
    contentMaxWidth:
      band === 'large' ? 1180 : band === 'tablet' ? 960 : band === 'compact' ? 720 : undefined,
    contentPadding: isTablet ? 24 : 16,
    // One-viewport Globe: diameter bounded by BOTH axes so the
    // globe + in-map edge toggles fit without scrolling past it.
    globeSize: Math.round(
      Math.min(
        band === 'large' ? 560 : isTablet ? 500 : band === 'compact' ? 320 : 300,
        width * 0.78,
        height * 0.58,
      ),
    ),
    tabPosition: isTablet ? 'left' : 'bottom',
    starSheet: isTablet ? 'right' : 'bottom',
    starSheetWidth: isTablet ? Math.min(480, Math.round(width * 0.46)) : undefined,
    edgeTabs: isTablet ? 'rails' : 'strip',
    cryptoPanes: isTablet ? 'two-pane' : 'single',
    globeDeck: isTablet ? 'overlay' : 'below',
  };
}

export function cellWidth(layout: ResponsiveLayout, gap: number): number {
  const usable = Math.min(layout.width, layout.contentMaxWidth ?? layout.width);
  const inner = usable - layout.contentPadding * 2;
  return Math.floor((inner - gap * (layout.columns - 1)) / layout.columns);
}

// ------------------------------------------------------- STAR launcher
// Owner ruling 2026-12-12: purple idle, electric blue active,
// red urgent. Red is reserved: ONLY a confirmed-and-active alert
// may turn the launcher (or the map) red — never a demo state.

export type StarLauncherState = 'idle' | 'active' | 'urgent';

export interface StarLauncherInput {
  panelOpen: boolean;
  /** True only for a CONFIRMED, currently-active alert. */
  confirmedActiveAlert: boolean;
}

export function starLauncherState(input: StarLauncherInput): StarLauncherState {
  if (input.confirmedActiveAlert) return 'urgent';
  return input.panelOpen ? 'active' : 'idle';
}

/** Colour token names; each surface maps tokens to its palette. */
export const STAR_LAUNCHER_TOKEN: Record<StarLauncherState, string> = {
  idle: 'star-violet', // web violet #8B5CFF = STAR/AI, never a status colour
  active: 'star-electric-blue',
  urgent: 'alert-red-confirmed-only',
};

/**
 * Focus Mode contract: opening STAR preserves the workspace
 * exactly (faded/blurred behind), closing restores it bit-for-bit.
 * The snapshot is opaque state owned by the caller; this rule
 * only forbids mutating it while focus is open.
 */
export interface FocusSession<S> {
  preserved: S;
  open: boolean;
}

export function openFocus<S>(workspace: S): FocusSession<S> {
  return { preserved: workspace, open: true };
}

export function closeFocus<S>(session: FocusSession<S>): S {
  return session.preserved;
}

// ------------------------------------------------------------ Crypto 58
// 58 selectable screens around the Crypto Globe; selected pops
// large in the middle; sub-layers pop/pin/resize in-session only
// (never persisted as truth, never fake XP). IDs come from the
// existing crypto-workspaces registry — this module invents none.

export const CRYPTO_WORKSPACE_COUNT = 58;

export interface CryptoPopState {
  selectedId: string | null;
  pinnedIds: readonly string[];
}

export function cryptoPopViolations(
  registryIds: readonly string[],
  state: CryptoPopState,
): string[] {
  const out: string[] = [];
  if (registryIds.length !== CRYPTO_WORKSPACE_COUNT) {
    out.push(`registry has ${registryIds.length} workspaces, expected 58`);
  }
  if (new Set(registryIds).size !== registryIds.length) out.push('duplicate workspace ids');
  if (state.selectedId !== null && !registryIds.includes(state.selectedId)) {
    out.push(`selected id not in registry: ${state.selectedId}`);
  }
  for (const id of state.pinnedIds) {
    if (!registryIds.includes(id)) out.push(`pinned id not in registry: ${id}`);
  }
  return out;
}

export function togglePin(state: CryptoPopState, id: string): CryptoPopState {
  return {
    selectedId: state.selectedId,
    pinnedIds: state.pinnedIds.includes(id)
      ? state.pinnedIds.filter((p) => p !== id)
      : [...state.pinnedIds, id],
  };
}

// ------------------------------------------------------------- Earnings
// D4 ruling (2026-11-23): 3 categories are place-bound, 5 carry a
// pin ONLY from a specific recorded opportunity's real location,
// the other 12 NEVER carry location. No pin without provenance;
// totals stay UNAVAILABLE ("—") until a financial authority connects.

/* Canonical category names, verbatim from EARNINGS_LOCATION_RULES
 * in earnings-world.ts (the D4 rule table's single home). */
export const EARNINGS_PLACE_BOUND = [
  'Gig Economy Opportunities',
  'Local Money-Making Opportunities',
  'Rental Opportunities',
] as const;

export const EARNINGS_RECORDED_LOCATION_ONLY = [
  'Freelance Opportunities',
  'Side Hustles',
  'Commerce Opportunities',
  'Content Creation Earnings',
  'AI Service Opportunities',
] as const;

export type EarningsPinRule = 'place-bound' | 'recorded-only' | 'never';

export function earningsPinRule(category: string): EarningsPinRule {
  if ((EARNINGS_PLACE_BOUND as readonly string[]).includes(category)) return 'place-bound';
  if ((EARNINGS_RECORDED_LOCATION_ONLY as readonly string[]).includes(category)) {
    return 'recorded-only';
  }
  return 'never';
}

export function earningsPinAllowed(
  category: string,
  recordedLocation: string | null,
): boolean {
  const rule = earningsPinRule(category);
  if (rule === 'never') return false;
  // Both remaining rules still require a real recorded location;
  // a category alone never fabricates a pin.
  return recordedLocation !== null && recordedLocation.trim().length > 0;
}

// --------------------------------------------------------------- Search
// Universal Search spec (2026-11-15): ONE governed system; MANUAL
// search and BOT RESEARCH are separate workflows with origin
// labels; bot:/onion: prefixes stay blocked until their phases;
// .onion is never fetched normally; no secrets in frontend.

export type SearchOrigin = 'manual' | 'bot-research';

export interface SearchGate {
  allowed: boolean;
  origin: SearchOrigin;
  reason: string;
}

export function searchGate(rawQuery: string, origin: SearchOrigin): SearchGate {
  const q = rawQuery.trim().toLowerCase();
  if (q.length === 0) return { allowed: false, origin, reason: 'empty query' };
  if (q.startsWith('onion:') || q.includes('.onion')) {
    return { allowed: false, origin, reason: 'onion phase not open; never fetched normally' };
  }
  if (q.startsWith('bot:') && origin !== 'bot-research') {
    return { allowed: false, origin, reason: 'bot: prefix requires bot-research workflow' };
  }
  if (origin === 'bot-research' && !q.startsWith('bot:')) {
    return { allowed: false, origin, reason: 'bot research must carry its origin label' };
  }
  return { allowed: true, origin, reason: 'governed search' };
}

// ------------------------------------------- Visual / a11y floors
// Same setup on phone, tablet and web (Daniel 2026-12-12 tablet
// parity + 2026-12-13 visual/a11y slices): interactive targets
// never below 44, text never below 10, and the floating STAR
// launcher always clears the tab bar / home indicator. These
// are layout rules only — no state, no data, no live claim.

export const TOUCH_TARGET_MIN = 44;
export const TEXT_SIZE_FLOOR = 10;
/** Bottom tab bar height before the device safe-area inset. */
export const TAB_BAR_HEIGHT = 60;

export interface LauncherClearance {
  bottom: number;
  right: number;
}

/**
 * STAR launcher offset from the bottom-right corner. Phone:
 * above the bottom tab bar (60 + 32 gap) plus the bottom
 * safe-area inset (gesture bar / home indicator), so the orb
 * never sits under system chrome in portrait or landscape.
 * Tablet/large: left rail instead of bottom tabs, so a flat
 * 24 margin plus insets. At zero insets this preserves the
 * landed offsets exactly (phone 92/16, tablet 24/24).
 */
export function launcherClearance(
  layout: ResponsiveLayout,
  safeBottom = 0,
  safeRight = 0,
): LauncherClearance {
  const bottomInset = Math.max(0, safeBottom);
  const rightInset = Math.max(0, safeRight);
  return layout.isTablet
    ? { bottom: 24 + bottomInset, right: 24 + rightInset }
    : { bottom: TAB_BAR_HEIGHT + 32 + bottomInset, right: 16 + rightInset };
}

/** Bottom tab bar total height including the safe-area inset,
 *  so tab labels/targets are never crowded by system chrome. */
export function tabBarHeightWithInset(safeBottom = 0): number {
  return TAB_BAR_HEIGHT + Math.max(0, safeBottom);
}
