/* Mobile parity expansion (2026-12-16, base 3bcdd02):
 * carries the new web control layer — per-screen toggle /
 * selector decks (screen-controls.ts, 25 decks) and the
 * immersive universal controls / zoom / sonic studio
 * (immersive-command.ts) — into an explicit mobile sheet
 * specification, plus an Expo parity checklist.
 *
 * STRUCTURE vs DEVICE, never conflated: parity 25/25 is
 * measured from code (Wave75 census composed whole).
 * Rendered 360px, Galaxy A14 5G restart persistence and
 * preview unlock-and-approve are UNMEASURED and owed by
 * Daniel's device session; nothing here promotes them.
 * Mobile sound is NOT_CONNECTED: no expo-audio dependency
 * exists in mobile/package.json, so cues are specified,
 * never claimed audible on device. Locked gates stay
 * locked on mobile exactly as on web. Presentation /
 * local-pref only; affectsCanonical false everywhere.
 * Execution DISABLED, canExecute false. Pure, no fetch. */
import { wave75MobileCompletion, wave75Violations } from './wave75-mobile-completion-census';
import {
  SCREEN_CONTROL_DECKS, SCREEN_CONTROL_COUNTS, screenControlsProblems,
  type ScreenControl, type ScreenControlDeck,
} from './screen-controls';
import {
  UNIVERSAL_CONTROLS, SONIC_PACKS, makeZoomWindow, zoomTransition,
  immersiveCommandProblems, experienceEngineProblems,
} from './immersive-command';

export const MOBILE_PARITY_EXPANSION_EXECUTION = 'DISABLED' as const;

/* ---------- Mobile sheets: toggles / selectors / zoom ---------- */

export type MobileSheetForm = 'bottom-sheet';
export type MobileZoomForm = 'full-screen-sheet';

export interface MobileControlRow {
  controlId: string;
  kind: 'toggle' | 'selector';
  label: string;
  state: ScreenControl['state'];
  /** Toggle -> switch row; selector -> scrollable picker. */
  presentation: 'switch-row' | 'chip-row-scroll' | 'list-sheet';
  options: readonly string[] | null;
  defaultOption: string | null;
  defaultOn: boolean | null;
  /** Locked / not-connected rows render disabled with reason. */
  disabled: boolean;
  gateReason: string | null;
  /** Specified cue; audible state is NOT_CONNECTED (no expo-audio). */
  cue: ScreenControl['cue'];
  cueAudible: 'NOT_CONNECTED';
  /** Tap row -> zoom focus full-screen sheet; close returns. */
  zoomOnTap: true;
  zoomForm: MobileZoomForm;
  /** Spec target (Android 48dp), UNMEASURED on device. */
  minTouchTargetDp: 48;
  touchTargetProof: 'UNMEASURED';
  affectsCanonical: false;
}

export interface MobileScreenSheet {
  screenId: string;
  form: MobileSheetForm;
  rows: MobileControlRow[];
  toggles: number;
  selectors: number;
  locked: number;
  notConnected: number;
  /** One-thumb rule: primary rows first, detail behind zoom. */
  clutterRule: 'detail-behind-zoom';
  affectsCanonical: false;
}

const rowFor = (c: ScreenControl): MobileControlRow => ({
  controlId: c.id,
  kind: c.kind,
  label: c.label,
  state: c.state,
  presentation: c.kind === 'toggle' ? 'switch-row'
    : (c.options?.length ?? 0) <= 4 ? 'chip-row-scroll' : 'list-sheet',
  options: c.options ?? null,
  defaultOption: c.defaultOption ?? null,
  defaultOn: c.kind === 'toggle' ? c.defaultOn === true : null,
  disabled: c.state === 'LOCKED_GATE' || c.state === 'NOT_CONNECTED',
  gateReason: c.gate ?? null,
  cue: c.cue,
  cueAudible: 'NOT_CONNECTED',
  zoomOnTap: true,
  zoomForm: 'full-screen-sheet',
  minTouchTargetDp: 48,
  touchTargetProof: 'UNMEASURED',
  affectsCanonical: false,
});

export function mobileScreenSheets(
  decks: readonly ScreenControlDeck[] = SCREEN_CONTROL_DECKS,
): MobileScreenSheet[] {
  return decks.map((deck) => {
    const rows = deck.controls.map(rowFor);
    return {
      screenId: deck.screenId,
      form: 'bottom-sheet' as const,
      rows,
      toggles: rows.filter((r) => r.kind === 'toggle').length,
      selectors: rows.filter((r) => r.kind === 'selector').length,
      locked: rows.filter((r) => r.state === 'LOCKED_GATE').length,
      notConnected: rows.filter((r) => r.state === 'NOT_CONNECTED').length,
      clutterRule: 'detail-behind-zoom' as const,
      affectsCanonical: false as const,
    };
  });
}

export const mobileSheetFor = (screenId: string): MobileScreenSheet | null =>
  mobileScreenSheets().find((s) => s.screenId === screenId) ?? null;

/** Zoom on phone is always the sheet form, returns to origin. */
export function mobileZoomProbe(id = 'probe') {
  const w = makeZoomWindow(id, true);
  const tapped = zoomTransition(w, 'tap');
  const expanding = zoomTransition(tapped.window, 'expand');
  const open = zoomTransition(expanding.window, 'settled');
  const closing = zoomTransition(open.window, 'close');
  const closed = zoomTransition(closing.window, 'settled');
  return {
    form: w.form, starAccessible: w.starAccessible,
    returnsToOriginOnClose: w.returnsToOriginOnClose,
    path: [w.state, tapped.window.state, expanding.window.state,
      open.window.state, closing.window.state, closed.window.state],
    allAccepted: [tapped, expanding, open, closing, closed]
      .every((s) => s.accepted),
  };
}

/* ---------- Expo parity checklist ---------- */

export type ExpoCheckState =
  | 'STRUCTURE_PRESENT'      // measured from code/deps by test
  | 'SPECIFIED_NOT_WIRED'    // sheet spec exists, no mobile UI yet
  | 'NOT_CONNECTED'          // dependency/capability absent
  | 'UNMEASURED_DEVICE'      // Daniel's Galaxy session owed
  | 'LOCKED_GATE';           // reserved gate, Daniel ruling

export interface ExpoCheckItem {
  id: string;
  label: string;
  state: ExpoCheckState;
  /** Dependency the test cross-checks in mobile/package.json. */
  dependency: string | null;
  dependencyPresent: boolean | null;
  note: string;
  affectsCanonical: false;
}

const item = (
  id: string, label: string, state: ExpoCheckState,
  dependency: string | null, dependencyPresent: boolean | null,
  note: string,
): ExpoCheckItem => ({ id, label, state, dependency, dependencyPresent, note, affectsCanonical: false });

export const EXPO_PARITY_CHECKLIST: ExpoCheckItem[] = [
  item('screens-25', '25 dedicated mobile screens + Sections index', 'STRUCTURE_PRESENT', null, null,
    'mobile/src/screens holds 25 section screens plus SectionsScreen; structure parity 25/25, not device proof.'),
  item('navigation', 'React Navigation native-stack + bottom tabs', 'STRUCTURE_PRESENT', '@react-navigation/native-stack', true,
    'RootNavigator wired in code; on-device navigation feel UNMEASURED.'),
  item('safe-area', 'Safe-area insets (notch / gesture bar)', 'STRUCTURE_PRESENT', 'react-native-safe-area-context', true,
    'Dependency present; rendered insets on Galaxy UNMEASURED.'),
  item('status-bar', 'Expo status bar', 'STRUCTURE_PRESENT', 'expo-status-bar', true,
    'Dependency present; appearance on device UNMEASURED.'),
  item('storage-records', 'Records persistence (expo-sqlite)', 'STRUCTURE_PRESENT', 'expo-sqlite', true,
    'Lane B slice 1; Galaxy restart persistence proof UNMEASURED, kv session-only never relabelled persisted.'),
  item('storage-kv', 'Encrypted kv (MMKV + SecureStore key custody)', 'STRUCTURE_PRESENT', 'react-native-mmkv', true,
    'Dev-client/EAS route; no unencrypted fallback; restart proof UNMEASURED.'),
  item('secure-store', 'SecureStore secret custody', 'STRUCTURE_PRESENT', 'expo-secure-store', true,
    'Key custody only; no secret values in code, chat or records.'),
  item('dev-client', 'Expo dev client (native modules route)', 'STRUCTURE_PRESENT', 'expo-dev-client', true,
    'MMKV needs dev build, not Expo Go; build/install on Galaxy is Daniel-device work.'),
  item('toggle-sheets', 'Toggle decks as mobile bottom sheets (25 screens)', 'SPECIFIED_NOT_WIRED', null, null,
    'Web bottom-sheet wiring landed (mobile-sheets.ts); Expo native sheet UI not yet built — do not claim rendered on device.'),
  item('selector-sheets', 'Scrollable selectors (chip-row / list-sheet)', 'SPECIFIED_NOT_WIRED', null, null,
    'Presentation derived from option count; web sheet renders it, Expo native not yet rendered.'),
  item('zoom-sheets', 'Zoom-focus full-screen sheet, returns to origin', 'SPECIFIED_NOT_WIRED', null, null,
    'Web zoom is a full-screen sheet at phone widths (mobile-sheets.ts); Expo gesture/animation UNMEASURED.'),
  item('sound-cues', 'Sonic packs / tap cues audible on mobile', 'NOT_CONNECTED', 'expo-audio', false,
    'No expo-audio dependency: cues specified only, never claimed heard. Adding it is a dependency decision.'),
  item('haptics', 'Haptic feedback on toggle/zoom', 'NOT_CONNECTED', 'expo-haptics', false,
    'No expo-haptics dependency; specified as future local-pref only.'),
  item('push', 'Push notifications', 'NOT_CONNECTED', 'expo-notifications', false,
    'Settings deck already labels push NOT_CONNECTED; no token, no send.'),
  item('rendered-360px', 'Rendered 360px layout check', 'UNMEASURED_DEVICE', null, null,
    'Daniel Galaxy A14 5G session owed; structure counts never substitute.'),
  item('galaxy-restart', 'Galaxy restart persistence proof', 'UNMEASURED_DEVICE', null, null,
    'Restart claim BLOCKED_UNMEASURED until Daniel runs it on device.'),
  item('preview-unlock', 'Preview unlock-and-approve click', 'UNMEASURED_DEVICE', null, null,
    'Browser Manager shadow approve on live preview still Daniel-device proof.'),
  item('execution', 'Financial execution from mobile', 'LOCKED_GATE', null, null,
    'DISABLED by design; canExecute false on every surface, mobile included.'),
];

/* ---------- Composed expansion census ---------- */

export interface MobileParityExpansion {
  execution: 'DISABLED';
  canExecute: false;
  structure: { parity: string; sectionsTotal: number; measuredLive: number };
  device: {
    proof: 'UNMEASURED';
    rendered360px: 'UNMEASURED';
    galaxyRestart: 'UNMEASURED';
    previewUnlockApprove: 'UNMEASURED';
    owner: 'Daniel';
    ownerSessionOwed: string[];
  };
  sheets: MobileScreenSheet[];
  sheetCounts: {
    screens: number; rows: number; toggles: number; selectors: number;
    locked: number; notConnected: number; chipRow: number; listSheet: number;
  };
  universalControls: number;
  sonicPacks: number;
  sonicAudibleMobile: 'NOT_CONNECTED';
  checklist: ExpoCheckItem[];
  checklistCounts: Record<ExpoCheckState, number>;
  violations: string[];
  note: string;
}

export function mobileParityExpansion(
  decks: readonly ScreenControlDeck[] = SCREEN_CONTROL_DECKS,
  checklist: readonly ExpoCheckItem[] = EXPO_PARITY_CHECKLIST,
): MobileParityExpansion {
  const w75 = wave75MobileCompletion();
  const sheets = mobileScreenSheets(decks);
  const rows = sheets.flatMap((s) => s.rows);
  const checklistCounts = {
    STRUCTURE_PRESENT: 0, SPECIFIED_NOT_WIRED: 0, NOT_CONNECTED: 0,
    UNMEASURED_DEVICE: 0, LOCKED_GATE: 0,
  } as Record<ExpoCheckState, number>;
  for (const c of checklist) checklistCounts[c.state] += 1;
  const violations: string[] = [...wave75Violations()];
  if (w75.structure.parity !== '25/25') violations.push('parity-not-25-25');
  if (sheets.length !== 25) violations.push(`sheets ${sheets.length} != 25`);
  if (rows.length !== SCREEN_CONTROL_COUNTS.controls) violations.push('row-count-drift-vs-decks');
  for (const s of sheets) {
    if (s.toggles < 1 || s.selectors < 1) violations.push(`${s.screenId} sheet missing toggle/selector`);
    for (const r of s.rows) {
      if (r.state === 'LOCKED_GATE' && (!r.disabled || r.defaultOn)) violations.push(`${r.controlId} locked row live`);
      if (r.disabled && !r.gateReason) violations.push(`${r.controlId} disabled without reason`);
      if (r.cueAudible !== 'NOT_CONNECTED') violations.push(`${r.controlId} cue claimed audible`);
      if (r.touchTargetProof !== 'UNMEASURED') violations.push(`${r.controlId} touch target claimed measured`);
    }
  }
  for (const c of checklist) {
    if (c.state === 'NOT_CONNECTED' && c.dependencyPresent) violations.push(`${c.id} not-connected but dep present`);
    if (c.state === 'STRUCTURE_PRESENT' && c.dependency && !c.dependencyPresent) {
      violations.push(`${c.id} structure claimed, dep absent`);
    }
  }
  if (!checklist.some((c) => c.id === 'rendered-360px' && c.state === 'UNMEASURED_DEVICE')) {
    violations.push('360px-proof-promoted');
  }
  return {
    execution: 'DISABLED', canExecute: false,
    structure: {
      parity: w75.structure.parity,
      sectionsTotal: w75.structure.sectionsTotal,
      measuredLive: w75.structure.measuredLive,
    },
    device: {
      proof: 'UNMEASURED', rendered360px: 'UNMEASURED',
      galaxyRestart: 'UNMEASURED', previewUnlockApprove: 'UNMEASURED',
      owner: 'Daniel', ownerSessionOwed: w75.device.ownerSessionOwed,
    },
    sheets,
    sheetCounts: {
      screens: sheets.length, rows: rows.length,
      toggles: rows.filter((r) => r.kind === 'toggle').length,
      selectors: rows.filter((r) => r.kind === 'selector').length,
      locked: rows.filter((r) => r.state === 'LOCKED_GATE').length,
      notConnected: rows.filter((r) => r.state === 'NOT_CONNECTED').length,
      chipRow: rows.filter((r) => r.presentation === 'chip-row-scroll').length,
      listSheet: rows.filter((r) => r.presentation === 'list-sheet').length,
    },
    universalControls: UNIVERSAL_CONTROLS.length,
    sonicPacks: SONIC_PACKS.length,
    sonicAudibleMobile: 'NOT_CONNECTED',
    checklist: [...checklist], checklistCounts,
    violations: [...new Set(violations)],
    note: 'Mobile parity expansion: 25/25 structure and sheet specs measured from code; 360px/Galaxy/preview proof UNMEASURED (Daniel), mobile sound NOT_CONNECTED (no expo-audio), locked gates stay locked. Execution DISABLED.',
  };
}

export function mobileParityExpansionProblems(
  decks: readonly ScreenControlDeck[] = SCREEN_CONTROL_DECKS,
  checklist: readonly ExpoCheckItem[] = EXPO_PARITY_CHECKLIST,
): string[] {
  const bad = [...mobileParityExpansion(decks, checklist).violations];
  if (decks === SCREEN_CONTROL_DECKS) bad.push(...screenControlsProblems());
  bad.push(...immersiveCommandProblems(), ...experienceEngineProblems());
  const zoom = mobileZoomProbe();
  if (zoom.form !== 'sheet' || !zoom.allAccepted || !zoom.returnsToOriginOnClose) {
    bad.push('mobile-zoom-sheet-broken');
  }
  return [...new Set(bad)];
}
