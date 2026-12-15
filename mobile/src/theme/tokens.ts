/**
 * MTI6 Mobile Cockpit — design tokens (single source of truth).
 *
 * Values mirror the web cockpit's canonical tokens in css/style.css
 * (:root dark theme — the --mti6-* semantic set plus the Phase B
 * responsive tokens), so the phone interface speaks the same visual
 * language as the desktop/web command deck:
 *  - black/dark command-deck foundation
 *  - electric blue (#00B7FF) = live/focus/active system color
 *  - red (#FF3B30) = CONFIRMED active-critical ONLY, never decoration
 *  - violet (#8B5CFF) = STAR/bot identity, never a status color
 *  - green (#32D74B) = profits/verified only; amber (#FFB020)
 *    = warning/paper; dark base #050505 (web React colour law,
 *    aligned 2026-12-13 so phone/tablet/web cannot drift)
 *  - compact, premium, futuristic cockpit styling; 44px touch targets
 */

/** Truthful-state vocabulary, mirrored from the web cockpit's js/truth.js.
 *  DEMO is a presentation label used by STAR only (the web cockpit labels
 *  STAR's backend demo in the same way); it is not a platform truth state. */
export type TruthState =
  | 'NOT_CONNECTED'
  | 'UNKNOWN'
  | 'UNVERIFIED'
  | 'STALE'
  | 'DISABLED'
  | 'UNAVAILABLE'
  | 'VERIFIED'
  | 'LIVE'
  | 'DEMO';

export const truthLabels: Record<TruthState, string> = {
  NOT_CONNECTED: 'Not connected',
  UNKNOWN: 'Unknown',
  UNVERIFIED: 'Unverified',
  STALE: 'Stale',
  DISABLED: 'Disabled',
  UNAVAILABLE: 'Unavailable',
  VERIFIED: 'Verified',
  LIVE: 'Live',
  DEMO: 'Demo',
};

export const colors = {
  // Foundation — black command deck
  bgVoid: '#050505', // web React dark base (colour law)
  bgBlack: '#000000', // --mti6-bg-black
  panel: '#0b0f16', // --bg-1 / --mti6-bg-panel
  panelRaised: '#111826', // --bg-2 / --mti6-bg-panel-raised
  panelHigh: '#182233', // --bg-3
  overlay: 'rgba(5, 7, 10, 0.92)', // --mti6-bg-overlay

  // Lines
  border: '#243043', // --line / --mti6-border
  borderActive: '#00B7FF', // focus/live blue (colour law)

  // System / command color
  blueElectric: '#00B7FF', // live/focus/active (colour law)
  blueDim: '#0a7ea6', // --cyan-dim
  blueDeep: '#0a4a7a', // --mti6-blue-deep
  blueMuted: '#6f8fb0', // --mti6-blue-muted

  // Metallics / accents (sparing, as in the web cockpit)
  silver: '#c9d4e2', // --mti6-silver
  silverDark: '#8a9bb0', // --mti6-silver-dark
  steel: '#9fb0c3', // --mti6-steel
  gold: '#D9A441', // --mti6-gold

  // STAR identity
  purpleAi: '#8B5CFF', // STAR/bot violet, never status (colour law)
  starDeepA: '#3b2070', // web #star-launcher radial gradient stops
  starDeepB: '#1c0f38',
  miniOrbBg: '#101010', // STAR mini-orb surface
  layoutBtnBg: '#151515', // STAR orb-layout button surface
  layoutBtnBorder: '#444', // STAR orb-layout button border

  // State colors — semantics, not decoration
  greenVerified: '#32D74B', // profits/verified only (colour law)
  yellowCaution: '#ffb020', // --amber / --mti6-yellow-caution
  orangeHigh: '#ff8c42', // --mti6-orange-high
  redAlarm: '#FF3B30', // confirmed active-critical ONLY (colour law)
  redAlarmBg: 'rgba(255, 60, 60, 0.14)', // alarm pill/bubble wash
  redAlarmSurface: '#3a0f16', // confirmed-alert STAR surface

  // Text
  textPrimary: '#eaf2fb', // --text-0
  textSecondary: '#aebcd1', // --text-1
  textMuted: '#6f7f98', // --text-2
  textWhite: '#fff',
} as const;

/** State → color, mirroring the web directive: electric blue =
 *  operational, purple = STAR at rest, red = alarm only. */
export const stateColors: Record<TruthState, string> = {
  LIVE: colors.blueElectric,
  VERIFIED: colors.greenVerified,
  UNVERIFIED: colors.yellowCaution,
  STALE: colors.yellowCaution,
  UNAVAILABLE: colors.yellowCaution,
  NOT_CONNECTED: colors.steel,
  UNKNOWN: colors.textMuted,
  DISABLED: colors.textMuted,
  DEMO: colors.purpleAi,
};

/** Spacing scale — web --space-1..6 */
export const spacing = {
  s1: 4,
  s2: 8,
  s3: 12,
  s4: 16,
  s5: 24,
  s6: 32,
} as const;

/** Radii — web --radius 14px (cards), --sheet-radius 18px (sheets) */
export const radius = {
  card: 14,
  sheet: 18,
  pill: 999,
} as const;

/** Type scale — web --fs-caption/body/title/display.
 *  `floor` is the shared TEXT_SIZE_FLOOR (parity-surface):
 *  no text on phone/tablet/web renders below 10. */
export const fontSize = {
  floor: 10,
  caption: 12,
  body: 14,
  title: 16,
  display: 22,
} as const;

/** Controls — web --touch-min/--control-h 44px, --cmdbar-h 56px */
export const touch = {
  min: 44,
  control: 44,
  controlSm: 36,
  commandBar: 56,
  starLauncher: 56,
} as const;
