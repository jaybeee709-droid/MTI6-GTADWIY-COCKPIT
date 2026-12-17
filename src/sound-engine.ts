/* MTI6 Immersive Sound Engine (Daniel 2026-12-16 20:24:
 * "add sound clicks zoom sound winning sounds losing sounds
 * profit loss sounds alert sounds everything immersive").
 *
 * Locally generated WebAudio tones only — no external files,
 * no network, no credits. Sounds start only after a user
 * gesture (browser autoplay law): the first tap/click arms
 * the engine; before that every call is an honest no-op.
 * Mute toggle + volume selector persist locally. Reduced
 * motion preference also silences zoom whooshes.
 *
 * TRUTH LAW: profit/loss/win/lose sounds fire ONLY on real
 * measured events passed in by callers with measured=true.
 * The engine refuses unmeasured profit/loss cues — a sound
 * must never fabricate a win, a loss, or earnings. */

export type SoundCue =
  | 'click' | 'select' | 'toggle-on' | 'toggle-off'
  | 'zoom-in' | 'zoom-out' | 'open' | 'close'
  | 'win' | 'lose' | 'profit' | 'loss'
  | 'alert' | 'milestone' | 'error' | 'success';

export interface ToneStep { freq: number; at: number; dur: number; type: OscillatorType; gain: number }

/** Pure cue recipes — testable without audio hardware. */
export const SOUND_CUES: Record<SoundCue, ToneStep[]> = {
  click: [{ freq: 880, at: 0, dur: 0.05, type: 'sine', gain: 0.5 }],
  select: [
    { freq: 660, at: 0, dur: 0.06, type: 'sine', gain: 0.45 },
    { freq: 990, at: 0.05, dur: 0.08, type: 'sine', gain: 0.45 },
  ],
  'toggle-on': [
    { freq: 523, at: 0, dur: 0.07, type: 'triangle', gain: 0.5 },
    { freq: 784, at: 0.06, dur: 0.1, type: 'triangle', gain: 0.5 },
  ],
  'toggle-off': [
    { freq: 784, at: 0, dur: 0.07, type: 'triangle', gain: 0.45 },
    { freq: 523, at: 0.06, dur: 0.1, type: 'triangle', gain: 0.45 },
  ],
  'zoom-in': [
    { freq: 300, at: 0, dur: 0.16, type: 'sine', gain: 0.35 },
    { freq: 600, at: 0.08, dur: 0.16, type: 'sine', gain: 0.35 },
    { freq: 1200, at: 0.16, dur: 0.14, type: 'sine', gain: 0.3 },
  ],
  'zoom-out': [
    { freq: 1200, at: 0, dur: 0.14, type: 'sine', gain: 0.3 },
    { freq: 600, at: 0.08, dur: 0.16, type: 'sine', gain: 0.35 },
    { freq: 300, at: 0.16, dur: 0.16, type: 'sine', gain: 0.35 },
  ],
  open: [{ freq: 440, at: 0, dur: 0.09, type: 'triangle', gain: 0.4 }, { freq: 880, at: 0.07, dur: 0.12, type: 'triangle', gain: 0.4 }],
  close: [{ freq: 880, at: 0, dur: 0.09, type: 'triangle', gain: 0.35 }, { freq: 440, at: 0.07, dur: 0.12, type: 'triangle', gain: 0.35 }],
  win: [523, 659, 784, 1047].map((freq, i) => ({ freq, at: i * 0.11, dur: 0.16, type: 'triangle' as OscillatorType, gain: 0.5 })),
  lose: [392, 330, 262].map((freq, i) => ({ freq, at: i * 0.14, dur: 0.2, type: 'triangle' as OscillatorType, gain: 0.45 })),
  profit: [659, 880, 1319].map((freq, i) => ({ freq, at: i * 0.09, dur: 0.15, type: 'sine' as OscillatorType, gain: 0.5 })),
  loss: [440, 349, 262].map((freq, i) => ({ freq, at: i * 0.12, dur: 0.18, type: 'sine' as OscillatorType, gain: 0.45 })),
  alert: [
    { freq: 1047, at: 0, dur: 0.12, type: 'square', gain: 0.22 },
    { freq: 1047, at: 0.18, dur: 0.12, type: 'square', gain: 0.22 },
  ],
  milestone: [523, 784, 1047, 1568].map((freq, i) => ({ freq, at: i * 0.1, dur: 0.2, type: 'triangle' as OscillatorType, gain: 0.5 })),
  error: [{ freq: 220, at: 0, dur: 0.18, type: 'sawtooth', gain: 0.25 }],
  success: [{ freq: 784, at: 0, dur: 0.1, type: 'sine', gain: 0.45 }, { freq: 1175, at: 0.09, dur: 0.14, type: 'sine', gain: 0.45 }],
};

/** Cues that claim a financial/game outcome — measured only. */
export const MEASURED_ONLY_CUES: SoundCue[] = ['win', 'lose', 'profit', 'loss'];

export type VolumeLevel = 'off' | 'low' | 'medium' | 'high';
export const VOLUME_GAIN: Record<VolumeLevel, number> = {
  off: 0, low: 0.08, medium: 0.18, high: 0.32,
};

export interface SoundPrefs { enabled: boolean; volume: VolumeLevel }
export const DEFAULT_SOUND_PREFS: SoundPrefs = { enabled: true, volume: 'medium' };
const PREFS_KEY = 'mti6-sound-prefs-v1';

export function loadSoundPrefs(): SoundPrefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_SOUND_PREFS;
    const p = JSON.parse(raw) as Partial<SoundPrefs>;
    return {
      enabled: p.enabled !== false,
      volume: (['off', 'low', 'medium', 'high'] as const).includes(p.volume as VolumeLevel)
        ? (p.volume as VolumeLevel) : 'medium',
    };
  } catch { return DEFAULT_SOUND_PREFS; }
}

export function saveSoundPrefs(p: SoundPrefs): void {
  try { localStorage.setItem(PREFS_KEY, JSON.stringify(p)); } catch { /* session-only */ }
}

let ctx: AudioContext | null = null;
let armed = false;

/** Arm on first user gesture; safe to call repeatedly. */
export function armSoundEngine(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (!ctx) {
      const AC = window.AudioContext
        || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    armed = true;
    return true;
  } catch { return false; }
}

export const soundEngineArmed = (): boolean => armed;

export interface PlayOptions {
  prefs?: SoundPrefs;
  /** Required true for win/lose/profit/loss — real measured event. */
  measured?: boolean;
  reducedMotion?: boolean;
}

/** Returns true only if tones were actually scheduled. */
export function playSound(cue: SoundCue, opts: PlayOptions = {}): boolean {
  if (MEASURED_ONLY_CUES.includes(cue) && opts.measured !== true) return false;
  const prefs = opts.prefs ?? loadSoundPrefs();
  if (!prefs.enabled || prefs.volume === 'off') return false;
  if (opts.reducedMotion && (cue === 'zoom-in' || cue === 'zoom-out')) return false;
  if (!armed || !ctx) return false;
  try {
    const master = VOLUME_GAIN[prefs.volume];
    const now = ctx.currentTime;
    for (const step of SOUND_CUES[cue]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = step.type;
      osc.frequency.value = step.freq;
      const start = now + step.at;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(master * step.gain, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + step.dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + step.dur + 0.02);
    }
    return true;
  } catch { return false; }
}

export function soundEngineProblems(): string[] {
  const problems: string[] = [];
  const cues = Object.keys(SOUND_CUES) as SoundCue[];
  if (cues.length !== 16) problems.push(`cue count ${cues.length} != 16`);
  for (const cue of cues) {
    if (!SOUND_CUES[cue].length) problems.push(`${cue} empty`);
    for (const s of SOUND_CUES[cue]) {
      if (s.freq < 50 || s.freq > 5000) problems.push(`${cue} freq out of range`);
      if (s.gain <= 0 || s.gain > 1) problems.push(`${cue} gain out of range`);
    }
  }
  if (VOLUME_GAIN.off !== 0) problems.push('off must be silent');
  if (!(VOLUME_GAIN.low < VOLUME_GAIN.medium && VOLUME_GAIN.medium < VOLUME_GAIN.high)) {
    problems.push('volume ladder not ascending');
  }
  return problems;
}
