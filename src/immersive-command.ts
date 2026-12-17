/* MTI6 Immersive Command Interface (Daniel paste 2026-12-16
 * 20:32): universal controls, contextual zoom, selector
 * framework, Sonic Engine packs, profit/loss audio
 * intelligence, 5-level alerts, Sound & Voice Studio,
 * STAR/Tribe audio identities with a priority queue.
 *
 * Maximum capability, minimum clutter: progressive
 * disclosure everywhere. Presentation/local-pref only —
 * nothing here affects canonical data, taxonomy, provenance,
 * financial state, permissions or execution. Execution
 * stays DISABLED; financial actions remain separately
 * permissioned and locked.
 *
 * TRUTH LAW: a victory/profit sound fires ONLY for a
 * verified realized event with measured evidence.
 * Unrealized, estimated and simulated results get distinct
 * non-victory cues and are labelled as what they are. A
 * sound never fabricates earnings, activity or alerts. */

import type { SoundCue, VolumeLevel } from './sound-engine';
import { VOLUME_GAIN } from './sound-engine';

/* ---------- 1. Universal Toggle & Selector System ---------- */

export type UniversalControlKind =
  | 'toggle' | 'horizontal-selector' | 'vertical-selector'
  | 'selection-bubble' | 'dropdown' | 'quick-action'
  | 'zoom-panel' | 'floating-window' | 'expandable-section'
  | 'slider' | 'favorites' | 'preset-selector';

export interface UniversalControl {
  kind: UniversalControlKind;
  label: string;
  behaviour: string;
  /** Financial kinds never execute from a tap alone. */
  financialSeparatePermission: boolean;
  affectsCanonical: false;
}

export const UNIVERSAL_CONTROLS: UniversalControl[] = [
  ['toggle', 'Toggle', 'Instantly activate/deactivate a feature'],
  ['horizontal-selector', 'Horizontal selector', 'Scroll through available functions'],
  ['vertical-selector', 'Vertical selector', 'Browse categories'],
  ['selection-bubble', 'Selection bubble', 'Tap to open a function'],
  ['dropdown', 'Dropdown', 'Reveal related options'],
  ['quick-action', 'Quick actions', 'Authorized one-tap commands only'],
  ['zoom-panel', 'Zoom panel', 'Expand information into a focused window'],
  ['floating-window', 'Floating window', 'Resizable workspace (sheet on phone)'],
  ['expandable-section', 'Expandable section', 'Reveal advanced functions'],
  ['slider', 'Slider', 'Adjust values and settings'],
  ['favorites', 'Favorites', 'Pin frequently used controls'],
  ['preset-selector', 'Preset selector', 'Switch entire control configurations'],
].map(([kind, label, behaviour]) => ({
  kind: kind as UniversalControlKind, label, behaviour,
  financialSeparatePermission: true, affectsCanonical: false as const,
}));

/** Progressive-disclosure path example from the paste. */
export const SELECTOR_PATH_EXAMPLE = [
  { level: 'World Globe', options: ['World', 'Crypto', 'Earnings', 'Bots', 'Intelligence'] },
  { level: 'Crypto', options: ['Trading', 'Yield', 'Mining', 'Arbitrage', 'Staking'] },
  { level: 'Mining', options: ['Overview', 'Networks', 'Equipment', 'Estimates', 'Costs', 'Bots', 'Monitoring', 'Settings'] },
] as const;

/* ---------- 2. One-Tap Contextual Zoom ---------- */

export type ZoomState =
  | 'closed' | 'illuminated' | 'expanding' | 'open'
  | 'minimized' | 'maximized' | 'closing';

export interface ZoomWindow {
  id: string;
  state: ZoomState;
  /** Phone: full-screen sheet. Desktop: movable panel. */
  form: 'sheet' | 'panel';
  starAccessible: true;
  returnsToOriginOnClose: true;
}

const ZOOM_NEXT: Record<ZoomState, Partial<Record<string, ZoomState>>> = {
  closed: { tap: 'illuminated' },
  illuminated: { expand: 'expanding', tap: 'closed' },
  expanding: { settled: 'open' },
  open: { minimize: 'minimized', maximize: 'maximized', close: 'closing' },
  minimized: { restore: 'open', close: 'closing' },
  maximized: { restore: 'open', close: 'closing' },
  closing: { settled: 'closed' },
};

export function zoomTransition(
  w: ZoomWindow, action: string,
): { window: ZoomWindow; cue: SoundCue | null; accepted: boolean } {
  const next = ZOOM_NEXT[w.state][action];
  if (!next) return { window: w, cue: null, accepted: false };
  const cue: SoundCue | null =
    action === 'tap' && next === 'illuminated' ? 'click'
    : next === 'expanding' || next === 'maximized' ? 'zoom-in'
    : next === 'closing' || next === 'minimized' ? 'zoom-out'
    : next === 'open' ? 'open' : null;
  return { window: { ...w, state: next }, cue, accepted: true };
}

export const makeZoomWindow = (id: string, narrow: boolean): ZoomWindow => ({
  id, state: 'closed', form: narrow ? 'sheet' : 'panel',
  starAccessible: true, returnsToOriginOnClose: true,
});

/* ---------- 3. Sonic Engine packs ---------- */

export type SonicPackId =
  | 'futuristic' | 'military-command' | 'sci-fi-cockpit'
  | 'luxury-digital' | 'arcade' | 'cinematic'
  | 'minimal-professional' | 'custom';

export interface SonicPack {
  id: SonicPackId; label: string;
  waveform: OscillatorType; freqScale: number; gainScale: number;
  state: 'LOCAL_PREF' | 'RECORD_ONLY';
}

export const SONIC_PACKS: SonicPack[] = [
  { id: 'futuristic', label: 'Futuristic', waveform: 'sine', freqScale: 1, gainScale: 1, state: 'LOCAL_PREF' },
  { id: 'military-command', label: 'Military command', waveform: 'square', freqScale: 0.75, gainScale: 0.7, state: 'LOCAL_PREF' },
  { id: 'sci-fi-cockpit', label: 'Sci-fi cockpit', waveform: 'triangle', freqScale: 1.25, gainScale: 1, state: 'LOCAL_PREF' },
  { id: 'luxury-digital', label: 'Luxury digital', waveform: 'sine', freqScale: 0.9, gainScale: 0.8, state: 'LOCAL_PREF' },
  { id: 'arcade', label: 'Arcade-inspired', waveform: 'square', freqScale: 1.5, gainScale: 0.8, state: 'LOCAL_PREF' },
  { id: 'cinematic', label: 'Cinematic', waveform: 'triangle', freqScale: 0.65, gainScale: 1.1, state: 'LOCAL_PREF' },
  { id: 'minimal-professional', label: 'Minimal professional', waveform: 'sine', freqScale: 1, gainScale: 0.45, state: 'LOCAL_PREF' },
  { id: 'custom', label: 'Custom sound pack', waveform: 'sine', freqScale: 1, gainScale: 1, state: 'RECORD_ONLY' },
];

/* ---------- 4. Profit/loss audio intelligence ---------- */

export type FinancialEventKind =
  | 'realized-profit' | 'realized-loss' | 'payout-received'
  | 'unrealized-gain' | 'unrealized-loss'
  | 'estimate' | 'simulated' | 'opportunity-discovered'
  | 'risk-threshold' | 'transaction-failed' | 'liquidation-warning';

export interface FinancialSoundEvent {
  kind: FinancialEventKind;
  /** True only with real measured evidence behind the event. */
  measured: boolean;
  /** Relative size tier from measured amounts, never invented. */
  tier?: 'small' | 'moderate' | 'major';
}

export interface FinancialSoundDecision {
  play: boolean;
  cue: SoundCue | null;
  /** Victory sounds are realized-verified only. */
  victory: boolean;
  label: string;
  reason: string;
}

export function financialSoundDecision(e: FinancialSoundEvent): FinancialSoundDecision {
  const tier = e.tier ?? 'small';
  switch (e.kind) {
    case 'realized-profit':
    case 'payout-received':
      if (!e.measured) return { play: false, cue: null, victory: false, label: 'UNMEASURED', reason: 'No victory sound without verified realized evidence.' };
      return { play: true, cue: tier === 'major' ? 'win' : 'profit', victory: true, label: 'REALIZED_VERIFIED', reason: `${tier} verified realized ${e.kind === 'payout-received' ? 'payout' : 'profit'}.` };
    case 'realized-loss':
      if (!e.measured) return { play: false, cue: null, victory: false, label: 'UNMEASURED', reason: 'No loss sound without verified realized evidence.' };
      return { play: true, cue: tier === 'major' ? 'lose' : 'loss', victory: false, label: 'REALIZED_VERIFIED', reason: `${tier} verified realized loss.` };
    case 'unrealized-gain':
    case 'unrealized-loss':
      if (!e.measured) return { play: false, cue: null, victory: false, label: 'UNMEASURED', reason: 'Unrealized move not measured.' };
      return { play: true, cue: 'select', victory: false, label: 'UNREALIZED', reason: 'Paper move only — distinct non-victory cue, never a profit sound.' };
    case 'estimate':
      return { play: true, cue: 'click', victory: false, label: 'ESTIMATE', reason: 'Projection — soft click only, never a victory sound.' };
    case 'simulated':
      return { play: true, cue: 'click', victory: false, label: 'SIMULATED', reason: 'Simulation — labelled, soft click only.' };
    case 'opportunity-discovered':
      return { play: true, cue: 'select', victory: false, label: 'DISCOVERY', reason: 'Opportunity found is not money earned.' };
    case 'risk-threshold':
      return { play: e.measured, cue: e.measured ? 'alert' : null, victory: false, label: 'RISK', reason: e.measured ? 'Measured risk threshold crossed.' : 'Risk not measured.' };
    case 'transaction-failed':
      return { play: e.measured, cue: e.measured ? 'error' : null, victory: false, label: 'FAILED', reason: e.measured ? 'Measured failure.' : 'Failure not measured.' };
    case 'liquidation-warning':
      return { play: e.measured, cue: e.measured ? 'alert' : null, victory: false, label: 'CRITICAL', reason: e.measured ? 'Measured liquidation warning.' : 'Warning not measured.' };
  }
}

/* ---------- 5. Alert priority (5 levels) ---------- */

export type AlertLevel = 'information' | 'success' | 'caution' | 'high' | 'critical';

export const ALERT_LEVELS: {
  level: AlertLevel; color: string; cue: SoundCue; priority: number;
  /** Red only for a genuine active critical condition. */
  redOnlyWhenActive: boolean;
}[] = [
  { level: 'information', color: '#00B7FF', cue: 'select', priority: 1, redOnlyWhenActive: false },
  { level: 'success', color: '#32D74B', cue: 'success', priority: 2, redOnlyWhenActive: false },
  { level: 'caution', color: '#FFB340', cue: 'alert', priority: 3, redOnlyWhenActive: false },
  { level: 'high', color: '#FF7A1A', cue: 'alert', priority: 4, redOnlyWhenActive: false },
  /* Critical is the only red level, and only while a genuine
   * active condition warrants it — never decorative. */
  { level: 'critical', color: '#FF3B30', cue: 'error', priority: 5, redOnlyWhenActive: true },
];

/* ---------- 6. Sound & Voice Studio ---------- */

export type SoundChannel =
  | 'master' | 'interface' | 'profitLoss' | 'alert'
  | 'starVoice' | 'tribeVoice' | 'ambience';

export interface StudioPrefs {
  pack: SonicPackId;
  volumes: Record<SoundChannel, VolumeLevel>;
  categories: Record<string, boolean>;
  quietMode: boolean;
  vibration: boolean;
  reducedMotion: boolean;
}

export const DEFAULT_STUDIO_PREFS: StudioPrefs = {
  pack: 'futuristic',
  volumes: {
    master: 'medium', interface: 'medium', profitLoss: 'medium',
    alert: 'high', starVoice: 'medium', tribeVoice: 'low', ambience: 'off',
  },
  categories: { interface: true, profitLoss: true, alerts: true, bots: true, ambience: false },
  quietMode: false, vibration: false, reducedMotion: false,
};

const STUDIO_KEY = 'mti6-sound-studio-v1';

export function loadStudioPrefs(): StudioPrefs {
  try {
    const raw = localStorage.getItem(STUDIO_KEY);
    if (!raw) return DEFAULT_STUDIO_PREFS;
    const p = JSON.parse(raw) as Partial<StudioPrefs>;
    return {
      ...DEFAULT_STUDIO_PREFS, ...p,
      volumes: { ...DEFAULT_STUDIO_PREFS.volumes, ...(p.volumes ?? {}) },
      categories: { ...DEFAULT_STUDIO_PREFS.categories, ...(p.categories ?? {}) },
    };
  } catch { return DEFAULT_STUDIO_PREFS; }
}

export function saveStudioPrefs(p: StudioPrefs): void {
  try { localStorage.setItem(STUDIO_KEY, JSON.stringify(p)); } catch { /* session-only */ }
}

/** Effective gain: master × channel; quiet mode silences
 *  everything except high/critical alerts. Visible
 *  equivalents always remain — audio is never the only signal. */
export function effectiveGain(
  prefs: StudioPrefs, channel: SoundChannel, alert?: AlertLevel,
): number {
  if (prefs.quietMode && !(alert === 'high' || alert === 'critical')) return 0;
  return VOLUME_GAIN[prefs.volumes.master] * VOLUME_GAIN[prefs.volumes[channel]] * 4;
}

/* ---------- 7. STAR / Tribe audio identities + queue ---------- */

export interface AudioIdentity {
  id: string; label: string; baseFreq: number;
  events: readonly string[];
}

const BOT_EVENTS = [
  'activation', 'listening', 'speaking', 'task-assigned',
  'mission-started', 'research-complete', 'discovery',
  'task-complete', 'blocked', 'assistance-requested',
  'warning', 'emergency',
] as const;

/** STAR + 12 Tribe principal slots. Slot labels stay generic
 *  here so this layer never re-decides tribe naming. */
export const AUDIO_IDENTITIES: AudioIdentity[] = [
  { id: 'star', label: 'STAR', baseFreq: 1320, events: BOT_EVENTS },
  ...Array.from({ length: 12 }, (_, i) => ({
    id: `tribe-${String(i + 1).padStart(2, '0')}`,
    label: `Tribe Principal ${String(i + 1).padStart(2, '0')}`,
    baseFreq: 440 + i * 40,
    events: BOT_EVENTS,
  })),
];

export interface QueuedSound {
  id: string; identityId: string; cue: SoundCue;
  priority: number; label: string;
}

/** One sound at a time, highest priority first, duplicates
 *  coalesced — many bots never become competing noise. */
export class SoundPriorityQueue {
  private items: QueuedSound[] = [];
  enqueue(item: QueuedSound): boolean {
    if (this.items.some((i) => i.id === item.id)) return false;
    this.items.push(item);
    this.items.sort((a, b) => b.priority - a.priority);
    return true;
  }
  next(): QueuedSound | null { return this.items.shift() ?? null; }
  peek(): QueuedSound | null { return this.items[0] ?? null; }
  get size(): number { return this.items.length; }
  clearBelow(priority: number): void {
    this.items = this.items.filter((i) => i.priority >= priority);
  }
}

export const EXECUTION_STATE = 'DISABLED' as const;

export function immersiveCommandProblems(): string[] {
  const p: string[] = [];
  if (UNIVERSAL_CONTROLS.length !== 12) p.push('universal controls != 12');
  if (UNIVERSAL_CONTROLS.some((c) => c.affectsCanonical !== false)) p.push('control affects canonical');
  if (SONIC_PACKS.length !== 8) p.push('sonic packs != 8');
  if (ALERT_LEVELS.length !== 5) p.push('alert levels != 5');
  if (ALERT_LEVELS.filter((a) => a.color === '#FF3B30').length !== 1) p.push('red must be critical only');
  if (AUDIO_IDENTITIES.length !== 13) p.push('audio identities != STAR+12');
  if (new Set(AUDIO_IDENTITIES.map((a) => a.baseFreq)).size !== 13) p.push('identity freqs not distinct');
  const est = financialSoundDecision({ kind: 'estimate', measured: false });
  if (est.victory || est.cue === 'profit' || est.cue === 'win') p.push('estimate must never victory');
  const sim = financialSoundDecision({ kind: 'simulated', measured: false });
  if (sim.victory) p.push('simulated must never victory');
  const un = financialSoundDecision({ kind: 'realized-profit', measured: false });
  if (un.play) p.push('unmeasured realized profit must refuse');
  const q = new SoundPriorityQueue();
  q.enqueue({ id: 'a', identityId: 'star', cue: 'select', priority: 1, label: 'info' });
  q.enqueue({ id: 'b', identityId: 'star', cue: 'error', priority: 5, label: 'critical' });
  if (q.next()?.id !== 'b') p.push('queue priority broken');
  if (EXECUTION_STATE !== 'DISABLED') p.push('execution must stay disabled');
  return p;
}

/* ---------- 8. Universal Experience Engine managers ---------- */

export interface ExperienceManager {
  id: string; label: string; owns: string;
  state: 'LOCAL_PREF' | 'RECORD_ONLY';
  affectsCanonical: false;
}

export const EXPERIENCE_MANAGERS: ExperienceManager[] = [
  ['control', 'Control Manager', 'Toggles, selectors, bubbles, presets, favorites'],
  ['zoom', 'Contextual Zoom Manager', 'Bubble illumination, expand/minimize/maximize, return to origin'],
  ['layout', 'Layout Manager', 'Screen-by-screen decks, density, declutter'],
  ['sonic', 'Sonic Manager', 'Packs, channels, priority queue, quiet mode'],
  ['alert', 'Alert Manager', '5 priority levels, visible equivalents, red discipline'],
  ['motion', 'Motion Manager', 'Transitions, reduced motion, zoom whoosh gating'],
  ['appearance', 'Appearance Manager', 'Theme presets, card finish, tokens (appearance only)'],
  ['identity-audio', 'Identity Audio Manager', 'STAR/Tribe audio identities, no overlap chaos'],
].map(([id, label, owns]) => ({
  id, label, owns, state: 'LOCAL_PREF' as const, affectsCanonical: false as const,
}));

/* ---------- 9. Screen-by-screen layouts ---------- */

export interface ScreenLayout {
  screen: string;
  primary: string;
  selectors: readonly string[];
  zoomTargets: readonly string[];
  /** Financial screens: confirm-gated, never one-tap execute. */
  financialGuard: 'none' | 'confirm-required' | 'execution-disabled';
}

export const SCREEN_LAYOUTS: ScreenLayout[] = [
  { screen: 'globe', primary: 'Floating selectors + zoom controls', selectors: ['World', 'Crypto', 'Earnings', 'Bots', 'Intelligence', 'Layers'], zoomTargets: ['Region', 'Layer', 'Alert'], financialGuard: 'none' },
  { screen: 'crypto', primary: 'Horizontal activity selectors', selectors: ['Trading', 'Yield', 'Mining', 'Arbitrage', 'Staking', 'Chains'], zoomTargets: ['Activity', 'Chain', 'Workspace'], financialGuard: 'execution-disabled' },
  { screen: 'bots', primary: 'Bot cards + expandable consoles', selectors: ['STAR', 'Tribes', 'Angels', 'Missions', 'Order'], zoomTargets: ['Bot', 'Mission', 'Tribe'], financialGuard: 'none' },
  { screen: 'earnings', primary: 'Profit/loss drilldowns, proof only', selectors: ['Category', 'Walkthroughs', 'Daily goals'], zoomTargets: ['Walkthrough', 'Proof record'], financialGuard: 'confirm-required' },
  { screen: 'assets', primary: 'Expandable asset cards, NO DATA honest', selectors: ['All', 'Crypto', 'Cash', 'Other'], zoomTargets: ['Asset', 'Position'], financialGuard: 'execution-disabled' },
  { screen: 'wallet', primary: 'Watch-only action selectors', selectors: ['Chains', 'Accounts', 'Watch-only'], zoomTargets: ['Account', 'Chain'], financialGuard: 'execution-disabled' },
  { screen: 'opportunities', primary: 'Filtering bubbles, prepared only', selectors: ['Stage', 'Risk', 'Sort'], zoomTargets: ['Opportunity', 'Risk card'], financialGuard: 'execution-disabled' },
  { screen: 'encyclopedia', primary: 'Hierarchical expandable navigation', selectors: ['Families', 'Majors', 'Types', 'Search depth'], zoomTargets: ['Family', 'Record'], financialGuard: 'none' },
  { screen: 'operations', primary: 'Mission + system selectors', selectors: ['Queue', 'Phase', 'Log density'], zoomTargets: ['Mission', 'Queue item'], financialGuard: 'none' },
  { screen: 'security', primary: 'Priority toggles + alert panels', selectors: ['Alert level', 'Angels', 'Sessions'], zoomTargets: ['Alert', 'Angel card'], financialGuard: 'confirm-required' },
  { screen: 'accounts', primary: 'Compact financial controls, duplicates separate', selectors: ['Account filter', 'Bills', 'Balances honest'], zoomTargets: ['Account', 'Bill'], financialGuard: 'confirm-required' },
  { screen: 'appearance', primary: 'Appearance Studio presets', selectors: ['Theme', 'Card finish', 'Density'], zoomTargets: ['Preset', 'Token set'], financialGuard: 'none' },
  { screen: 'sound', primary: 'Sound & Voice Studio', selectors: ['Pack', 'Profile', 'Channels', 'Quiet'], zoomTargets: ['Pack', 'Channel', 'Identity'], financialGuard: 'none' },
];

/* ---------- 10. Sonic Studio layout profiles ---------- */

export interface SonicProfile {
  id: string; label: string; pack: SonicPackId;
  density: 'compact' | 'comfortable' | 'large';
  motion: 'full' | 'reduced';
  state: 'LOCAL_PREF';
}

export const SONIC_PROFILES: SonicProfile[] = [
  { id: 'electric-command', label: 'Electric Command', pack: 'futuristic', density: 'compact', motion: 'full', state: 'LOCAL_PREF' },
  { id: 'silver-pro', label: 'Silver Pro', pack: 'minimal-professional', density: 'comfortable', motion: 'reduced', state: 'LOCAL_PREF' },
  { id: 'obsidian-night', label: 'Obsidian Night', pack: 'luxury-digital', density: 'comfortable', motion: 'reduced', state: 'LOCAL_PREF' },
  { id: 'arcade-xp', label: 'Arcade XP', pack: 'arcade', density: 'compact', motion: 'full', state: 'LOCAL_PREF' },
  { id: 'cinematic-ops', label: 'Cinematic Ops', pack: 'cinematic', density: 'large', motion: 'full', state: 'LOCAL_PREF' },
  { id: 'military-brief', label: 'Military Brief', pack: 'military-command', density: 'compact', motion: 'reduced', state: 'LOCAL_PREF' },
];

/* ---------- 11. Advanced audio controls ---------- */

export interface AdvancedAudioControl {
  id: string; label: string; kind: 'toggle' | 'selector' | 'slider';
  options?: readonly string[];
  state: 'LOCAL_PREF' | 'NOT_CONNECTED';
  gate?: string;
}

export const ADVANCED_AUDIO_CONTROLS: AdvancedAudioControl[] = [
  { id: 'eq-preset', label: 'EQ preset', kind: 'selector', options: ['Flat', 'Voice clear', 'Bass light', 'Treble soft'], state: 'LOCAL_PREF' },
  { id: 'spatial-width', label: 'Spatial width', kind: 'selector', options: ['Mono', 'Narrow', 'Wide'], state: 'LOCAL_PREF' },
  { id: 'ducking', label: 'Duck ambience under alerts', kind: 'toggle', state: 'LOCAL_PREF' },
  { id: 'priority-preempt', label: 'Critical preempts lower sounds', kind: 'toggle', state: 'LOCAL_PREF' },
  { id: 'per-category', label: 'Per-category enable/disable', kind: 'toggle', state: 'LOCAL_PREF' },
  { id: 'preview', label: 'Preview any cue (labelled preview)', kind: 'toggle', state: 'LOCAL_PREF' },
  { id: 'voice-briefings', label: 'STAR voice briefings', kind: 'toggle', state: 'NOT_CONNECTED', gate: 'Voice synthesis not wired in this build.' },
  { id: 'push-sounds', label: 'Push notification sounds', kind: 'toggle', state: 'NOT_CONNECTED', gate: 'Push notifications not connected.' },
];

/* ---------- 12. Implementation phases ---------- */

export const IMMERSIVE_PHASES = [
  { phase: 1, label: 'Universal controls + selector framework', state: 'DONE_RECORD' },
  { phase: 2, label: 'Contextual zoom + screen layouts', state: 'DONE_RECORD' },
  { phase: 3, label: 'Sonic Engine packs + Sound & Voice Studio', state: 'DONE_RECORD' },
  { phase: 4, label: 'Profit/loss audio intelligence + alert priority', state: 'DONE_RECORD' },
  { phase: 5, label: 'STAR/Tribe identities + priority queue', state: 'DONE_RECORD' },
  { phase: 6, label: 'Voice briefings + push sounds', state: 'NOT_CONNECTED' },
  { phase: 7, label: 'Device proof: Galaxy rendered check + sound on hardware', state: 'WAITING_OWNER' },
] as const;

export function experienceEngineProblems(): string[] {
  const p: string[] = [];
  if (EXPERIENCE_MANAGERS.length !== 8) p.push('managers != 8');
  if (SCREEN_LAYOUTS.length !== 13) p.push('screen layouts != 13');
  const fin = SCREEN_LAYOUTS.filter((s) => ['crypto', 'wallet', 'assets', 'opportunities'].includes(s.screen));
  if (fin.some((s) => s.financialGuard !== 'execution-disabled')) p.push('financial screen not execution-disabled');
  if (!SONIC_PROFILES.some((s) => s.id === 'electric-command')) p.push('Electric Command profile missing');
  if (ADVANCED_AUDIO_CONTROLS.some((c) => c.state === 'NOT_CONNECTED' && !c.gate)) p.push('not-connected audio control needs gate reason');
  if (IMMERSIVE_PHASES.some((ph) => ph.state === 'DONE_RECORD' && ph.phase > 5)) p.push('later phase claimed done');
  return p;
}
