/* MTI6 Sound/Zoom Adoption contract.
 *
 * Bridges the pieces already built — sound-engine.ts (16 local
 * WebAudio cues), immersive-command.ts (zoom lifecycle, sonic
 * packs, profit/loss truth, 5-level alerts, Sound & Voice
 * Studio prefs, priority queue) and screen-controls.ts (25
 * per-screen control decks) — into ONE per-screen decision
 * layer a screen calls instead of inventing its own sounds:
 *
 *   screen event -> cueForScreenEvent() -> { play, cue, ... }
 *   zoom action  -> zoomAdoptionTransition() -> state + cue
 *
 * HONEST STATE: this is the adoption CONTRACT, ready to wire.
 * It does not by itself wire any screen (screens family stays
 * untouched in background lanes), so every entry is
 * CONTRACT_READY / wired:false until a screen actually calls
 * it and that is verified in preview. Nothing here affects
 * canonical data, taxonomy, provenance, financial state,
 * permissions or execution. Execution stays DISABLED.
 *
 * TRUTH LAW (inherited, re-enforced here):
 * - win/lose/profit/loss only for verified realized events
 *   with measured evidence, on a financial screen, with a
 *   measured amount whose sign matches the claim. Zero is
 *   not profit or loss; unknown/null amount is NO_DATA and
 *   refuses. Unrealized/estimate/simulated/discovery never
 *   get a victory cue.
 * - Mute/volume-off silences everything; quiet mode lets
 *   only high/critical alerts through; reduced motion
 *   silences zoom whooshes (the zoom state still moves and
 *   the visible equivalent always remains).
 * - Before the first user gesture arms the engine, every
 *   decision is an honest no-play (autoplay law).
 * - Audio is never the only signal: every decision carries
 *   a visibleEquivalent label. */

import type { SoundCue, VolumeLevel } from './sound-engine';
import { MEASURED_ONLY_CUES, SOUND_CUES } from './sound-engine';
import type {
  AlertLevel, FinancialEventKind, SoundChannel, StudioPrefs,
  ZoomState, ZoomWindow,
} from './immersive-command';
import {
  ALERT_LEVELS, DEFAULT_STUDIO_PREFS, EXECUTION_STATE,
  financialSoundDecision, makeZoomWindow, zoomTransition,
} from './immersive-command';
import { SCREEN_CONTROL_DECKS } from './screen-controls';

/* ---------- 1. Per-screen cue map (all 25 decks) ---------- */

export type ScreenSoundClass =
  | 'financial'   // may request measured profit/loss cues
  | 'alerting'    // alert cues are first-class here
  | 'interface';  // interface cues only

/** Screens where a measured realized profit/loss cue is even
 *  meaningful. Everywhere else such a request is refused as
 *  wrong-screen instead of sounding like money happened. */
export const FINANCIAL_SOUND_SCREENS: ReadonlySet<string> = new Set([
  'crypto', 'earnings', 'wallet', 'opportunities', 'positions',
  'crypto-market', 'accounts-finance', 'money-radar',
  'opportunity-dashboard', 'crypto-workspaces',
]);

export const ALERTING_SOUND_SCREENS: ReadonlySet<string> = new Set([
  'globe', 'security', 'cockpit-status', 'operations', 'bots',
  'web-bot-work',
]);

export interface ScreenCueMapEntry {
  screenId: string;
  soundClass: ScreenSoundClass;
  /** Channel whose studio volume governs interface cues. */
  channel: SoundChannel;
  cues: {
    enter: SoundCue; tap: SoundCue; select: SoundCue;
    toggleOn: SoundCue; toggleOff: SoundCue;
    zoomIn: SoundCue; zoomOut: SoundCue;
    open: SoundCue; close: SoundCue;
    success: SoundCue; error: SoundCue; milestone: SoundCue;
  };
  /** Measured-only cues this screen may ever request. */
  financialCues: readonly SoundCue[];
  adoption: 'CONTRACT_READY';
  wired: false;
  affectsCanonical: false;
}

const BASE_CUES: ScreenCueMapEntry['cues'] = {
  enter: 'open', tap: 'click', select: 'select',
  toggleOn: 'toggle-on', toggleOff: 'toggle-off',
  zoomIn: 'zoom-in', zoomOut: 'zoom-out',
  open: 'open', close: 'close',
  success: 'success', error: 'error', milestone: 'milestone',
};

export const SCREEN_CUE_MAP: ScreenCueMapEntry[] =
  SCREEN_CONTROL_DECKS.map((deck) => {
    const financial = FINANCIAL_SOUND_SCREENS.has(deck.screenId);
    const alerting = ALERTING_SOUND_SCREENS.has(deck.screenId);
    return {
      screenId: deck.screenId,
      soundClass: financial ? 'financial' : alerting ? 'alerting' : 'interface',
      channel: 'interface',
      cues: { ...BASE_CUES },
      financialCues: financial ? [...MEASURED_ONLY_CUES] : [],
      adoption: 'CONTRACT_READY',
      wired: false,
      affectsCanonical: false,
    };
  });

export const screenCueEntry = (screenId: string): ScreenCueMapEntry | null =>
  SCREEN_CUE_MAP.find((e) => e.screenId === screenId) ?? null;

/* ---------- 2. Adoption prefs gate: mute / quiet / motion ---------- */

export interface AdoptionPrefs {
  /** Master mute (sound-engine enabled=false or volume off). */
  muted: boolean;
  volume: VolumeLevel;
  quietMode: boolean;
  reducedMotion: boolean;
  /** Engine armed by a first user gesture (autoplay law). */
  armed: boolean;
  /** Per-category switches from the Studio; missing = on. */
  categories?: Record<string, boolean>;
}

export const DEFAULT_ADOPTION_PREFS: AdoptionPrefs = {
  muted: false, volume: 'medium', quietMode: false,
  reducedMotion: false, armed: false,
};

/** Derive adoption prefs from Studio prefs + engine state.
 *  Master volume 'off' is a mute; quiet/reduced-motion carry
 *  through; armed must come from the real engine, never assumed. */
export function adoptionPrefsFromStudio(
  studio: StudioPrefs = DEFAULT_STUDIO_PREFS, armed = false,
): AdoptionPrefs {
  return {
    muted: studio.volumes.master === 'off',
    volume: studio.volumes.master,
    quietMode: studio.quietMode,
    reducedMotion: studio.reducedMotion,
    armed,
    categories: studio.categories,
  };
}

export type SilenceReason =
  | 'MUTED' | 'VOLUME_OFF' | 'QUIET_MODE' | 'REDUCED_MOTION'
  | 'NOT_ARMED' | 'CATEGORY_OFF' | 'UNMEASURED' | 'WRONG_SCREEN'
  | 'SIGN_MISMATCH' | 'ZERO_NOT_PROFIT_LOSS' | 'NO_DATA'
  | 'UNKNOWN_SCREEN' | 'ILLEGAL_ZOOM' | 'NO_CUE_BY_DESIGN' | null;

export interface CueDecision {
  play: boolean;
  cue: SoundCue | null;
  channel: SoundChannel;
  /** 1..5, alert scale; interface cues sit at 1. */
  priority: number;
  label: string;
  reason: string;
  silenceReason: SilenceReason;
  /** Audio is never the only signal. */
  visibleEquivalent: string;
  victory: boolean;
}

const silent = (
  channel: SoundChannel, priority: number, label: string,
  silenceReason: Exclude<SilenceReason, null>, reason: string,
  visibleEquivalent: string,
): CueDecision => ({
  play: false, cue: null, channel, priority, label, reason,
  silenceReason, visibleEquivalent, victory: false,
});

/** Gate order is deliberate: truth refusals (unmeasured,
 *  wrong screen, sign) are decided by callers BEFORE this;
 *  here mute beats quiet beats category beats reduced-motion
 *  (zoom cues only) beats not-armed, so the reported reason
 *  is the owner's strongest setting, not an accident. */
function gate(
  cue: SoundCue, channel: SoundChannel, priority: number,
  label: string, visibleEquivalent: string,
  prefs: AdoptionPrefs, alert?: AlertLevel, victory = false,
): CueDecision {
  if (prefs.muted) return silent(channel, priority, label, 'MUTED',
    'Muted by owner — visible equivalent only.', visibleEquivalent);
  if (prefs.volume === 'off') return silent(channel, priority, label,
    'VOLUME_OFF', 'Volume off — visible equivalent only.', visibleEquivalent);
  if (prefs.quietMode && !(alert === 'high' || alert === 'critical')) {
    return silent(channel, priority, label, 'QUIET_MODE',
      'Quiet mode: only high/critical alerts sound.', visibleEquivalent);
  }
  const category = channel === 'profitLoss' ? 'profitLoss'
    : channel === 'alert' ? 'alerts' : 'interface';
  if (prefs.categories && prefs.categories[category] === false) {
    return silent(channel, priority, label, 'CATEGORY_OFF',
      `${category} category switched off in Sound Studio.`, visibleEquivalent);
  }
  if (prefs.reducedMotion && (cue === 'zoom-in' || cue === 'zoom-out')) {
    return silent(channel, priority, label, 'REDUCED_MOTION',
      'Reduced motion silences zoom whoosh; zoom still happens visibly.',
      visibleEquivalent);
  }
  if (!prefs.armed) return silent(channel, priority, label, 'NOT_ARMED',
    'Engine not armed yet — first user tap arms it (autoplay law).',
    visibleEquivalent);
  return {
    play: true, cue, channel, priority, label,
    reason: 'Allowed by prefs gate.', silenceReason: null,
    visibleEquivalent, victory,
  };
}

/* ---------- 3. Screen events -> cue decisions ---------- */

export type ScreenSoundEvent =
  | 'enter' | 'tap' | 'select' | 'toggle-on' | 'toggle-off'
  | 'zoom-in' | 'zoom-out' | 'open' | 'close'
  | 'success' | 'error' | 'milestone';

const EVENT_CUE_KEY: Record<ScreenSoundEvent, keyof ScreenCueMapEntry['cues']> = {
  enter: 'enter', tap: 'tap', select: 'select',
  'toggle-on': 'toggleOn', 'toggle-off': 'toggleOff',
  'zoom-in': 'zoomIn', 'zoom-out': 'zoomOut',
  open: 'open', close: 'close',
  success: 'success', error: 'error', milestone: 'milestone',
};

export function cueForScreenEvent(
  screenId: string, event: ScreenSoundEvent,
  prefs: AdoptionPrefs = DEFAULT_ADOPTION_PREFS,
): CueDecision {
  const entry = screenCueEntry(screenId);
  if (!entry) return silent('interface', 1, 'UNKNOWN_SCREEN',
    'UNKNOWN_SCREEN', `No cue map entry for "${screenId}" — no sound invented.`,
    'Screen shown without sound.');
  const cue = entry.cues[EVENT_CUE_KEY[event]];
  return gate(cue, entry.channel, 1, event.toUpperCase().replace(/-/g, '_'),
    `${screenId}: ${event} shown on screen.`, prefs);
}

/* ---------- 4. Alert priority adoption ---------- */

export const alertPriority = (level: AlertLevel): number =>
  ALERT_LEVELS.find((a) => a.level === level)?.priority ?? 1;

export function cueForAlert(
  screenId: string, level: AlertLevel,
  prefs: AdoptionPrefs = DEFAULT_ADOPTION_PREFS,
  opts: { active?: boolean } = {},
): CueDecision {
  const entry = screenCueEntry(screenId);
  if (!entry) return silent('alert', alertPriority(level), 'UNKNOWN_SCREEN',
    'UNKNOWN_SCREEN', `No cue map entry for "${screenId}".`,
    'Alert shown without sound.');
  const spec = ALERT_LEVELS.find((a) => a.level === level)!;
  /* Red/critical discipline: a critical cue for a condition
   * that is not genuinely active is refused, never decorative. */
  if (level === 'critical' && opts.active !== true) {
    return silent('alert', spec.priority, 'CRITICAL_INACTIVE', 'UNMEASURED',
      'Critical sound only for a genuine active condition.',
      'Critical banner shown only while condition is active.');
  }
  return gate(spec.cue, 'alert', spec.priority, level.toUpperCase(),
    `${level} alert banner on ${screenId} (${spec.color}).`, prefs, level);
}

/** One sound at a time: an incoming cue preempts what is
 *  playing only at strictly higher priority; equal/lower
 *  queues behind it (SoundPriorityQueue) or coalesces. */
export const shouldPreempt = (
  playingPriority: number | null, incomingPriority: number,
): boolean => playingPriority === null || incomingPriority > playingPriority;

/* ---------- 5. Profit/loss truth adoption ---------- */

export interface FinancialCueRequest {
  screenId: string;
  kind: FinancialEventKind;
  measured: boolean;
  tier?: 'small' | 'moderate' | 'major';
  /** Measured amount when one exists. null/undefined = NO_DATA,
   *  never treated as 0; 0 is measured zero, not profit/loss. */
  amount?: number | null;
}

export function cueForFinancialEvent(
  req: FinancialCueRequest,
  prefs: AdoptionPrefs = DEFAULT_ADOPTION_PREFS,
): CueDecision {
  const entry = screenCueEntry(req.screenId);
  const visible = `${req.screenId}: ${req.kind} record shown with its label.`;
  if (!entry) return silent('profitLoss', 2, 'UNKNOWN_SCREEN',
    'UNKNOWN_SCREEN', `No cue map entry for "${req.screenId}".`, visible);
  const realized = req.kind === 'realized-profit'
    || req.kind === 'realized-loss' || req.kind === 'payout-received';
  if (realized && entry.soundClass !== 'financial') {
    return silent('profitLoss', 2, 'WRONG_SCREEN', 'WRONG_SCREEN',
      `Realized profit/loss sounds belong on financial screens, not ${req.screenId}.`,
      visible);
  }
  if (realized && req.measured) {
    if (req.amount === null || req.amount === undefined
      || !Number.isFinite(req.amount)) {
      return silent('profitLoss', 2, 'NO_DATA', 'NO_DATA',
        'No measured amount — NO_DATA is not zero and never sounds like profit/loss.',
        visible);
    }
    if (req.amount === 0) {
      return silent('profitLoss', 2, 'ZERO', 'ZERO_NOT_PROFIT_LOSS',
        'Measured zero is neither profit nor loss — no outcome cue.', visible);
    }
    const wantsPositive = req.kind !== 'realized-loss';
    if ((req.amount > 0) !== wantsPositive) {
      return silent('profitLoss', 2, 'SIGN_MISMATCH', 'SIGN_MISMATCH',
        'Measured amount sign contradicts the claimed outcome — refused.',
        visible);
    }
  }
  const d = financialSoundDecision(
    { kind: req.kind, measured: req.measured, tier: req.tier });
  if (!d.play || !d.cue) {
    return silent('profitLoss', 2, d.label, 'UNMEASURED', d.reason, visible);
  }
  const alert: AlertLevel | undefined =
    req.kind === 'liquidation-warning' ? 'critical'
    : req.kind === 'risk-threshold' ? 'high' : undefined;
  const channel: SoundChannel = alert ? 'alert' : 'profitLoss';
  const decided = gate(d.cue, channel, alert ? alertPriority(alert) : 2,
    d.label, visible, prefs, alert, d.victory);
  return { ...decided, reason: decided.play ? d.reason : decided.reason };
}

/* ---------- 6. Zoom-state adoption ---------- */

export const ZOOM_STATES: readonly ZoomState[] = [
  'closed', 'illuminated', 'expanding', 'open',
  'minimized', 'maximized', 'closing',
];

export interface ZoomAdoptionResult {
  window: ZoomWindow;
  accepted: boolean;
  decision: CueDecision;
}

/** Zoom state machine + prefs gate together: reduced motion
 *  or mute silences the whoosh but NEVER blocks the zoom;
 *  illegal actions change nothing and sound nothing. Form is
 *  sheet on narrow (phone), panel otherwise; closing returns
 *  to origin and STAR stays accessible in every state. */
export function zoomAdoptionTransition(
  w: ZoomWindow, action: string,
  prefs: AdoptionPrefs = DEFAULT_ADOPTION_PREFS,
): ZoomAdoptionResult {
  const r = zoomTransition(w, action);
  const visible = `Zoom ${r.window.state} shown for ${w.id}.`;
  if (!r.accepted) {
    return {
      window: w, accepted: false,
      decision: silent('interface', 1, 'ILLEGAL_ZOOM', 'ILLEGAL_ZOOM',
        `"${action}" is not legal from "${w.state}" — state unchanged.`, visible),
    };
  }
  if (!r.cue) {
    return {
      window: r.window, accepted: true,
      decision: silent('interface', 1, r.window.state.toUpperCase(),
        'NO_CUE_BY_DESIGN', 'Settled state — no cue by design.', visible),
    };
  }
  return {
    window: r.window, accepted: true,
    decision: gate(r.cue, 'interface', 1,
      r.window.state.toUpperCase(), visible, prefs),
  };
}

export const makeAdoptionZoom = makeZoomWindow;

/* ---------- 7. Validator ---------- */

export function soundZoomAdoptionProblems(): string[] {
  const p: string[] = [];
  if (SCREEN_CUE_MAP.length !== SCREEN_CONTROL_DECKS.length) {
    p.push('cue map does not cover every screen deck');
  }
  if (SCREEN_CUE_MAP.length !== 25) p.push(`screens ${SCREEN_CUE_MAP.length} != 25`);
  const ids = new Set<string>();
  for (const e of SCREEN_CUE_MAP) {
    if (ids.has(e.screenId)) p.push(`duplicate ${e.screenId}`);
    ids.add(e.screenId);
    if (e.wired !== false || e.adoption !== 'CONTRACT_READY') {
      p.push(`${e.screenId} claims wired without preview proof`);
    }
    if (e.affectsCanonical !== false) p.push(`${e.screenId} affects canonical`);
    for (const cue of Object.values(e.cues)) {
      if (!SOUND_CUES[cue]) p.push(`${e.screenId} unknown cue ${cue}`);
      if (MEASURED_ONLY_CUES.includes(cue)) {
        p.push(`${e.screenId} interface cue ${cue} is measured-only`);
      }
    }
    if (e.soundClass !== 'financial' && e.financialCues.length) {
      p.push(`${e.screenId} non-financial screen holds financial cues`);
    }
  }
  for (const s of FINANCIAL_SOUND_SCREENS) {
    if (!ids.has(s)) p.push(`financial screen ${s} not a real deck`);
  }
  const armed: AdoptionPrefs = { ...DEFAULT_ADOPTION_PREFS, armed: true };
  if (cueForScreenEvent('globe', 'tap', { ...armed, muted: true }).play) {
    p.push('mute must silence interface cues');
  }
  if (cueForAlert('security', 'critical', { ...armed, quietMode: true },
    { active: true }).play !== true) p.push('quiet must let active critical through');
  if (cueForAlert('security', 'caution', { ...armed, quietMode: true }).play) {
    p.push('quiet must silence caution');
  }
  if (cueForFinancialEvent(
    { screenId: 'positions', kind: 'estimate', measured: false }, armed).victory) {
    p.push('estimate must never victory');
  }
  if (cueForFinancialEvent(
    { screenId: 'globe', kind: 'realized-profit', measured: true, amount: 5 },
    armed).play) p.push('profit cue on non-financial screen must refuse');
  if (EXECUTION_STATE !== 'DISABLED') p.push('execution must stay disabled');
  return p;
}

export { EXECUTION_STATE };
