/* Bot voice system (2026-12-19, owner: "A voice"): every bot
 * speaks through the browser's own speechSynthesis — no
 * external TTS, no keys, nothing leaves the device. STAR is
 * the deep regular voice (low pitch, measured rate). Each
 * Tribe principal gets a distinct pitch/rate; the 7 Angels
 * are robot voices (clipped rate, extreme pitch — browsers
 * cannot truly vocode, so we never claim they do). If the
 * browser has no speech engine, callers must say so honestly
 * (canSpeak false), never pretend a bot spoke. */
import { canSpeak, chunkForSpeech } from './a11y-depth';

export type VoiceKind = 'STAR' | 'TRIBE' | 'ANGEL' | 'WORKER';
export interface VoiceProfile {
  id: string; name: string; kind: VoiceKind;
  pitch: number; /* 0..2, 1 = system normal */
  rate: number;  /* 0.5..1.5 */
  line: string;  /* one-tap test line */
}

/* STAR: deep + regular, progressively deeper per owner pref. */
export const STAR_VOICE: VoiceProfile = {
  id: 'STAR', name: 'STAR', kind: 'STAR', pitch: 0.55, rate: 0.92,
  line: 'I am STAR. How can I assist you?',
};

/* 12 Tribe principals (MANASSEH canonical). Distinct pitch
 * steps around STAR so each is recognisable by ear alone. */
const TRIBES: Array<[string, number, number]> = [
  ['JUDAH', 0.7, 0.95], ['REUBEN', 0.8, 0.9], ['GAD', 0.65, 1.0],
  ['ASHER', 0.9, 0.95], ['NAPHTALI', 1.0, 1.05], ['MANASSEH', 0.75, 0.92],
  ['SIMEON', 0.85, 0.88], ['LEVI', 0.95, 0.9], ['ISSACHAR', 0.72, 0.85],
  ['ZEBULUN', 1.05, 1.0], ['JOSEPH', 0.88, 0.94], ['BENJAMIN', 1.1, 1.02],
];
/* 7 Angels: robot register — SARIEL/SARAQAEL is one angel. */
const ANGELS: Array<[string, number, number]> = [
  ['MICHAEL', 0.4, 0.85], ['GABRIEL', 1.3, 0.9], ['RAPHAEL', 1.15, 0.88],
  ['URIEL', 0.5, 0.82], ['RAGUEL', 1.4, 0.92], ['SARIEL', 0.45, 0.9],
  ['REMIEL', 1.25, 0.86],
];

export const VOICE_PROFILES: VoiceProfile[] = [
  STAR_VOICE,
  ...TRIBES.map(([name, pitch, rate]): VoiceProfile => ({
    id: name, name, kind: 'TRIBE', pitch, rate,
    line: `I am ${name.charAt(0) + name.slice(1).toLowerCase()}, of the Twelve Tribes. Ready.`,
  })),
  ...ANGELS.map(([name, pitch, rate]): VoiceProfile => ({
    id: name, name, kind: 'ANGEL', pitch, rate,
    line: `I am ${name.charAt(0) + name.slice(1).toLowerCase()}. Angel watch active.`,
  })),
];

const BY_ID = new Map(VOICE_PROFILES.map((p) => [p.id, p]));
/** Unknown bot id -> worker default, never a guessed identity. */
export function voiceFor(id: string): VoiceProfile {
  /* Canonical registry ids are tribe-judah / angel-michael. */
  let key = id.toUpperCase().replace(/^(TRIBE|ANGEL)-/, ''); if (key === 'DAN') key = 'MANASSEH'; if (key === 'SARAQAEL') key = 'SARIEL';
  return BY_ID.get(key) ?? {
    id: id.toUpperCase(), name: id.toUpperCase(), kind: 'WORKER',
    pitch: 1, rate: 1, line: 'Worker ready.',
  };
}

/* Owner-picked system voice (by name) per kind; persisted
 * locally, corrupt/unknown values fall back to auto-pick. */
export const VOICE_KEY = 'mti6_voice_v1';
export type VoicePicks = Partial<Record<VoiceKind, string>>;
export function parseVoicePicks(raw: string | null): VoicePicks {
  if (!raw) return {};
  try {
    const p = JSON.parse(raw) as Record<string, unknown>;
    const out: VoicePicks = {};
    for (const k of ['STAR', 'TRIBE', 'ANGEL', 'WORKER'] as VoiceKind[]) {
      if (typeof p[k] === 'string' && p[k]) out[k] = p[k] as string;
    }
    return out;
  } catch { return {}; }
}
export function loadVoicePicks(): VoicePicks {
  try { return parseVoicePicks(window.localStorage.getItem(VOICE_KEY)); }
  catch { return {}; }
}
export function saveVoicePick(kind: VoiceKind, voiceName: string): VoicePicks {
  const picks = { ...loadVoicePicks(), [kind]: voiceName };
  try { window.localStorage.setItem(VOICE_KEY, JSON.stringify(picks)); }
  catch { /* storage unavailable: pick applies this session only */ }
  return picks;
}

/** System voices this browser actually offers (may load async;
 * empty = none yet/none at all — caller states that honestly). */
export function systemVoices(): SpeechSynthesisVoice[] {
  if (!canSpeak()) return [];
  try { return window.speechSynthesis.getVoices(); } catch { return []; }
}

/** Pick: owner choice first, else first English voice, else
 * browser default. Pure given the voice list — testable. */
export function pickVoice(
  voices: Array<{ name: string; lang: string }>,
  wanted?: string,
): { name: string; lang: string } | undefined {
  if (!voices.length) return undefined;
  return voices.find((v) => v.name === wanted)
    ?? voices.find((v) => v.lang.toLowerCase().startsWith('en'))
    ?? voices[0];
}

/** Speak as a bot. Returns chunk count; 0 = no speech engine
 * or nothing to say (caller shows the honest fallback). */
export interface SpeakRegional { langPrefix?: string; pitch?: number; rate?: number; volume?: number }
export function speakAs(botId: string, text: string, onDone?: () => void, regional?: SpeakRegional): number {
  if (!canSpeak()) return 0;
  const chunks = chunkForSpeech(text);
  if (!chunks.length) return 0;
  const profile = voiceFor(botId);
  const voices = systemVoices();
  // Regional: only a real device voice whose lang matches; never a fake accent.
  const regionalVoice = regional?.langPrefix
    ? voices.find((v) => v.lang.toLowerCase().startsWith(regional.langPrefix!.toLowerCase()))
    : undefined;
  const voice = regionalVoice ?? pickVoice(voices, loadVoicePicks()[profile.kind]);
  window.speechSynthesis.cancel();
  chunks.forEach((c, i) => {
    const u = new SpeechSynthesisUtterance(c);
    u.pitch = regional?.pitch ?? profile.pitch; u.rate = regional?.rate ?? profile.rate;
    if (regional?.volume !== undefined) u.volume = regional.volume;
    if (voice) u.voice = voice as SpeechSynthesisVoice;
    if (i === chunks.length - 1 && onDone) { u.onend = onDone; u.onerror = onDone; }
    window.speechSynthesis.speak(u);
  });
  return chunks.length;
}
export { canSpeak };
