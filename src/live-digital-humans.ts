/* Live digital humans (owner Dec 23 2026: "We want that" —
 * live digital humans, real-time talking moving).
 * Honest scope: real-time animated realistic figures in-page
 * (STAR + 12 Tribes royal people, 7 Angels + workers glowing
 * robots) with blinking, breathing sway, gaze-follow, motion
 * (idle/walk/run/wave/talk) and mouth movement ONLY while real
 * browser speech is speaking. This is PAGE_OPEN animation, not
 * photoreal 3D, not a photograph, not autonomous runtime:
 * execution stays NOT_CONNECTED, Daniel approves and signs. */
import { ANGEL_LOOKS, TRIBE_LOOKS } from './bot-embodiment';
import type { Motion } from './bot-animation';

export type DigitalHumanKind = 'STAR' | 'TRIBE' | 'ANGEL' | 'WORKER';
export interface DigitalHuman { id: string; name: string; kind: DigitalHumanKind; line: string }

export const DIGITAL_HUMANS: DigitalHuman[] = [
  { id: 'star', name: 'STAR', kind: 'STAR', line: 'I am STAR. I coordinate the Tribes, Angels and workers for Daniel. I prepare, Daniel approves.' },
  ...TRIBE_LOOKS.map((l) => ({ id: l.principalId, name: l.name, kind: 'TRIBE' as const, line: `I am ${l.name} of the twelve Tribes. I stand ready for Daniel's direction.` })),
  ...ANGEL_LOOKS.map((a) => ({ id: a.id, name: a.name, kind: 'ANGEL' as const, line: `I am ${a.name}. I watch, guard and alert. I hold no execution authority.` })),
  { id: 'worker', name: 'WORKER', kind: 'WORKER', line: 'Worker ready. I take authorized tasks only, in my lane, and report back.' },
];

export const DIGITAL_HUMAN_MOTIONS: { id: Motion; label: string }[] = [
  { id: 'idle', label: 'IDLE' }, { id: 'walk', label: 'WALK' },
  { id: 'run', label: 'RUN' }, { id: 'wave', label: 'WAVE' },
  { id: 'talk', label: 'TALK GESTURE' }, { id: 'still', label: 'STILL' },
];

/** Gaze/head lean toward pointer, clamped so it stays natural. */
export function gazeAt(px: number, py: number, cx: number, cy: number) {
  const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));
  return { x: clamp((px - cx) / 40, 7), y: clamp((py - cy) / 60, 4), tilt: clamp((px - cx) / 90, 3) };
}

/** Caption word index from speech boundary charIndex; -1 = none yet. */
export function captionWordAt(line: string, charIndex: number): number {
  if (charIndex < 0) return -1;
  return line.slice(0, charIndex).split(/\s+/).filter(Boolean).length;
}

export const DIGITAL_HUMAN_TRUTH = {
  state: 'PAGE_OPEN',
  photoreal3d: false,
  photograph: false,
  autonomousRuntime: false,
  execution: 'NOT_CONNECTED',
  talkingRule: 'mouth moves only while real browser speech is speaking',
} as const;

export function validateDigitalHumans(): string[] {
  const bad: string[] = [];
  if (DIGITAL_HUMANS.length !== 21) bad.push('cast-not-21');
  if (DIGITAL_HUMANS.filter((h) => h.kind === 'TRIBE').length !== 12) bad.push('tribes-not-12');
  if (DIGITAL_HUMANS.filter((h) => h.kind === 'ANGEL').length !== 7) bad.push('angels-not-7');
  if (new Set(DIGITAL_HUMANS.map((h) => h.id)).size !== DIGITAL_HUMANS.length) bad.push('dup-ids');
  if (DIGITAL_HUMAN_TRUTH.execution !== 'NOT_CONNECTED') bad.push('execution');
  return bad;
}
