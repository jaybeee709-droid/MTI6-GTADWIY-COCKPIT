/* Lane 6 performance/accessibility helpers (2026-12-16).
 *
 * Pure, dependency-light (tokens only) so shared primitives can
 * import this without pulling heavy panels into their chunk:
 *  - WCAG contrast computed from the EXACT palette tokens in
 *    tokens.ts (no eyeballed hexes, no new colours);
 *  - roving-tabindex keyboard math for selectors/tabs
 *    (Arrow/Home/End, wrapping — WAI-ARIA radio/tab pattern);
 *  - visible alert equivalents: every alert level carries
 *    text (level + priority + meaning), never colour alone,
 *    so sound-off / quiet / reduced-motion loses nothing.
 * Nothing here touches canonical data, taxonomy, provenance,
 * financial state, permissions or execution. */

import { MTI6_CHART, MTI6_COLORS } from './tokens';

/* ---------- Contrast from exact palette tokens ---------- */

export function relativeLuminance(hex: string): number {
  const m = /^#([0-9A-Fa-f]{6})$/.exec(hex);
  if (!m) return Number.NaN;
  const channel = (i: number) => {
    const v = parseInt(m[1].slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
}

export function contrastRatio(fg: string, bg: string): number {
  const a = relativeLuminance(fg);
  const b = relativeLuminance(bg);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return Number.NaN;
  const [hi, lo] = a >= b ? [a, b] : [b, a];
  return (hi + 0.05) / (lo + 0.05);
}

export interface ContrastPair {
  label: string;
  fg: string;
  bg: string;
  /** 4.5 = WCAG AA normal text; 3 = large text / UI component. */
  minRatio: number;
}

/** Every foreground/background pairing the touched surfaces
 *  (shared selectors/toggles, zoom sheet, sound studio, alert
 *  chips) actually render, named by token so a palette change
 *  re-measures here instead of silently breaking contrast. */
export const PALETTE_CONTRAST_PAIRS: readonly ContrastPair[] = [
  { label: 'textPrimary on bgVoid', fg: MTI6_COLORS.textPrimary, bg: MTI6_COLORS.bgVoid, minRatio: 4.5 },
  { label: 'textSecondary on bgPrimary', fg: MTI6_COLORS.textSecondary, bg: MTI6_COLORS.bgPrimary, minRatio: 4.5 },
  { label: 'textSecondary on bgElevated', fg: MTI6_COLORS.textSecondary, bg: MTI6_COLORS.bgElevated, minRatio: 4.5 },
  { label: 'accentCyan on bgPrimary', fg: MTI6_COLORS.accentCyan, bg: MTI6_COLORS.bgPrimary, minRatio: 4.5 },
  { label: 'accentBlue (focus ring) on bgPrimary', fg: MTI6_COLORS.accentBlue, bg: MTI6_COLORS.bgPrimary, minRatio: 3 },
  { label: 'accentViolet on bgPrimary', fg: MTI6_COLORS.accentViolet, bg: MTI6_COLORS.bgPrimary, minRatio: 4.5 },
  { label: 'statusDanger on bgPrimary', fg: MTI6_COLORS.statusDanger, bg: MTI6_COLORS.bgPrimary, minRatio: 4.5 },
  { label: 'statusSuccess on bgPrimary', fg: MTI6_COLORS.statusSuccess, bg: MTI6_COLORS.bgPrimary, minRatio: 4.5 },
  { label: 'valueGold on bgPrimary', fg: MTI6_COLORS.valueGold, bg: MTI6_COLORS.bgPrimary, minRatio: 4.5 },
  { label: 'metalSilver on bgPrimary', fg: MTI6_COLORS.metalSilver, bg: MTI6_COLORS.bgPrimary, minRatio: 4.5 },
  { label: 'chart watch amber on bgPrimary', fg: MTI6_CHART.watch, bg: MTI6_COLORS.bgPrimary, minRatio: 4.5 },
  /* Active selector pill: black text on solid accentCyan. */
  { label: 'black on accentCyan (active selector)', fg: '#000000', bg: MTI6_COLORS.accentCyan, minRatio: 4.5 },
];

/* ---------- Roving tabindex keyboard math ---------- */

/** Next index for Arrow/Home/End in a one-dimensional
 *  selector, wrapping at both ends; null = key not handled
 *  (caller must not preventDefault). Empty list = null. */
export function rovingIndex(
  current: number, key: string, count: number,
): number | null {
  if (count <= 0) return null;
  const cur = Math.min(Math.max(current, 0), count - 1);
  switch (key) {
    case 'ArrowRight':
    case 'ArrowDown':
      return (cur + 1) % count;
    case 'ArrowLeft':
    case 'ArrowUp':
      return (cur - 1 + count) % count;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return null;
  }
}

/* ---------- Visible alert equivalents (never colour/sound only) ---------- */

export type AlertLevelName =
  | 'information' | 'success' | 'caution' | 'high' | 'critical';

export interface AlertEquivalent {
  level: AlertLevelName;
  priority: number;
  /** Full visible text: level, priority and meaning. Rendered
   *  whether or not any sound plays. */
  text: string;
}

/* Mirrors ALERT_LEVELS in immersive-command.ts (priority order
 * is cross-checked against it in the lane test; importing that
 * module here would pull it into every shared-primitive chunk). */
export const ALERT_EQUIVALENTS: readonly AlertEquivalent[] = [
  { level: 'information', priority: 1, text: 'information · priority 1 · notice, no action needed' },
  { level: 'success', priority: 2, text: 'success · priority 2 · verified good outcome' },
  { level: 'caution', priority: 3, text: 'caution · priority 3 · watch this' },
  { level: 'high', priority: 4, text: 'high · priority 4 · needs attention soon' },
  { level: 'critical', priority: 5, text: 'critical · priority 5 · red only while genuinely active' },
];

export const visibleAlertEquivalent = (level: string): string =>
  ALERT_EQUIVALENTS.find((a) => a.level === level)?.text
  ?? `${level} · alert shown in text, never colour or sound alone`;

/* ---------- Sound-off / reduced-motion visible equivalents ---------- */

/** Why a preview/interface cue will be silent, as visible text,
 *  or null when it may sound. Sound-off is respected, never
 *  overridden by a preview tap; the visible equivalent always
 *  remains so nothing is communicated by audio alone. */
export function silenceVisibleEquivalent(opts: {
  muted?: boolean;
  volumeOff?: boolean;
  quietMode?: boolean;
  reducedMotion?: boolean;
  zoomCue?: boolean;
}): string | null {
  if (opts.muted) return 'Sound is muted — shown on screen instead.';
  if (opts.volumeOff) return 'Master volume is off — preview silent, shown on screen instead.';
  if (opts.quietMode) return 'Quiet mode — only high/critical alerts sound; shown on screen instead.';
  if (opts.reducedMotion && opts.zoomCue) {
    return 'Reduced motion — zoom happens without whoosh or animation.';
  }
  return null;
}

/* ---------- Validator ---------- */

export function perfA11yProblems(): string[] {
  const p: string[] = [];
  for (const pair of PALETTE_CONTRAST_PAIRS) {
    const ratio = contrastRatio(pair.fg, pair.bg);
    if (!Number.isFinite(ratio) || ratio < pair.minRatio) {
      p.push(`contrast ${pair.label} ${pair.fg}/${pair.bg} = ${ratio} < ${pair.minRatio}`);
    }
  }
  if (rovingIndex(0, 'ArrowLeft', 4) !== 3) p.push('roving wrap-left broken');
  if (rovingIndex(3, 'ArrowRight', 4) !== 0) p.push('roving wrap-right broken');
  if (rovingIndex(2, 'Home', 4) !== 0) p.push('roving Home broken');
  if (rovingIndex(0, 'End', 4) !== 3) p.push('roving End broken');
  if (rovingIndex(0, 'Tab', 4) !== null) p.push('roving must not swallow Tab');
  if (rovingIndex(0, 'ArrowRight', 0) !== null) p.push('roving empty must be null');
  if (ALERT_EQUIVALENTS.length !== 5) p.push('alert equivalents != 5');
  const priorities = ALERT_EQUIVALENTS.map((a) => a.priority);
  if (new Set(priorities).size !== 5) p.push('alert priorities not distinct');
  for (const a of ALERT_EQUIVALENTS) {
    if (!a.text.includes(a.level) || !a.text.includes(`priority ${a.priority}`)) {
      p.push(`alert ${a.level} equivalent missing level/priority text`);
    }
  }
  if (!silenceVisibleEquivalent({ volumeOff: true })) p.push('volume-off needs visible equivalent');
  if (silenceVisibleEquivalent({}) !== null) p.push('no silence reason must be null');
  return p;
}
