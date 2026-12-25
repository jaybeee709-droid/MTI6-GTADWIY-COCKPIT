/* STAR Assist (owner Dec 19 evening: "make the part where STAR
 * assist is set up right, vision and all"). Pure logic for the
 * full-screen, accessibility-first STAR overlay: huge text,
 * huge one-tap buttons, high contrast, read-aloud, voice input
 * where the browser truly supports it (honest fallback, never
 * pretend listening). No camera (deferred gate), no credentials,
 * no execution — STAR prepares/answers, owner decides. */
export const STAR_ASSIST_GREETING = 'How can I assist you?';
export const STAR_ASSIST_CAN_EXECUTE = false;

export interface StarAssistAction {
  id: 'talk' | 'type' | 'read' | 'big-text' | 'contrast' | 'eye-comfort' | 'close';
  label: string;
  hint: string;
}
export const STAR_ASSIST_ACTIONS: StarAssistAction[] = [
  { id: 'talk', label: 'Talk to STAR', hint: 'Tap, then speak' },
  { id: 'type', label: 'Type to STAR', hint: 'Big typing box' },
  { id: 'read', label: 'Read screen to me', hint: 'STAR reads aloud' },
  { id: 'big-text', label: 'Bigger text', hint: 'Tap again for extra big' },
  { id: 'contrast', label: 'High contrast', hint: 'Black, white, bright blue' },
  { id: 'eye-comfort', label: 'Eye Comfort', hint: 'Warm soft colours, glow dimmed' },
  { id: 'close', label: 'Close', hint: 'Back to your screen' },
];

/** Voice input only where the browser really provides it. */
export function voiceInputSupported(win: unknown): boolean {
  if (!win || typeof win !== 'object') return false;
  const w = win as Record<string, unknown>;
  return typeof w.SpeechRecognition === 'function' ||
    typeof w.webkitSpeechRecognition === 'function';
}
export const VOICE_UNAVAILABLE =
  'Voice typing is not available in this browser. You can type below, or tap a big button.';
export const CAMERA_NOTE =
  'Camera is off. STAR Assist uses voice, text, and touch only.';

export function validateStarAssist(): string[] {
  const errs: string[] = [];
  if (STAR_ASSIST_CAN_EXECUTE !== false) errs.push('execution must stay disabled');
  if (STAR_ASSIST_ACTIONS.length !== 7) errs.push('seven one-tap actions');
  if (new Set(STAR_ASSIST_ACTIONS.map((a) => a.id)).size !== 7) errs.push('unique action ids');
  if (!STAR_ASSIST_GREETING.includes('assist')) errs.push('greeting');
  return errs;
}
